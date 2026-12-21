import type { ActionType } from "../types/database"

// Small helpers shared by the note pages.
//
// Shape of a notes row (see the migration):
//   summary_detailed:   [{ heading, body }]  the notes (one version only)
//   (summary_brief / summary_standard still exist in the database as old
//    data, but the app no longer reads or writes them)
//   action_items:       [{ type: "assignment" | "deadline" | "exam_hint" | "other", text }]
//   practice_questions: [{ question, options: [4 strings], correct_index, explanation }]

export const ACTION_TYPES: Record<ActionType, string> = {
  assignment: "Assignment",
  deadline: "Deadline",
  exam_hint: "Exam hint",
  other: "Note",
}

// "12 Mar 2026"
export function formatDate(iso: string | null | undefined) {
  if (!iso) return ""
  return new Date(iso).toLocaleDateString(undefined, { day: "numeric", month: "short", year: "numeric" })
}

// The text pre-filled in WhatsApp when a student shares notes.
export function whatsappShareUrl({ courseCode, title, url }: { courseCode: string; title: string; url: string }) {
  const text = `📚 ${courseCode}: "${title}" notes are ready on Lectify.\n${url}`
  return `https://wa.me/?text=${encodeURIComponent(text)}`
}
