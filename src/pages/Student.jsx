import { useEffect, useMemo, useState } from "react"
import { Link } from "react-router-dom"
import { Sparkles } from "lucide-react"
import { supabase } from "../lib/supabase"
import { useAuth } from "../context/useAuth"
import { formatDate, previewText } from "../lib/notes"
import Loader from "../components/Loader"

// The course feed: published notes for the courses you're enrolled in,
// newest first. Every student (and contributor) lands here.
//
// We ask for ALL published notes; Row Level Security in Supabase only returns
// notes for courses this user is enrolled in, so the filtering is done by
// the database, not by this page.
function Student() {
  const { user, profile } = useAuth()
  const [notes, setNotes] = useState([])
  const [courses, setCourses] = useState([])
  const [courseFilter, setCourseFilter] = useState("all")
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState("")

  useEffect(() => {
    async function load() {
      const [notesRes, enrollmentsRes] = await Promise.all([
        // notes -> recordings -> courses: one note can be joined to its
        // recording (lecturer, course) without notes storing those itself.
        supabase
          .from("notes")
          .select("id, title, summary_brief, published_at, recordings!inner(course_id, lecturer_name, courses(code, name))")
          .not("published_at", "is", null)
          .order("published_at", { ascending: false }),
        supabase.from("enrollments").select("courses(id, code, name)").eq("profile_id", user.id),
      ])
      if (notesRes.error || enrollmentsRes.error) {
        setError("Couldn't load your feed. Please refresh and try again.")
      } else {
        setNotes(notesRes.data)
        setCourses(enrollmentsRes.data.map((row) => row.courses).filter(Boolean))
      }
      setLoading(false)
    }
    load()
  }, [user.id])

  const visibleNotes = useMemo(
    () => (courseFilter === "all" ? notes : notes.filter((n) => n.recordings.course_id === courseFilter)),
    [notes, courseFilter],
  )

  if (loading) return <Loader label="Loading your feed…" />

  const firstName = profile?.full_name?.split(" ")[0] || "there"

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-extrabold sm:text-3xl">Hey {firstName} 👋</h1>
        <p className="mt-1 text-sm text-primary/70">Here are the latest notes from your courses.</p>
      </div>

      {error && <p className="rounded-2xl bg-red-50 p-3 text-sm text-red-700">{error}</p>}

      {courses.length > 0 && (
        <div className="flex flex-wrap gap-2">
          <FilterChip label="All courses" active={courseFilter === "all"} onClick={() => setCourseFilter("all")} />
          {courses.map((c) => (
            <FilterChip key={c.id} label={c.code} active={courseFilter === c.id} onClick={() => setCourseFilter(c.id)} />
          ))}
        </div>
      )}

      {courses.length === 0 ? (
        <EmptyState
          title="You haven't picked any courses yet"
          body="Choose your courses and their notes will appear here."
          action={<Link to="/courses?welcome=1" className="mt-4 inline-block rounded-full bg-primary px-5 py-2 text-sm font-semibold text-white">Pick courses</Link>}
        />
      ) : visibleNotes.length === 0 ? (
        <EmptyState
          title="No notes yet"
          body="A contributor in your course will record the first lecture soon. Notes will appear here as soon as they're published."
        />
      ) : (
        <div className="grid gap-4">
          {visibleNotes.map((note) => {
            const course = note.recordings.courses
            return (
              <Link
                key={note.id}
                to={`/notes/${note.id}`}
                className="group rounded-3xl border border-primary/10 bg-white p-5 shadow-sm transition-shadow hover:shadow-md"
              >
                <p className="text-xs font-bold uppercase tracking-wider text-accent">{course?.code}</p>
                <p className="font-semibold group-hover:underline">{note.title || course?.name}</p>
                <p className="mt-1 text-xs text-primary/60">
                  {course?.name} · {note.recordings.lecturer_name} · {formatDate(note.published_at)}
                </p>
                {previewText(note) && (
                  <p className="mt-3 flex items-start gap-2 text-sm text-primary/80">
                    <Sparkles size={16} className="mt-0.5 shrink-0 text-accent" />
                    <span className="line-clamp-2">{previewText(note)}</span>
                  </p>
                )}
              </Link>
            )
          })}
        </div>
      )}
    </div>
  )
}

function FilterChip({ label, active, onClick }) {
  return (
    <button
      onClick={onClick}
      className={`rounded-full border px-3 py-1 text-xs font-semibold transition-colors ${
        active ? "border-primary bg-primary text-white" : "border-primary/20 text-primary/70 hover:border-primary/40"
      }`}
    >
      {label}
    </button>
  )
}

function EmptyState({ title, body, action }) {
  return (
    <div className="rounded-3xl border-2 border-dashed border-primary/15 bg-white/60 p-10 text-center">
      <Sparkles className="mx-auto mb-3 text-accent" size={28} />
      <h2 className="text-lg font-bold">{title}</h2>
      <p className="mx-auto mt-1 max-w-sm text-sm text-primary/70">{body}</p>
      {action}
    </div>
  )
}

export default Student
