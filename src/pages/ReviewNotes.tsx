import { useEffect, useState, type ReactNode } from "react"
import { Link, useNavigate, useParams } from "react-router-dom"
import { ArrowLeft, Plus, Send, Trash2 } from "lucide-react"
import { supabase } from "../lib/supabase"
import { useSignedInUser } from "../context/useAuth"
import { ACTION_TYPES, formatDate } from "../lib/notes"
import { formatDuration, latestNote } from "../lib/recordings"
import Loader from "../components/Loader"
import type { ActionType, Course, Note, Recording } from "../types/database"

// A recording joined to its course and notes (see the query below).
type ReviewRecording = Pick<
  Recording,
  "id" | "lecturer_name" | "textbook_reference" | "status" | "created_at" | "duration_seconds"
> & { courses: Pick<Course, "code" | "name">; notes: Note[] }

// The note columns that hold a list the contributor can edit.
type ListField = "summary_detailed" | "action_items" | "practice_questions"

// Contributor reviews the AI-drafted notes for one of THEIR recordings,
// edits anything, saves a draft, and publishes.
//
// Once published, notes can't be edited or deleted. The database policy
// only allows updates while published_at is empty (the archive is permanent).
function ReviewNotes() {
  const { recordingId = "" } = useParams()
  const { user } = useSignedInUser()
  const navigate = useNavigate()

  const [recording, setRecording] = useState<ReviewRecording | null>(null)
  const [draft, setDraft] = useState<Note | null>(null) // the note being edited
  const [loading, setLoading] = useState(true)
  const [saving, setSaving] = useState(false)
  const [message, setMessage] = useState("")

  useEffect(() => {
    async function load() {
      const { data, error } = await supabase
        .from("recordings")
        .select("id, lecturer_name, textbook_reference, status, created_at, duration_seconds, courses(code, name), notes(*)")
        .eq("id", recordingId)
        .eq("contributor_id", user.id)
        .maybeSingle()
      if (error) console.log("Could not load recording:", error.message)
      setRecording(data)
      setDraft(data ? latestNote(data) : null)
      setLoading(false)
    }
    load()
  }, [recordingId, user.id])

  if (loading) return <Loader label="Loading notes…" />

  if (!recording) {
    return (
      <div className="py-16 text-center">
        <p className="text-primary/70">Recording not found, or it isn't one of yours.</p>
        <Link to="/contributor" className="mt-4 inline-block font-semibold underline">Back to my recordings</Link>
      </div>
    )
  }

  if (!draft) {
    return (
      <div className="py-16 text-center">
        <p className="text-primary/70">
          {recording.status === "failed"
            ? "Processing failed for this recording."
            : "The notes are still being generated. Check back soon."}
        </p>
        <Link to="/contributor" className="mt-4 inline-block font-semibold underline">Back to my recordings</Link>
      </div>
    )
  }

  if (draft.published_at) {
    return (
      <div className="py-16 text-center">
        <p className="text-primary/70">These notes were published on {formatDate(draft.published_at)} and can no longer be edited.</p>
        <Link to={`/notes/${draft.id}`} className="mt-4 inline-block font-semibold underline">View notes</Link>
      </div>
    )
  }

  // ---- Editing helpers: each returns a new copy of draft (never mutate state) ----
  // F is the column being edited, so TypeScript can check that the new value
  // fits it: Note[F][number] means "one item of that column's list".
  const updateField = <F extends keyof Note>(field: F, value: Note[F]) => setDraft({ ...draft, [field]: value })

  const listOf = <F extends ListField>(field: F) => (draft[field] ?? []) as Note[F][number][]
  const updateListItem = <F extends ListField>(field: F, index: number, patch: Partial<Note[F][number]>) =>
    updateField(field, listOf(field).map((item, i) => (i === index ? { ...item, ...patch } : item)) as Note[F])
  const removeListItem = (field: ListField, index: number) =>
    updateField(field, listOf(field).filter((_, i) => i !== index) as Note[ListField])
  const addListItem = <F extends ListField>(field: F, item: Note[F][number]) =>
    updateField(field, [...listOf(field), item] as Note[F])

  const updateOption = (qIndex: number, optIndex: number, value: string) => {
    const question = draft.practice_questions[qIndex]
    const options = question.options.map((o, i) => (i === optIndex ? value : o))
    updateListItem("practice_questions", qIndex, { options })
  }

  // Save to the database. `publish` also sets published_at.
  const save = async (publish: boolean) => {
    setSaving(true)
    setMessage("")
    const changes: Partial<Note> = {
      title: draft.title,
      summary_detailed: draft.summary_detailed,
      action_items: draft.action_items,
      practice_questions: draft.practice_questions,
    }
    if (publish) changes.published_at = new Date().toISOString()

    // .select() returns the rows that were actually updated. With RLS, an
    // update that isn't allowed doesn't error: it just updates 0 rows, so we
    // check the count ourselves.
    const { data, error } = await supabase.from("notes").update(changes).eq("id", draft.id).select("id")
    setSaving(false)

    if (error || !data || data.length === 0) {
      console.log("Save error:", error)
      setMessage("Couldn't save. Your account may not be approved as a contributor, or these notes were already published.")
      return
    }
    if (publish) navigate(`/notes/${draft.id}`)
    else setMessage("Draft saved.")
  }

  const handlePublish = () => {
    const ok = window.confirm(
      `Publish these notes? Everyone enrolled in ${recording.courses?.code} will be able to read them. ` +
        "Published notes can't be edited or deleted.",
    )
    if (ok) save(true)
  }

  const sections = draft.summary_detailed ?? []
  const actionItems = draft.action_items ?? []
  const questions = draft.practice_questions ?? []

  return (
    <div className="pb-10">
      <div className="flex items-center justify-between gap-3">
        <Link to="/contributor" className="inline-flex items-center gap-1 text-sm text-primary/60 hover:text-primary">
          <ArrowLeft size={16} /> My recordings
        </Link>
        <div className="flex gap-2">
          <button
            onClick={() => save(false)}
            disabled={saving}
            className="rounded-full border border-primary/20 px-4 py-2 text-sm font-semibold hover:border-primary disabled:opacity-50"
          >
            Save draft
          </button>
          <button
            onClick={handlePublish}
            disabled={saving}
            className="inline-flex items-center gap-2 rounded-full bg-accent px-4 py-2 text-sm font-semibold text-primary hover:bg-accent-hover disabled:opacity-50"
          >
            <Send size={16} /> Publish
          </button>
        </div>
      </div>

      {message && <p className="mt-4 rounded-2xl bg-accent-soft p-3 text-sm">{message}</p>}

      <h1 className="mt-4 text-2xl font-extrabold sm:text-3xl">Review AI-generated notes</h1>
      <p className="mt-1 text-sm text-primary/60">
        {recording.courses?.code}: {recording.courses?.name} · {recording.lecturer_name} · {formatDate(recording.created_at)}
        {recording.duration_seconds ? ` · ${formatDuration(recording.duration_seconds)}` : ""}
      </p>

      {/* Title */}
      <Card title="Title">
        <input
          value={draft.title ?? ""}
          onChange={(e) => updateField("title", e.target.value)}
          placeholder="Lecture topic"
          className="w-full rounded-2xl border-2 border-primary/20 px-4 py-2 font-semibold"
        />
      </Card>

      {/* Notes: one version only */}
      <Card title="Notes">
        <div className="space-y-3">
          {sections.map((section, i) => (
            <div key={i} className="rounded-2xl border border-primary/10 p-3">
              <div className="flex gap-2">
                <input
                  value={section.heading ?? ""}
                  onChange={(e) => updateListItem("summary_detailed", i, { heading: e.target.value })}
                  placeholder="Heading"
                  className="flex-1 rounded-xl border border-primary/20 px-3 py-1.5 font-semibold"
                />
                <IconButton label="Remove section" onClick={() => removeListItem("summary_detailed", i)} />
              </div>
              <textarea
                rows={4}
                value={section.body ?? ""}
                onChange={(e) => updateListItem("summary_detailed", i, { body: e.target.value })}
                className="mt-2 w-full rounded-xl border border-primary/20 px-3 py-2 text-sm"
              />
            </div>
          ))}
        </div>
        <AddButton onClick={() => addListItem("summary_detailed", { heading: "", body: "" })}>Add section</AddButton>
      </Card>

      {/* Action items */}
      <Card title="Action items">
        <div className="space-y-2">
          {actionItems.map((item, i) => (
            <div key={i} className="flex flex-col gap-2 sm:flex-row">
              <select
                value={item.type ?? "other"}
                onChange={(e) => updateListItem("action_items", i, { type: e.target.value as ActionType })}
                className="rounded-xl border border-primary/20 px-3 py-1.5 text-sm"
              >
                {Object.entries(ACTION_TYPES).map(([value, label]) => (
                  <option key={value} value={value}>{label}</option>
                ))}
              </select>
              <input
                value={item.text ?? ""}
                onChange={(e) => updateListItem("action_items", i, { text: e.target.value })}
                className="flex-1 rounded-xl border border-primary/20 px-3 py-1.5 text-sm"
              />
              <IconButton label="Remove action item" onClick={() => removeListItem("action_items", i)} />
            </div>
          ))}
        </div>
        <AddButton onClick={() => addListItem("action_items", { type: "assignment", text: "" })}>Add action item</AddButton>
      </Card>

      {/* Practice questions */}
      <Card title={`Practice questions (${questions.length})`}>
        <div className="space-y-4">
          {questions.map((q, qi) => (
            <div key={qi} className="rounded-2xl border border-primary/10 p-4">
              <div className="flex items-center justify-between">
                <span className="text-xs font-bold uppercase tracking-wider text-primary/50">Question {qi + 1}</span>
                <IconButton label="Delete question" onClick={() => removeListItem("practice_questions", qi)} />
              </div>
              <textarea
                rows={2}
                value={q.question ?? ""}
                onChange={(e) => updateListItem("practice_questions", qi, { question: e.target.value })}
                placeholder="Question"
                className="mt-2 w-full rounded-xl border border-primary/20 px-3 py-2 text-sm"
              />
              <p className="mt-2 text-xs text-primary/60">Tick the correct answer.</p>
              <div className="mt-1 grid gap-2">
                {(q.options ?? []).map((option, oi) => (
                  <label
                    key={oi}
                    className={`flex items-center gap-2 rounded-xl border px-3 py-1.5 text-sm ${
                      q.correct_index === oi ? "border-accent bg-accent-soft" : "border-primary/15"
                    }`}
                  >
                    <input
                      type="radio"
                      name={`correct-${qi}`}
                      checked={q.correct_index === oi}
                      onChange={() => updateListItem("practice_questions", qi, { correct_index: oi })}
                      className="accent-primary"
                    />
                    <span className="w-4 font-bold">{String.fromCharCode(65 + oi)}.</span>
                    <input
                      value={option}
                      onChange={(e) => updateOption(qi, oi, e.target.value)}
                      className="flex-1 bg-transparent outline-none"
                    />
                  </label>
                ))}
              </div>
              <textarea
                rows={2}
                value={q.explanation ?? ""}
                onChange={(e) => updateListItem("practice_questions", qi, { explanation: e.target.value })}
                placeholder="Explanation shown after answering"
                className="mt-2 w-full rounded-xl border border-primary/20 px-3 py-2 text-sm"
              />
            </div>
          ))}
        </div>
        <AddButton
          onClick={() =>
            addListItem("practice_questions", { question: "", options: ["", "", "", ""], correct_index: 0, explanation: "" })
          }
        >
          Add question
        </AddButton>
      </Card>
    </div>
  )
}

function Card({ title, children }: { title: string; children: ReactNode }) {
  return (
    <section className="mt-6 rounded-3xl border border-primary/10 bg-white p-5 sm:p-6">
      <h2 className="mb-3 text-lg font-bold">{title}</h2>
      {children}
    </section>
  )
}

function AddButton({ onClick, children }: { onClick: () => void; children: ReactNode }) {
  return (
    <button onClick={onClick} className="mt-3 inline-flex items-center gap-1 rounded-full border border-primary/20 px-3 py-1.5 text-sm font-semibold hover:border-primary">
      <Plus size={16} /> {children}
    </button>
  )
}

function IconButton({ label, onClick }: { label: string; onClick: () => void }) {
  return (
    <button onClick={onClick} aria-label={label} title={label} className="shrink-0 rounded-full p-2 text-primary/40 hover:bg-red-50 hover:text-red-600">
      <Trash2 size={16} />
    </button>
  )
}

export default ReviewNotes
