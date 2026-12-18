// Small helpers shared by the note pages.
//
// Shape of a notes row (see the migration):
//   summary_brief / summary_standard / summary_detailed: [{ heading, body }]
//   action_items:       [{ type: "assignment" | "deadline" | "exam_hint" | "other", text }]
//   practice_questions: [{ question, options: [4 strings], correct_index, explanation }]

export const SUMMARY_LEVELS = [
  { key: "summary_brief", label: "Brief" },
  { key: "summary_standard", label: "Standard" },
  { key: "summary_detailed", label: "Detailed" },
]

export const ACTION_TYPES = {
  assignment: "Assignment",
  deadline: "Deadline",
  exam_hint: "Exam hint",
  other: "Note",
}

// The first paragraph of the brief summary, used as a preview on feed cards.
export function previewText(note) {
  const first = Array.isArray(note.summary_brief) ? note.summary_brief[0] : null
  return first?.body ?? ""
}

// "12 Mar 2026"
export function formatDate(iso) {
  if (!iso) return ""
  return new Date(iso).toLocaleDateString(undefined, { day: "numeric", month: "short", year: "numeric" })
}

// The text pre-filled in WhatsApp when a student shares notes.
export function whatsappShareUrl({ courseCode, title, url }) {
  const text = `📚 ${courseCode}: "${title}" notes are ready on Lectify.\n${url}`
  return `https://wa.me/?text=${encodeURIComponent(text)}`
}
