// Tests for the parts of the pipeline that need no API key and no database.
// Run with: npm test (from backend/).
import assert from "node:assert/strict"
import { test } from "node:test"
import { parseSilences, planChunks } from "./audio.ts"
import { choosePieces, splitText, type Piece } from "./materials.ts"
import { checkOutline } from "./pipeline.ts"
import { fillPlaceholders, withoutComments } from "./prompts.ts"
import { checkQuiz, checkSection, countParts, lengthRatio } from "./quizChecks.ts"
import type { Letter, Pass2Section, Question } from "./schemas.ts"
import { segmentTranscript } from "./segments.ts"
import { cleanKeyword, pickKeywords } from "./slides.ts"
import { promptFor, unsureSpans } from "./transcribe.ts"

test("cuts in the silence nearest each 10-minute mark", () => {
  const plan = planChunks(1500, [{ start: 605, end: 607 }, { start: 1190, end: 1192 }])
  assert.deepEqual(plan, [
    { start: 0, end: 606 },
    { start: 606, end: 1191 },
    { start: 1191, end: 1500 },
  ])
})

test("with no silence, cuts hard and overlaps the next chunk by 2 s", () => {
  const plan = planChunks(1300, [])
  assert.deepEqual(plan, [
    { start: 0, end: 600 },
    { start: 598, end: 1300 },
  ])
})

test("a short recording is one chunk, and a short tail is merged", () => {
  assert.deepEqual(planChunks(300, []), [{ start: 0, end: 300 }])
  assert.equal(planChunks(700, []).length, 1)
})

test("reads ffmpeg's silencedetect log", () => {
  const log = "[silencedetect @ 0x1] silence_start: 10.5\n[silencedetect @ 0x1] silence_end: 12 | silence_duration: 1.5\n"
  assert.deepEqual(parseSilences(log), [{ start: 10.5, end: 12 }])
})

test("keywords: terms the slides repeat, acronyms and Acts first; common words never", () => {
  const pages = ["The Data Protection Act 843 and the DPIA.", "A DPIA is needed. Depletion region.", "Depletion region widens."]
  const words = pickKeywords(pages, ["CSM 265"])
  assert.equal(words[0], "CSM 265")
  for (const w of ["DPIA", "Act 843", "Depletion", "region"]) assert.ok(words.includes(w), w)
  assert.ok(!words.some((w) => /^(the|and|needed)$/i.test(w)))
  assert.equal(cleanKeyword("a<b>\nc"), "a b c")
})

test("transcription prompt: course first, then the end of the previous chunk", () => {
  assert.equal(promptFor(undefined, { courseCode: "CSM 251", courseName: "Introductory Electronics I", lecturer: "Dr. A" }), "CSM 251 Introductory Electronics I lecture by Dr. A.")
  const previous = "word ".repeat(300)
  const prompt = promptFor(previous, {})!
  assert.ok(prompt.length <= 600 && prompt.startsWith("word"))
})

test("unsure tokens are joined into spans with an approximate time", () => {
  const spans = unsureSpans(
    [{ token: "the", logprob: -0.01 }, { token: " alpha", logprob: -2 }, { token: "betic", logprob: -3 }, { token: " track", logprob: -0.1 }],
    100,
    200,
  )
  assert.equal(spans.length, 1)
  assert.equal(spans[0].text, "alphabetic")
  assert.ok(spans[0].approx_seconds > 100 && spans[0].approx_seconds < 200)
})

test("segments are about 40 s, numbered, inside their chunk", () => {
  const sentence = "This is one sentence of the lecture. "
  const segments = segmentTranscript({
    model: "m",
    keywords: [],
    duration_seconds: 600,
    chunks: [{ index: 0, start: 0, end: 600, text: sentence.repeat(100), unsure: [] }],
  })
  assert.ok(segments.length >= 10 && segments.length <= 20)
  assert.equal(segments[0].id, "s1")
  assert.equal(segments.at(-1)!.end, 600)
})

test("placeholders: filled, missing optional ones say 'not given', unknown ones throw", () => {
  assert.equal(fillPlaceholders("{{course_code}} / {{textbook_reference}}", { course_code: "CSM 265" }), "CSM 265 / not given")
  assert.throws(() => fillPlaceholders("{{nonsense}}", {}))
  assert.throws(() => fillPlaceholders("{{section_title}}", {}))
  assert.equal(withoutComments("<!-- TODO -->\n"), "")
})

