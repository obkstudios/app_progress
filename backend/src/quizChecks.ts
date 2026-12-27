// Quiz rules checked in code, not trusted to the model (docs/output-spec.md
// sections 4 and 5). Each function returns a list of problems in plain
// words; an empty list means the quiz passes.
import type { Letter, Pass2Section, Pass3Assessments, Question } from "./schemas.ts"

const LETTERS: Letter[] = ["A", "B", "C", "D"]

export const QUESTION_COUNT = {
  mini: { min: 5, max: 5 },
  checkpoint: { min: 3, max: 5 },
  cumulative: { min: 8, max: 8 },
  final: { min: 15, max: 15 },
} as const
export type QuizKind = keyof typeof QUESTION_COUNT

// Option text without LaTeX and markdown, so "$10^{17}$" doesn't count as long.
export function plain(text: string): string {
  return text
    .replace(/\$\$?([^$]*)\$\$?/g, "$1")
    .replace(/\\[a-zA-Z]+/g, "")
    .replace(/[*_`{}^\\]/g, "")
    .replace(/\s+/g, " ")
    .trim()
}

// The correct option's length divided by the average of the other three.
export function lengthRatio(q: Question): number {
  const others = LETTERS.filter((l) => l !== q.correct).map((l) => plain(q.options[l]).length)
  const average = others.reduce((a, b) => a + b, 0) / others.length || 1
  return plain(q.options[q.correct]).length / average
}

export function correctIsLongest(q: Question): boolean {
  const correct = plain(q.options[q.correct]).length
  return LETTERS.every((l) => l === q.correct || plain(q.options[l]).length < correct)
}

export function checkQuiz(kind: QuizKind, questions: Question[], label: string): string[] {
  const problems: string[] = []
  const { min, max } = QUESTION_COUNT[kind]
  if (questions.length < min || questions.length > max) {
    problems.push(`${label}: has ${questions.length} questions, needs ${min === max ? min : `${min}-${max}`}`)
  }

  // Letter balance: no letter is correct more than ceil(n / 4) + 1 times.
  const limit = Math.ceil(questions.length / 4) + 1
  for (const letter of LETTERS) {
    const times = questions.filter((q) => q.correct === letter).length
    if (times > limit) problems.push(`${label}: ${letter} is correct ${times} times (max ${limit})`)
  }

  questions.forEach((q, i) => {
    const where = `${label} question ${i + 1}`
    const ratio = lengthRatio(q)
    if (ratio > 1.35 || ratio < 0.65) problems.push(`${where}: correct option is ${ratio.toFixed(2)}x the others' length (allowed 0.65-1.35)`)
    for (const letter of LETTERS) {
      if (!plain(q.options[letter])) problems.push(`${where}: option ${letter} is empty`)
      if (plain(q.explanations[letter]).length < 25) problems.push(`${where}: explanation ${letter} is under 25 characters`)
    }
    if (!q.explanations[q.correct].trim().startsWith("Correct.")) problems.push(`${where}: the correct option's explanation must start with "Correct."`)
  })
  return problems
}

// Number of parts in a topic: each "## " heading outside a code block
// (the same rule as splitSections in the frontend's src/lib/sections.ts).
export function countParts(markdown: string): number {
  let parts = 0
  let inCode = false
  let textBeforeFirstHeading = false
  for (const line of markdown.split("\n")) {
    const trimmed = line.trimStart()
    if (trimmed.startsWith("```") || trimmed.startsWith("~~~")) inCode = !inCode
    if (!inCode && line.startsWith("## ")) parts++
    else if (parts === 0 && trimmed) textBeforeFirstHeading = true
  }
  return parts + (textBeforeFirstHeading ? 1 : 0)
}

// Everything checked on one Pass 2 topic.
export function checkSection(section: Pass2Section): string[] {
  const problems: string[] = []
  const parts = countParts(section.content_markdown)
  if (/^# /m.test(section.content_markdown)) problems.push('notes use a "# " heading; they must start at "## "')
  section.mini_quizzes.forEach((quiz, i) => {
    const label = `mini quiz ${i + 1}`
    if (quiz.after_part < 1 || quiz.after_part >= parts) {
      problems.push(`${label}: after_part ${quiz.after_part} must be from 1 to ${parts - 1} (the topic has ${parts} parts)`)
    }
    problems.push(...checkQuiz("mini", quiz.questions, label))
  })
  problems.push(...checkQuiz("checkpoint", section.checkpoint.questions, "checkpoint"))
  return problems
}

// Everything checked on Pass 3, given the section numbers that exist.
export function checkAssessments(result: Pass3Assessments, sectionCount: number): string[] {
  const problems: string[] = []
  result.cumulative.forEach((quiz, i) => {
    const label = `cumulative quiz ${i + 1}`
    if (quiz.after_section < 1 || quiz.after_section > sectionCount) problems.push(`${label}: after_section ${quiz.after_section} is not a real topic`)
    problems.push(...checkQuiz("cumulative", quiz.questions, label))
  })
  problems.push(...checkQuiz("final", result.final.questions, "final"))
  return problems
}

// Across the whole lecture the correct option should be the single longest
// in at most about a third of questions. Not worth a retry on its own, so
// the pipeline reports it to the contributor as a verify item instead.
export function longestShare(questions: Question[]): number {
  if (!questions.length) return 0
  return questions.filter(correctIsLongest).length / questions.length
}
