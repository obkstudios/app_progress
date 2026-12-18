import { useEffect, useState } from "react"
import { Link, useParams } from "react-router-dom"
import { ArrowLeft, CheckCircle2, ClipboardList, MessageCircle, Sparkles } from "lucide-react"
import { supabase } from "../lib/supabase"
import { ACTION_TYPES, SUMMARY_LEVELS, formatDate, whatsappShareUrl } from "../lib/notes"
import Loader from "../components/Loader"

// One lecture's notes: summary (Brief / Standard / Detailed), action items,
// practice questions, and a WhatsApp share button.
function NoteView() {
  const { noteId } = useParams()
  const [note, setNote] = useState(null)
  const [loading, setLoading] = useState(true)
  const [level, setLevel] = useState("summary_standard")
  // Ticked action items live only in this browser tab for now (not saved).
  const [done, setDone] = useState({})

  useEffect(() => {
    async function load() {
      // RLS decides whether this user may see the note (published + enrolled,
      // or the contributor's own draft). If not allowed, data is just null.
      const { data, error } = await supabase
        .from("notes")
        .select("*, recordings(lecturer_name, textbook_reference, created_at, courses(code, name))")
        .eq("id", noteId)
        .maybeSingle()
      if (error) console.log("Could not load note:", error.message)
      setNote(data)
      setLoading(false)
    }
    load()
  }, [noteId])

  if (loading) return <Loader label="Loading notes…" />

  if (!note) {
    return (
      <div className="py-16 text-center">
        <p className="text-primary/70">We couldn't find these notes, or they're not shared with your courses.</p>
        <Link to="/student" className="mt-4 inline-block font-semibold text-primary underline">Back to feed</Link>
      </div>
    )
  }

  const recording = note.recordings
  const course = recording?.courses
  const sections = note[level] ?? []
  const actionItems = note.action_items ?? []
  const questions = note.practice_questions ?? []

  function openWhatsApp() {
    const url = whatsappShareUrl({
      courseCode: course?.code ?? "",
      title: note.title || course?.name || "Lecture",
      url: window.location.href,
    })
    window.open(url, "_blank", "noopener")
  }

  return (
    <div className="pb-24">
      <Link to="/student" className="inline-flex items-center gap-1 text-sm text-primary/60 hover:text-primary">
        <ArrowLeft size={16} /> Back to feed
      </Link>

      {!note.published_at && (
        <p className="mt-4 rounded-2xl bg-accent-soft p-3 text-sm font-medium">
          Draft preview: only you can see this until it's published.
        </p>
      )}

      {/* Header */}
      <div className="mt-4 rounded-3xl border border-primary/10 bg-white p-6 shadow-sm">
        <p className="text-xs font-bold uppercase tracking-wider text-accent">{course?.code}</p>
        <h1 className="text-2xl font-extrabold sm:text-3xl">{note.title || course?.name}</h1>
        <div className="mt-2 flex flex-wrap gap-x-4 gap-y-1 text-sm text-primary/60">
          <span>{course?.name}</span>
          <span>{recording?.lecturer_name}</span>
          <span>{formatDate(note.published_at || recording?.created_at)}</span>
          {recording?.textbook_reference && <span>📖 {recording.textbook_reference}</span>}
        </div>

        {/* Summary depth toggle */}
        <div className="mt-5 inline-flex rounded-full border border-primary/15 bg-cream p-1">
          {SUMMARY_LEVELS.map((option) => (
            <button
              key={option.key}
              onClick={() => setLevel(option.key)}
              className={`rounded-full px-4 py-1.5 text-sm font-semibold transition-colors ${
                level === option.key ? "bg-primary text-white" : "text-primary/60 hover:text-primary"
              }`}
            >
              {option.label}
            </button>
          ))}
        </div>
      </div>

      {/* Summary sections */}
      <section className="mt-6 space-y-4">
        {sections.length === 0 ? (
          <p className="text-sm text-primary/60">No summary at this level.</p>
        ) : (
          sections.map((section, i) => (
            <div key={i} className="rounded-3xl border border-primary/10 bg-white p-5">
              {section.heading && <h2 className="text-lg font-bold">{section.heading}</h2>}
              <p className="mt-2 whitespace-pre-line leading-relaxed text-primary/85">{section.body}</p>
            </div>
          ))
        )}
      </section>

      {/* Action items */}
      {actionItems.length > 0 && (
        <section className="mt-6 rounded-3xl border-2 border-accent bg-accent-soft/60 p-5">
          <div className="mb-1 flex items-center gap-2">
            <ClipboardList size={20} className="text-accent" />
            <h2 className="text-lg font-bold">Action items</h2>
          </div>
          <p className="mb-4 text-sm text-primary/70">Assignments, deadlines and exam hints the lecturer mentioned.</p>
          <ul className="space-y-2">
            {actionItems.map((item, i) => (
              <li key={i} className="flex items-start gap-3 rounded-2xl bg-white p-3">
                <input
                  type="checkbox"
                  checked={!!done[i]}
                  onChange={(e) => setDone({ ...done, [i]: e.target.checked })}
                  className="mt-1 h-4 w-4 accent-primary"
                />
                <div className={done[i] ? "text-primary/40 line-through" : ""}>
                  <span className="mr-2 rounded-full bg-primary/5 px-2 py-0.5 text-xs font-semibold">
                    {ACTION_TYPES[item.type] ?? ACTION_TYPES.other}
                  </span>
                  <span className="text-sm">{item.text}</span>
                </div>
              </li>
            ))}
          </ul>
        </section>
      )}

      {/* Practice questions */}
      {questions.length > 0 && <PracticeQuestions questions={questions} />}

      {/* WhatsApp share: floats above the phone tab bar */}
      <button
        onClick={openWhatsApp}
        className="fixed bottom-20 right-4 z-30 flex items-center gap-2 rounded-full bg-green-600 px-5 py-3 text-sm font-semibold text-white shadow-lg transition-transform hover:scale-105 md:bottom-6"
      >
        <MessageCircle size={16} /> Share on WhatsApp
      </button>
    </div>
  )
}

