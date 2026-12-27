import type { OptionLetter, QuizKind, QuizQuestion } from "../types/database"
import { readMinutes, splitSections } from "../lib/sections"
import type { QuizWithQuestions, TopicDetail } from "../lib/topics"

// Small helpers shared by every sample course (topics.ts, ethics/*.ts).
// Mock mode only: none of this is in the production build.

const CREATED_AT = "2026-12-22T09:00:00Z"


// Things the contributor must check before publishing. Students never see
// these. The real shape is decided with the Pass 2 prompt (Topic.verify).
export type VerifyItem = {
  kind: "conflict" | "unclear_audio" | "check_fact"
  where: string // which part or question
  note: string
}

export type MockTopic = TopicDetail & { quizzes: QuizWithQuestions[]; verify: VerifyItem[] }

// About 200 words a minute, added up part by part (lib/sections.ts).
export function minutesFor(markdown: string): number {
  return splitSections(markdown).reduce((sum, part) => sum + readMinutes(part.markdown), 0)
}

export type Option = [text: string, explanation: string]
const LETTERS: OptionLetter[] = ["A", "B", "C", "D"]

// Short way to write a question: each option is [text, explanation].
// Ordinary strings, so LaTeX backslashes are doubled ("\\times").
//
// `moveTo`: if the right answer always sat in the same place, a student
// could pass by always picking that letter. moveTo swaps the correct option
// with the option in that position; each explanation moves with its option.
// The real pipeline does this in code (docs/output-spec.md, section 5).
export function question(
  order: number,
  text: string,
  correct: OptionLetter,
  options: [Option, Option, Option, Option],
  moveTo?: OptionLetter,
): QuizQuestion {
  const opts = [...options]
  let answer = correct
  if (moveTo && moveTo !== correct) {
    const from = LETTERS.indexOf(correct)
    const to = LETTERS.indexOf(moveTo)
    ;[opts[from], opts[to]] = [opts[to], opts[from]]
    answer = moveTo
  }
  const [a, b, c, d] = opts
  return {
    id: `question-${order}`,
    university_id: "mock",
    quiz_id: "mock",
    question_order: order,
    question: text,
    option_a: a[0], explanation_a: a[1],
    option_b: b[0], explanation_b: b[1],
    option_c: c[0], explanation_c: c[1],
    option_d: d[0], explanation_d: d[1],
    correct_option: answer,
    created_at: CREATED_AT,
  }
}

// A question as ChatGPT writes it in the quiz JSON (the prompt asks for this
// shape, which is also the backend's Question type in backend/src/schemas.ts).
export type JsonQuestion = {
  question: string
  options: Record<OptionLetter, string>
  correct: OptionLetter
  explanations: Record<OptionLetter, string>
}
export function fromJson(order: number, q: JsonQuestion): QuizQuestion {
  return question(order, q.question, q.correct, [
    [q.options.A, q.explanations.A],
    [q.options.B, q.explanations.B],
    [q.options.C, q.explanations.C],
    [q.options.D, q.explanations.D],
  ])
}

// The quiz file ChatGPT writes for one topic (the prompt in the chat asks for
// exactly this): quick checks placed inside the notes, and one end quiz.
// Checked here so a broken file fails loudly with a reason, instead of
// showing an empty or half-drawn quiz.
export function quizzesFromJson(idPrefix: string, data: unknown): QuizWithQuestions[] {
  const fail = (why: string): never => {
    throw new Error(`Quiz JSON for ${idPrefix}: ${why}`)
  }
  const isText = (v: unknown): v is string => typeof v === "string" && v.trim().length > 0
  const readQuestion = (q: unknown, where: string): JsonQuestion => {
    const x = q as Partial<JsonQuestion> | null
    if (!x || !isText(x.question)) fail(`${where}: "question" is missing`)
    if (!x!.correct || !LETTERS.includes(x!.correct)) fail(`${where}: "correct" must be A, B, C or D`)
    for (const l of LETTERS) {
      if (!isText(x!.options?.[l])) fail(`${where}: option ${l} is missing`)
      if (!isText(x!.explanations?.[l])) fail(`${where}: explanation ${l} is missing`)
    }
    return x as JsonQuestion
  }
  const file = data as { quick_checks?: unknown; end_quiz?: { questions?: unknown } } | null
  if (!file || !Array.isArray(file.quick_checks)) fail('"quick_checks" must be a list')
  const quizzes = (file!.quick_checks as { after_heading?: unknown; questions?: unknown }[]).map((check, i) => {
    const where = `quick check ${i + 1}`
    if (!isText(check.after_heading)) fail(`${where}: "after_heading" is missing`)
    if (!Array.isArray(check.questions)) fail(`${where}: "questions" must be a list`)
    const questions = (check.questions as unknown[]).map((q, n) => fromJson(n + 1, readQuestion(q, `${where}, question ${n + 1}`)))
    return quiz(`${idPrefix}-check-${i + 1}`, "mini", questions, { afterHeading: check.after_heading as string })
  })
  const end = file!.end_quiz?.questions
  if (Array.isArray(end) && end.length > 0) {
    quizzes.push(quiz(`${idPrefix}-end`, "checkpoint", end.map((q, n) => fromJson(n + 1, readQuestion(q, `end quiz, question ${n + 1}`)))))
  }
  return quizzes
}

export function quiz(
  id: string,
  kind: QuizKind,
  questions: QuizQuestion[],
  place: { afterSection?: number; afterPart?: number; afterHeading?: string } = {},
): QuizWithQuestions {
  return {
    id,
    kind,
    after_section: place.afterSection ?? null,
    after_part: place.afterPart ?? null,
    after_heading: place.afterHeading ?? null,
    quiz_order: 1,
    // Numbered 1, 2, 3 … inside each quiz, whatever number the guide used.
    quiz_questions: questions.map((q, i) => ({ ...q, id: `${id}-question-${i + 1}`, quiz_id: id, question_order: i + 1 })),
  }
}
