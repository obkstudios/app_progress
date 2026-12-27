// Everything the pipeline reads from or writes to Supabase.
//
// This uses the SERVICE ROLE key, which skips every RLS rule. That is why it
// exists only in backend/.env and only on the server: the browser never sees
// it. Before the server uses it for a user's request, server.ts checks that
// the user really owns the recording.
import { createClient, type SupabaseClient } from "@supabase/supabase-js"
import { BUCKETS, required } from "./config.ts"
import type { OutlineSection, Pass2Section, Pass3Assessments, Question, VerifyItem } from "./schemas.ts"

let client: SupabaseClient | null = null
export function db(): SupabaseClient {
  client ??= createClient(required("SUPABASE_URL"), required("SUPABASE_SERVICE_ROLE_KEY"), {
    // A server has no browser storage and no logged-in session to refresh.
    auth: { persistSession: false, autoRefreshToken: false },
  })
  return client
}

export type RecordingStatus = "uploaded" | "transcribing" | "generating" | "ready_for_review" | "published" | "failed"

export type RecordingRow = {
  id: string
  contributor_id: string
  course_id: string
  status: RecordingStatus
  audio_path: string | null
  slides_path: string | null
  lecturer_name: string | null
  textbook_reference: string | null
  courses: { code: string; name: string; lecturer: string | null } | null
}

// Supabase returns { data, error }; turn an error into a thrown Error.
function must<T>(result: { data: T; error: { message: string } | null }, doing: string): T {
  if (result.error) throw new Error(`${doing}: ${result.error.message}`)
  return result.data
}

export async function getRecording(id: string): Promise<RecordingRow | null> {
  const data = must(
    await db()
      .from("recordings")
      .select("id, contributor_id, course_id, status, audio_path, slides_path, lecturer_name, textbook_reference, courses(code, name, lecturer)")
      .eq("id", id)
      .maybeSingle(),
    "Reading the recording",
  )
  return data as unknown as RecordingRow | null
}

export async function setStatus(id: string, status: RecordingStatus, errorMessage: string | null = null) {
  must(await db().from("recordings").update({ status, error_message: errorMessage }).eq("id", id), "Updating the status")
}

export async function setDuration(id: string, seconds: number) {
  must(await db().from("recordings").update({ duration_seconds: Math.round(seconds) }).eq("id", id), "Saving the length")
}

// Recordings a crash or restart left half done, to pick up again.
// Not "uploaded": those were never started, and starting them on their own
// would spend money nobody asked to spend.
export async function unfinishedRecordings(): Promise<string[]> {
  const rows = must(
    await db().from("recordings").select("id").in("status", ["transcribing", "generating"]),
    "Finding unfinished recordings",
  )
  return (rows ?? []).map((row: { id: string }) => row.id)
}

export async function isContributor(userId: string): Promise<boolean> {
  const row = must(await db().from("profiles").select("is_contributor").eq("id", userId).maybeSingle(), "Reading the profile")
  return Boolean((row as { is_contributor?: boolean } | null)?.is_contributor)
}

// Extra materials uploaded with the recording (migration 20261226000000).
export type MaterialRow = { file_path: string; file_name: string; mime_type: string }
export async function materialsOf(recordingId: string): Promise<MaterialRow[]> {
  return must(
    await db().from("recording_materials").select("file_path, file_name, mime_type").eq("recording_id", recordingId).order("created_at"),
    "Reading the extra materials",
  ) as MaterialRow[]
}

// ---- Storage ----

export async function download(bucket: string, path: string): Promise<Uint8Array> {
  const blob = must(await db().storage.from(bucket).download(path), `Downloading ${bucket}/${path}`)
  if (!blob) throw new Error(`${bucket}/${path} is empty or missing.`)
  return new Uint8Array(await blob.arrayBuffer())
}

// In-between results (raw transcript, cleaned transcript, outline) are saved
// as JSON files next to the audio, in the private "recordings" bucket, under
// the contributor's own folder. If the server stops halfway, the next run
// reads them instead of paying OpenAI for the same work again.
export function artefacts(recording: Pick<RecordingRow, "id" | "contributor_id">) {
  const folder = `${recording.contributor_id}/pipeline/${recording.id}`
  return {
    async read<T>(name: string): Promise<T | null> {
      const { data, error } = await db().storage.from(BUCKETS.audio).download(`${folder}/${name}`)
      if (error || !data) return null // not saved yet
      return JSON.parse(await data.text()) as T
    },
    async write(name: string, value: unknown) {
      const body = new Blob([JSON.stringify(value)], { type: "application/json" })
      must(await db().storage.from(BUCKETS.audio).upload(`${folder}/${name}`, body, { upsert: true }), `Saving ${name}`)
    },
  }
}