// Shows one question at a time: pick an option, submit, see the answer, next.
function PracticeQuestions({ questions }) {
  const [index, setIndex] = useState(0)
  const [picked, setPicked] = useState(null)
  const [submitted, setSubmitted] = useState(false)
  const question = questions[index]
  const isLast = index === questions.length - 1

  function next() {
    setIndex(index + 1)
    setPicked(null)
    setSubmitted(false)
  }

  return (
    <section className="mt-6 rounded-3xl border border-primary/10 bg-white p-6">
      <div className="mb-4 flex items-center justify-between">
        <div className="flex items-center gap-2">
          <Sparkles size={20} className="text-accent" />
          <h2 className="text-lg font-bold">Practice questions</h2>
        </div>
        <span className="text-sm text-primary/60">
          {index + 1} of {questions.length}
        </span>
      </div>

      <p className="font-semibold">{question.question}</p>
      <div className="mt-4 grid gap-2">
        {(question.options ?? []).map((option, i) => {
          const isCorrect = submitted && i === question.correct_index
          const isWrong = submitted && i === picked && i !== question.correct_index
          return (
            <button
              key={i}
              disabled={submitted}
              onClick={() => setPicked(i)}
              className={`flex items-center gap-3 rounded-2xl border p-3 text-left text-sm transition-colors ${
                isCorrect
                  ? "border-green-600 bg-green-50"
                  : isWrong
                    ? "border-red-500 bg-red-50"
                    : picked === i
                      ? "border-primary bg-accent-soft"
                      : "border-primary/15 hover:border-primary/40"
              }`}
            >
              <span className="grid h-6 w-6 shrink-0 place-items-center rounded-full border border-primary/30 text-xs font-bold">
                {String.fromCharCode(65 + i)}
              </span>
              {option}
            </button>
          )
        })}
      </div>

      {!submitted ? (
        <button
          disabled={picked === null}
          onClick={() => setSubmitted(true)}
          className="mt-4 rounded-full bg-primary px-5 py-2 text-sm font-semibold text-white hover:bg-primary-hover disabled:opacity-40"
        >
          Submit answer
        </button>
      ) : (
        <div className="mt-4 space-y-3">
          <div className={`rounded-2xl p-3 text-sm ${picked === question.correct_index ? "bg-green-50 text-green-800" : "bg-red-50 text-red-700"}`}>
            {picked === question.correct_index ? "Correct! 🎉" : "Not quite."}
            {question.explanation && <p className="mt-1 text-primary/80">{question.explanation}</p>}
          </div>
          {isLast ? (
            <p className="flex items-center gap-2 text-sm text-primary/70">
              <CheckCircle2 size={16} className="text-green-600" /> You've finished all the questions for this lecture.
            </p>
          ) : (
            <button onClick={next} className="rounded-full bg-primary px-5 py-2 text-sm font-semibold text-white hover:bg-primary-hover">
              Next question
            </button>
          )}
        </div>
      )}
    </section>
  )
}

export default NoteView
