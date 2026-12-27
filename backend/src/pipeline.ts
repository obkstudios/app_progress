// The whole job for one recording, from audio to draft topics.
//
//   uploaded -> transcribing -> generating -> ready_for_review   (or failed)
//
// Every step first checks whether its result already exists (a JSON file in
// Storage, or topics in the database). So running the job again after a
// crash or a failure only redoes what is missing: a failed section is
// retried alone, and the audio is never transcribed (and paid for) twice.
import { mkdtemp, rm, writeFile } from "node:fs/promises"
import { tmpdir } from "node:os"
import { extname, join } from "node:path"
import { askStructured, openai } from "./ai.ts"
import { splitAudio } from "./audio.ts"
import { BUCKETS, LIMITS } from "./config.ts"
import {
  artefacts,
  download,
  existingSections,
  getRecording,
  materialsOf,
  saveAssessments,
  saveSection,
  setDuration,
  setStatus,
  type RecordingRow,
} from "./db.ts"
import { choosePieces, piecesOf, type Piece } from "./materials.ts"
import { loadPrompt, type PromptValues } from "./prompts.ts"
import { checkAssessments, checkSection, longestShare } from "./quizChecks.ts"
import * as schemas from "./schemas.ts"
import type { OutlineSection, Pass0Clean, Pass1Outline, Pass2Section, Pass3Assessments, VerifyItem } from "./schemas.ts"
import { segmentAt, segmentTranscript, unsureAsVerify, type Segment } from "./segments.ts"
import { pickKeywords, readPdfPages } from "./slides.ts"
import { clock, transcribeChunks, type RawTranscript } from "./transcribe.ts"

type Log = (message: string) => void

type Cleaned = { segments: Segment[]; verify: (VerifyItem & { seconds: number })[] }

export async function processRecording(recordingId: string, log: Log): Promise<void> {
  const recording = await getRecording(recordingId)
  if (!recording) throw new Error("Recording not found.")
  if (recording.status === "published" || recording.status === "ready_for_review") {
    log(`already ${recording.status}, nothing to do`)
    return
  }
  if (!recording.audio_path) throw new Error("The recording has no audio file.")

  const store = artefacts(recording)
  const values: PromptValues = {
    course_code: recording.courses?.code,
    course_name: recording.courses?.name,
    lecturer_name: recording.lecturer_name ?? recording.courses?.lecturer,
    textbook_reference: recording.textbook_reference,
  }

  // Slides are optional: everything below also works with none.
  const slidesPdf = recording.slides_path ? await download(BUCKETS.slides, recording.slides_path) : null
  const slidePages = slidesPdf ? await readPdfPages(slidesPdf) : []
  // Extra materials are optional too. Read once, cut into pieces; each
  // Pass 2 section later gets only the pieces related to it.
  const materials = await loadMaterials(recordingId, log)

  // ---- Pass 0a: transcription ----
  let raw = await store.read<RawTranscript>("transcript-raw.json")
  if (!raw) {
    await setStatus(recordingId, "transcribing")
    // Keywords come from the slides; with no slides, from the materials.
    raw = await transcribe(recording, slidePages.length ? slidePages : materials.map((p) => p.text), log)
    await store.write("transcript-raw.json", raw)
    await setDuration(recordingId, raw.duration_seconds)
  }

  // ---- Pass 0b: cleaning with the slides ----
  await setStatus(recordingId, "generating")
  let cleaned = await store.read<Cleaned>("transcript-clean.json")
  if (!cleaned) {
    cleaned = await clean(raw, slidePages, values, log)
    await store.write("transcript-clean.json", cleaned)
  }

  // ---- Pass 1: outline ----
  let outline = await store.read<Pass1Outline>("outline.json")
  if (!outline) {
    log("pass 1: outline")
    const segmentIds = new Set(cleaned.segments.map((s) => s.id))
    outline = await askStructured<Pass1Outline>({
      name: "pass1_outline",
      schema: schemas.pass1Outline,
      instructions: await loadPrompt("pass1-outline", values),
      input: {
        segments: cleaned.segments,
        slide_count: slidePages.length,
        materials: [...new Set(materials.map((p) => p.file))],
      },
      // The whole slide PDF once, so the model sees diagrams and equations too.
      attachments: slidesPdf && slidesPdf.byteLength <= LIMITS.maxPdfBytes ? [{ filename: "slides.pdf", pdf: slidesPdf }] : [],
      check: (o: Pass1Outline) => checkOutline(o, segmentIds, slidePages.length),
    })
    await store.write("outline.json", outline)
  }

  // ---- Pass 2: one topic per section, several at a time ----
  const done = new Set((await existingSections(recordingId)).map((t) => t.section_order))
  const todo = outline.sections.filter((s) => !done.has(s.section_order))
  const failures: string[] = []
  await inParallel(todo, LIMITS.parallelSections, async (section) => {
    try {
      log(`pass 2: section ${section.section_order} "${section.title}"`)
      await writeSection(recordingId, section, cleaned, slidePages, materials, values)
    } catch (error) {
      // One failed section must not lose the others: note it and carry on.
      failures.push(`section ${section.section_order} (${message(error)})`)
    }
  })
  if (failures.length) {
    throw new Error(`Some sections failed, the others are saved. Run the job again to retry only these: ${failures.join("; ")}`)
  }

  // ---- Pass 3: cumulative and final quizzes from the finished notes ----
  const topics = await existingSections(recordingId)
  if (!(await store.read<{ saved: true }>("pass3-done.json"))) {
    log("pass 3: assessments")
    const result = await askStructured<Pass3Assessments>({
      name: "pass3_assessments",
      schema: schemas.pass3Assessments,
      instructions: await loadPrompt("pass3-assessments", values),
      input: { topics },
      check: (r: Pass3Assessments) => checkAssessments(r, topics.length),
    })
    await saveAssessments(recordingId, result)
    await store.write("pass3-done.json", { saved: true })
    const share = longestShare([...result.final.questions, ...result.cumulative.flatMap((q) => q.questions)])
    if (share > 0.34) log(`note: the correct option is the longest in ${Math.round(share * 100)}% of Pass 3 questions`)
  }

  await setStatus(recordingId, "ready_for_review")
  log("ready for review")
}