// ---- Topics and quizzes ----

// section_order of every topic this recording already has, so a retry only
// redoes the sections that failed.
export async function existingSections(recordingId: string): Promise<{ section_order: number; title: string; content_markdown: string }[]> {
  return must(
    await db().from("topics").select("section_order, title, content_markdown").eq("recording_id", recordingId).order("section_order"),
    "Reading the topics",
  ) as { section_order: number; title: string; content_markdown: string }[]
}

function questionRows(quizId: string, questions: Question[]) {
  return questions.map((q, i) => ({
    quiz_id: quizId,
    question_order: i + 1,
    question: q.question,
    option_a: q.options.A,
    option_b: q.options.B,
    option_c: q.options.C,
    option_d: q.options.D,
    correct_option: q.correct,
    explanation_a: q.explanations.A,
    explanation_b: q.explanations.B,
    explanation_c: q.explanations.C,
    explanation_d: q.explanations.D,
  }))
}

// One quiz and its questions. university_id, recording_id (for topic quizzes)
// are filled in by the database triggers from the Phase B migration.
async function insertQuiz(quiz: Record<string, unknown>, questions: Question[]) {
  const row = must(await db().from("quizzes").insert(quiz).select("id").single(), "Saving a quiz") as { id: string }
  must(await db().from("quiz_questions").insert(questionRows(row.id, questions)), "Saving quiz questions")
}

// Save one Pass 2 result as ONE topic, with its action items and quizzes.
// Supabase has no multi-statement transaction from the client, so if any
// insert fails we delete the half-saved topic (its quizzes and action items
// go with it: "on delete cascade") and the section counts as failed.
export async function saveSection(recordingId: string, section: OutlineSection, result: Pass2Section, verify: VerifyItem[]) {
  must(
    await db().from("topics").delete().eq("recording_id", recordingId).eq("section_order", section.section_order).eq("status", "draft"),
    "Removing the old draft of this section",
  )
  const topic = must(
    await db()
      .from("topics")
      .insert({
        recording_id: recordingId,
        section_order: section.section_order,
        title: result.title,
        content_markdown: result.content_markdown,
        key_takeaways: result.key_takeaways,
        estimated_read_minutes: Math.max(1, result.estimated_read_minutes),
        status: "draft",
        verify,
      })
      .select("id")
      .single(),
    "Saving the topic",
  ) as { id: string }

  try {
    if (result.action_items.length) {
      must(
        await db().from("action_items").insert(result.action_items.map((item, i) => ({ topic_id: topic.id, type: item.type, text: item.text, item_order: i + 1 }))),
        "Saving action items",
      )
    }
    for (const [i, quiz] of result.mini_quizzes.entries()) {
      await insertQuiz({ topic_id: topic.id, kind: "mini", after_part: quiz.after_part, quiz_order: i + 1 }, quiz.questions)
    }
    await insertQuiz({ topic_id: topic.id, kind: "checkpoint", quiz_order: 1 }, result.checkpoint.questions)
  } catch (error) {
    await db().from("topics").delete().eq("id", topic.id)
    throw error
  }
}

// Pass 3: replace the recording's cumulative and final quizzes.
export async function saveAssessments(recordingId: string, result: Pass3Assessments) {
  must(
    await db().from("quizzes").delete().eq("recording_id", recordingId).in("kind", ["cumulative", "final"]),
    "Removing old cumulative and final quizzes",
  )
  for (const [i, quiz] of result.cumulative.entries()) {
    await insertQuiz({ recording_id: recordingId, kind: "cumulative", after_section: quiz.after_section, quiz_order: i + 1 }, quiz.questions)
  }
  // The app shows the final quiz on the last topic, so it needs no position.
  await insertQuiz({ recording_id: recordingId, kind: "final", quiz_order: 1 }, result.final.questions)
}
