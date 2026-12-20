import type { RecordingStatus } from "../types/database"

// Works out what stage a recording is at, for the contributor's history list.
//
// The database stores two separate facts:
//   recordings.status  -> set by the AI pipeline (see RecordingStatus in types/database.ts)
//   notes.published_at -> set when the contributor publishes
// From those we derive one label to show the user.
//
// A recording normally has one notes row; if there are several, we use the newest.
// <N> means "whatever note columns the page asked for": you get the same ones back.
export function latestNote<N extends { created_at: string }>(recording: { notes: N[] | null }): N | null {
  const notes = recording.notes ?? []
  return [...notes].sort((a, b) => new Date(b.created_at).getTime() - new Date(a.created_at).getTime())[0] ?? null
}

export type Stage = "processing" | "review" | "published" | "failed"

export function recordingStage(recording: {
  status: RecordingStatus
  notes: { created_at: string; published_at: string | null }[] | null
}): Stage {
  const note = latestNote(recording)
  if (note?.published_at) return "published"
  if (note) return "review"
  if (recording.status === "failed") return "failed"
  return "processing"
}

export const STAGE_LABELS: Record<Stage, { text: string; className: string }> = {
  processing: { text: "Processing", className: "bg-primary/5 text-primary/70" },
  review: { text: "Ready for review", className: "bg-accent-soft text-primary" },
  published: { text: "Published", className: "bg-green-100 text-green-800" },
  failed: { text: "Processing failed", className: "bg-red-100 text-red-700" },
}

// 3300 -> "55 min"
export function formatDuration(seconds: number | null) {
  if (!seconds) return ""
  return `${Math.round(seconds / 60)} min`
}