async function loadMaterials(recordingId: string, log: Log): Promise<Piece[]> {
  const rows = await materialsOf(recordingId)
  const pieces: Piece[] = []
  for (const row of rows) {
    const bytes = await download(BUCKETS.materials, row.file_path)
    pieces.push(...(await piecesOf({ file_name: row.file_name, mime_type: row.mime_type, bytes })))
  }
  if (rows.length) log(`materials: ${rows.length} file(s), ${pieces.length} piece(s)`)
  return pieces
}

async function transcribe(recording: RecordingRow, slidePages: string[], log: Log): Promise<RawTranscript> {
  const workDir = await mkdtemp(join(tmpdir(), "lectify-"))
  try {
    const audioPath = join(workDir, `upload${extname(recording.audio_path ?? "") || ".audio"}`)
    await writeFile(audioPath, await download(BUCKETS.audio, recording.audio_path!))
    const { duration, chunks } = await splitAudio(audioPath, workDir)
    log(`pass 0: ${clock(duration)} of audio in ${chunks.length} chunk(s)`)
    const lecture = { courseCode: recording.courses?.code, courseName: recording.courses?.name, lecturer: recording.lecturer_name ?? undefined }
    const always = [lecture.courseCode, lecture.courseName, lecture.lecturer].filter((w): w is string => Boolean(w))
    const keywords = slidePages.length ? pickKeywords(slidePages, always) : always
    return await transcribeChunks(openai(), chunks, duration, keywords, lecture, (n, total) => log(`pass 0: chunk ${n} of ${total} transcribed`))
  } finally {
    // The chunks are copies of a real lecture: don't leave them behind.
    await rm(workDir, { recursive: true, force: true })
  }
}