// ---- quiz checks ----

function q(correct: Letter, options: [string, string, string, string]): Question {
  const explain = (l: Letter) => (l === correct ? "Correct. Because this is how it works." : "This mixes up two ideas from the notes.")
  return {
    question: "Which one?",
    options: { A: options[0], B: options[1], C: options[2], D: options[3] },
    correct,
    explanations: { A: explain("A"), B: explain("B"), C: explain("C"), D: explain("D") },
  }
}
const even: [string, string, string, string] = ["barrier rises", "barrier falls", "width doubles", "width halves"]

test("a balanced quiz passes", () => {
  const quiz = (["A", "B", "C", "D", "A"] as Letter[]).map((l) => q(l, even))
  assert.deepEqual(checkQuiz("mini", quiz, "mini"), [])
})

test("quiz checks catch count, letter balance, long answers and short explanations", () => {
  const sameLetter = Array.from({ length: 5 }, () => q("A", even))
  assert.ok(checkQuiz("mini", sameLetter, "m").some((p) => p.includes("A is correct 5 times")))
  assert.ok(checkQuiz("final", sameLetter, "f").some((p) => p.includes("needs 15")))
  const long = q("A", ["the barrier rises and the depletion region widens a lot", "falls", "stays", "doubles"])
  assert.ok(lengthRatio(long) > 1.35)
  const lazy = { ...q("B", even), explanations: { A: "No.", B: "Correct. Because this is how it works.", C: "No.", D: "No." } }
  assert.ok(checkQuiz("checkpoint", [lazy, lazy, lazy], "c").some((p) => p.includes("under 25")))
})

test("LaTeX doesn't count towards option length", () => {
  assert.ok(lengthRatio(q("A", ["$10^{17}\\ \\text{cm}^{-3}$", "10^16 cm-3", "10^18 cm-3", "10^15 cm-3"])) < 1.35)
})

test("parts and after_part", () => {
  const md = "## One\ntext\n## Two\n```\n## not a heading\n```\n## Three\ntext"
  assert.equal(countParts(md), 3)
  const section: Pass2Section = {
    title: "t",
    content_markdown: md,
    key_takeaways: [],
    estimated_read_minutes: 4,
    action_items: [],
    mini_quizzes: [{ after_part: 3, questions: (["A", "B", "C", "D", "A"] as Letter[]).map((l) => q(l, even)) }],
    checkpoint: { questions: (["A", "B", "C"] as Letter[]).map((l) => q(l, even)) },
    verify: [],
  }
  assert.ok(checkSection(section).some((p) => p.includes("after_part 3")))
  section.mini_quizzes[0].after_part = 2
  assert.deepEqual(checkSection(section), [])
})

test("outline check: numbering, real segments, real slides", () => {
  const ids = new Set(["s1", "s2"])
  const good = { sections: [{ section_order: 1, title: "a", segment_ids: ["s1"], slide_numbers: [1], coverage: "taught" as const }], discrepancies: [], slides_not_reached: [] }
  assert.deepEqual(checkOutline(good, ids, 3), [])
  const bad = { ...good, sections: [{ ...good.sections[0], section_order: 2, segment_ids: ["s9"], slide_numbers: [7] }] }
  assert.equal(checkOutline(bad, ids, 3).length, 3)
})

// ---- extra materials ----

test("material text is cut at paragraph or sentence ends", () => {
  const text = "First paragraph here.\n\n" + "A sentence. ".repeat(40)
  const pieces = splitText(text, 200)
  assert.ok(pieces.every((p) => p.length <= 200))
  assert.equal(pieces.join(""), text)
})

test("each section gets the material pages that match it, in book order, within budget", () => {
  const book: Piece[] = [
    { file: "book.pdf", page: 1, text: "Ethics and morality: utilitarianism weighs consequences." },
    { file: "book.pdf", page: 2, text: "Doping adds donor atoms; the depletion region forms at the junction." },
    { file: "book.pdf", page: 3, text: "Forward bias narrows the depletion region of the junction." },
    { file: "book.pdf", page: 4, text: "Index and acknowledgements." },
  ]
  const chosen = choosePieces(book, "Today: the pn junction and its depletion region under forward bias")
  assert.deepEqual(chosen.map((p) => p.page), [2, 3])
  assert.equal(choosePieces(book, "junction depletion", 80).length, 1)
  assert.deepEqual(choosePieces(book, "nothing related at all"), [])
})
