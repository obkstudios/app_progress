// The exact JSON shape each AI pass must return.
//
// The same schema is used twice:
//   1. sent to OpenAI with strict: true (Structured Outputs), so the model
//      can only produce this shape;
//   2. checked again by ajv in our code before anything is saved.
//
// Strict mode rules (structured-outputs guide, checked 2026-12-26): every
// object has additionalProperties: false and lists ALL its fields in
// "required"; a field that may be empty is typed [..., "null"].
// Rules strict mode can't express (5 questions per mini quiz, balanced
// letters...) are checked in quizChecks.ts.

type Schema = Record<string, unknown>

const text = { type: "string" }
const int = { type: "integer" }

function object(properties: Record<string, Schema>): Schema {
  return { type: "object", additionalProperties: false, required: Object.keys(properties), properties }
}
function list(items: Schema): Schema {
  return { type: "array", items }
}

const letters = { type: "string", enum: ["A", "B", "C", "D"] }
const fourTexts = object({ A: text, B: text, C: text, D: text })

// One multiple-choice question: four options, one correct letter, and an
// explanation for every option (the brief's question format).
export const question = object({
  question: text,
  options: fourTexts,
  correct: letters,
  explanations: fourTexts,
})

const verifyItem = object({
  kind: { type: "string", enum: ["conflict", "unclear_audio", "check_fact"] },
  where: text,
  note: text,
})

// Pass 0 cleaning, one call per chunk. We split the chunk into numbered
// segments in code (so the times stay ours); the model returns the same
// segments with misheard words fixed, and a list of every change it made.
export const pass0Clean = object({
  segments: list(object({ id: text, text })),
  corrections: list(object({ segment_id: text, original: text, corrected: text, reason: text })),
})

// Pass 1: the outline of the whole lecture.
export const pass1Outline = object({
  sections: list(
    object({
      section_order: int,
      title: text,
      segment_ids: list(text),
      slide_numbers: list(int),
      coverage: { type: "string", enum: ["taught", "partial", "slides_only"] },
    }),
  ),
  discrepancies: list(object({ where: text, note: text })),
  slides_not_reached: list(int),
})

// Pass 2: one topic (one section of the lecture).
export const pass2Section = object({
  title: text,
  content_markdown: text,
  key_takeaways: list(text),
  estimated_read_minutes: int,
  action_items: list(
    object({ type: { type: "string", enum: ["assignment", "deadline", "exam_hint", "other"] }, text }),
  ),
  mini_quizzes: list(object({ after_part: int, questions: list(question) })),
  checkpoint: object({ questions: list(question) }),
  verify: list(verifyItem),
})

// Pass 3: quizzes over several topics, built from the finished notes.
export const pass3Assessments = object({
  cumulative: list(object({ after_section: int, questions: list(question) })),
  final: object({ questions: list(question) }),
})

// TypeScript versions of the same shapes, for our own code.
export type Letter = "A" | "B" | "C" | "D"
export type FourTexts = Record<Letter, string>
export type Question = { question: string; options: FourTexts; correct: Letter; explanations: FourTexts }
export type VerifyItem = { kind: "conflict" | "unclear_audio" | "check_fact"; where: string; note: string }
export type Pass0Clean = {
  segments: { id: string; text: string }[]
  corrections: { segment_id: string; original: string; corrected: string; reason: string }[]
}
export type OutlineSection = {
  section_order: number
  title: string
  segment_ids: string[]
  slide_numbers: number[]
  coverage: "taught" | "partial" | "slides_only"
}
export type Pass1Outline = {
  sections: OutlineSection[]
  discrepancies: { where: string; note: string }[]
  slides_not_reached: number[]
}
export type Pass2Section = {
  title: string
  content_markdown: string
  key_takeaways: string[]
  estimated_read_minutes: number
  action_items: { type: "assignment" | "deadline" | "exam_hint" | "other"; text: string }[]
  mini_quizzes: { after_part: number; questions: Question[] }[]
  checkpoint: { questions: Question[] }
  verify: VerifyItem[]
}
export type Pass3Assessments = {
  cumulative: { after_section: number; questions: Question[] }[]
  final: { questions: Question[] }
}
