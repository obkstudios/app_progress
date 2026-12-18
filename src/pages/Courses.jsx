import { useEffect, useMemo, useState } from "react"
import { useNavigate, useSearchParams } from "react-router-dom"
import { Check, Search } from "lucide-react"
import { supabase } from "../lib/supabase"
import { useAuth } from "../context/useAuth"
import Loader from "../components/Loader"

// Pick the courses you take this semester. Each picked course is one row in
// the enrollments table (profile_id + course_id). Your feed shows notes for
// these courses, and contributors can only record courses they're enrolled in.
//
// First visit after signup arrives with ?welcome=1 for a friendlier heading.
function Courses() {
  const { user, profile } = useAuth()
  const navigate = useNavigate()
  const [searchParams] = useSearchParams()
  const isWelcome = searchParams.get("welcome") === "1"

  const [courses, setCourses] = useState([])
  const [saved, setSaved] = useState(new Set())      // what's in the database
  const [selected, setSelected] = useState(new Set()) // what's ticked on screen
  const [query, setQuery] = useState("")
  const [loading, setLoading] = useState(true)
  const [saving, setSaving] = useState(false)
  const [error, setError] = useState("")

  useEffect(() => {
    async function load() {
      // RLS only returns courses from the user's own university.
      const [coursesRes, enrollmentsRes] = await Promise.all([
        supabase.from("courses").select("id, code, name, lecturer").order("code"),
        supabase.from("enrollments").select("course_id").eq("profile_id", user.id),
      ])
      if (coursesRes.error || enrollmentsRes.error) {
        setError("Couldn't load courses. Please refresh and try again.")
      } else {
        const ids = new Set(enrollmentsRes.data.map((row) => row.course_id))
        setCourses(coursesRes.data)
        setSaved(ids)
        setSelected(new Set(ids))
      }
      setLoading(false)
    }
    load()
  }, [user.id])

  const filtered = useMemo(() => {
    const q = query.trim().toLowerCase()
    if (!q) return courses
    return courses.filter((c) =>
      [c.code, c.name, c.lecturer].some((field) => field?.toLowerCase().includes(q)),
    )
  }, [courses, query])

  function toggle(courseId) {
    const next = new Set(selected)
    if (next.has(courseId)) next.delete(courseId)
    else next.add(courseId)
    setSelected(next)
  }

  async function handleSave() {
    setSaving(true)
    setError("")
    // Work out the difference between the database and the screen.
    const toAdd = [...selected].filter((id) => !saved.has(id))
    const toRemove = [...saved].filter((id) => !selected.has(id))

    if (toAdd.length > 0) {
      const rows = toAdd.map((courseId) => ({
        profile_id: user.id,
        course_id: courseId,
        university_id: profile.university_id,
      }))
      const { error } = await supabase.from("enrollments").insert(rows)
      if (error) {
        setError("Couldn't save your courses. Please try again.")
        setSaving(false)
        return
      }
    }
    if (toRemove.length > 0) {
      const { error } = await supabase
        .from("enrollments")
        .delete()
        .eq("profile_id", user.id)
        .in("course_id", toRemove)
      if (error) {
        setError("Couldn't remove some courses. Please try again.")
        setSaving(false)
        return
      }
    }
    navigate("/student")
  }

  if (loading) return <Loader label="Loading courses…" />

  return (
    <div className="pb-24">
      <h1 className="text-2xl font-extrabold sm:text-3xl">
        {isWelcome ? "Welcome! Which courses are you taking?" : "My courses"}
      </h1>
      <p className="mt-2 text-sm text-primary/70">
        Pick every course you take this semester. Notes for these courses will show up in your feed.
      </p>

      <div className="relative mt-6">
        <Search size={18} className="pointer-events-none absolute left-4 top-1/2 -translate-y-1/2 text-primary/40" />
        <input
          value={query}
          onChange={(e) => setQuery(e.target.value)}
          placeholder="Search by code, name or lecturer"
          className="w-full rounded-3xl border-2 border-primary/20 bg-white py-2 pl-11 pr-4 focus:border-primary focus:outline-none"
        />
      </div>

      {courses.length === 0 ? (
        <p className="mt-10 text-center text-sm text-primary/60">
          No courses have been added for your university yet.
        </p>
      ) : (
        <div className="mt-6 grid gap-3 sm:grid-cols-2">
          {filtered.map((course) => {
            const on = selected.has(course.id)
            return (
              <button
                key={course.id}
                type="button"
                onClick={() => toggle(course.id)}
                className={`flex items-start justify-between gap-3 rounded-3xl border-2 bg-white p-4 text-left transition-colors ${
                  on ? "border-accent bg-accent-soft" : "border-primary/10 hover:border-primary/30"
                }`}
              >
                <div>
                  <p className="text-xs font-bold uppercase tracking-wider text-accent">{course.code}</p>
                  <p className="mt-1 font-semibold">{course.name}</p>
                  {course.lecturer && <p className="mt-1 text-sm text-primary/60">{course.lecturer}</p>}
                </div>
                <span
                  className={`grid h-6 w-6 shrink-0 place-items-center rounded-full border-2 ${
                    on ? "border-primary bg-primary text-white" : "border-primary/20"
                  }`}
                >
                  {on && <Check size={14} />}
                </span>
              </button>
            )
          })}
        </div>
      )}

      {/* Save bar: sits above the phone tab bar, at the bottom on desktop */}
      <div className="fixed inset-x-0 bottom-16 z-30 border-t border-primary/10 bg-cream/95 px-4 py-3 backdrop-blur md:bottom-0">
        <div className="mx-auto flex max-w-5xl items-center justify-between gap-3">
          <span className="text-sm text-primary/70">{selected.size} selected</span>
          {error && <span className="text-sm text-red-600">{error}</span>}
          <button
            onClick={handleSave}
            disabled={saving || selected.size === 0}
            className="rounded-full bg-primary px-6 py-2.5 text-sm font-semibold text-white hover:bg-primary-hover disabled:opacity-50"
          >
            {saving ? "Saving…" : "Save & open my feed"}
          </button>
        </div>
      </div>
    </div>
  )
}

export default Courses