// Fix misheard words chunk by chunk. Each change becomes a verify item, so
// nothing is changed without the contributor being able to see it.
async function clean(raw: RawTranscript, slidePages: string[], values: PromptValues, log: Log): Promise<Cleaned> {
  const segments = segmentTranscript(raw)
  const instructions = await loadPrompt("pass0-clean", values)
  const slideText = slidePages.map((text, i) => ({ slide: i + 1, text }))
  const verify: Cleaned["verify"] = []
  const fixed = new Map<string, string>()

  await inParallel(raw.chunks, LIMITS.parallelSections, async (chunk) => {
    log(`pass 0: cleaning chunk ${chunk.index + 1} of ${raw.chunks.length}`)
    const mine = segments.filter((s) => s.chunk === chunk.index)
    const ids = mine.map((s) => s.id)
    const result = await askStructured<Pass0Clean>({
      name: "pass0_clean",
      schema: schemas.pass0Clean,
      instructions,
      input: { segments: mine.map(({ id, text }) => ({ id, text })), slides: slideText, keywords: raw.keywords },
      // Same segments back, same order: the times depend on it.
      check: (r: Pass0Clean) => (r.segments.map((s) => s.id).join() === ids.join() ? [] : ["segment ids changed"]),
    })
    for (const s of result.segments) fixed.set(s.id, s.text)
    for (const c of result.corrections) {
      const at = mine.find((s) => s.id === c.segment_id)?.start ?? chunk.start
      verify.push({
        kind: "unclear_audio",
        where: `about ${clock(at)}`,
        note: `Transcript said "${c.original}", changed to "${c.corrected}": ${c.reason}`,
        seconds: at,
      })
    }
    unsureAsVerify(chunk.unsure, clock).forEach((item, i) => verify.push({ ...item, seconds: chunk.unsure[i].approx_seconds }))
  })

  return { segments: segments.map((s) => ({ ...s, text: fixed.get(s.id) ?? s.text })), verify }
}

async function writeSection(
  recordingId: string,
  section: OutlineSection,
  cleaned: Cleaned,
  slidePages: string[],
  materials: Piece[],
  values: PromptValues,
) {
  const wanted = new Set(section.segment_ids)
  const mine = cleaned.segments.filter((s) => wanted.has(s.id))
  const slides = section.slide_numbers.filter((n) => n >= 1 && n <= slidePages.length).map((n) => ({ slide: n, text: slidePages[n - 1] }))
  // The material pages that share the most rare words with this section.
  const about = [section.title, ...mine.map((s) => s.text), ...slides.map((s) => s.text)].join(" ")
  const result = await askStructured<Pass2Section>({
    name: "pass2_section",
    schema: schemas.pass2Section,
    instructions: await loadPrompt("pass2-section", { ...values, section_order: section.section_order, section_title: section.title }),
    input: {
      section,
      segments: mine.map(({ id, start, end, text }) => ({ id, time: `${clock(start)}-${clock(end)}`, text })),
      slides,
      materials: choosePieces(materials, about),
    },
    check: checkSection,
  })
  // Transcription verify items that fall inside this section go with it.
  const fromTranscript = cleaned.verify
    .filter((item) => {
      const segment = segmentAt(cleaned.segments, item.seconds)
      return segment !== undefined && wanted.has(segment.id)
    })
    .map(({ kind, where, note }) => ({ kind, where, note }))
  await saveSection(recordingId, section, result, [...fromTranscript, ...result.verify])
}

// Outline rules: sections numbered 1, 2, 3... with no gaps, real segment ids,
// real slide numbers.
export function checkOutline(outline: Pass1Outline, segmentIds: Set<string>, slideCount: number): string[] {
  const problems: string[] = []
  if (!outline.sections.length) problems.push("no sections")
  outline.sections.forEach((s, i) => {
    if (s.section_order !== i + 1) problems.push(`section ${i + 1} has section_order ${s.section_order}`)
    const unknown = s.segment_ids.filter((id) => !segmentIds.has(id))
    if (unknown.length) problems.push(`section ${i + 1} uses unknown segments ${unknown.slice(0, 3).join(", ")}`)
    const badSlides = s.slide_numbers.filter((n) => n < 1 || n > slideCount)
    if (badSlides.length) problems.push(`section ${i + 1} uses slides that don't exist: ${badSlides.join(", ")}`)
    if (s.coverage !== "slides_only" && !s.segment_ids.length) problems.push(`section ${i + 1} is "${s.coverage}" but has no transcript segments`)
  })
  return problems
}

// Run fn on every item, at most `limit` at a time.
export async function inParallel<T>(items: T[], limit: number, fn: (item: T) => Promise<void>) {
  let next = 0
  const worker = async () => {
    while (next < items.length) await fn(items[next++])
  }
  await Promise.all(Array.from({ length: Math.min(limit, items.length) }, worker))
}

export function message(error: unknown): string {
  return error instanceof Error ? error.message : String(error)
}

// Used by jobs.ts when a run ends with an error.
export async function markFailed(recordingId: string, error: unknown) {
  await setStatus(recordingId, "failed", message(error).slice(0, 1000))
}
