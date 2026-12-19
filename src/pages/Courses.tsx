import { useEffect, useMemo, useState } from "react"
import { useNavigate, useSearchParams } from "react-router-dom"
import { Check, Search } from "lucide-react"
import { supabase } from "../lib/supabase"
import { useSignedInUser } from "../context/useAuth"
import Loader from "../components/Loader"
import type { Course, ProgramCourse } from "../types/database"

// Pick the courses you take this semester. Each picked course is one row in
// the enrollments table (profile_id + course_id). Your feed shows notes for
// these courses, and contributors can only record courses they're enrolled in.
//
// By default it shows the courses of YOUR programme and year (the
// program_courses table, matched on profile.program + profile.year_group).
// "All courses" lists every course in the university, for electives,
// resits and carried-over courses.
//
// First visit after signup arrives with ?welcome=1: a friendlier heading,
// and your programme's courses come pre-ticked.

type CourseItem = Pick<Course, "id" | "code" | "name" | "lecturer">
type ProgramRow = Pick<ProgramCourse, "course_id" | "semester">
type CourseGroup = { title: string | null; items: CourseItem[] }

const SEMESTER_TITLES: Record<number, string> = { 1: "First semester", 2: "Second semester" }

function Courses() {
  const { user, profile } = useSignedInUser()
  const navigate = useNavigate()
  const [searchParams] = useSearchParams()
  const isWelcome = searchParams.get("welcome") === "1"

  const [courses, setCourses] = useState<CourseItem[]>([])           // every course in the university
  const [programCourses, setProgramCourses] = useState<ProgramRow[]>([]) // [{ course_id, semester }] for my programme + year
  const [saved, setSaved] = useState(new Set<string>())        // what's in the database
  const [selected, setSelected] = useState(new Set<string>())  // what's ticked on screen
  const [showAll, setShowAll] = useState(false)
  const [query, setQuery] = useState("")
  const [loading, setLoading] = useState(true)
  const [saving, setSaving] = useState(false)
  const [error, setError] = useState("")

  const program = profile?.program ?? ""
  const yearGroup = profile?.year_group ?? null

  useEffect(() => {
    async function load() {
      // RLS only returns courses / mappings from the user's own university.
      const programQuery = program && yearGroup
        ? supabase
            .from("program_courses")
            .select("course_id, semester")
            .eq("program", program)
            .eq("year_group", yearGroup)
        : Promise.resolve({ data: [], error: null })

      const [coursesRes, enrollmentsRes, programRes] = await Promise.all([
        supabase.from("courses").select("id, code, name, lecturer").order("code"),
        supabase.from("enrollments").select("course_id").eq("profile_id", user.id),
        programQuery,
      ])
      if (coursesRes.error || enrollmentsRes.error || programRes.error) {
        setError("Couldn't load courses. Please refresh and try again.")
        setLoading(false)
        return
      }

      const ids = new Set(enrollmentsRes.data.map((row) => row.course_id))
      setCourses(coursesRes.data)
      setProgramCourses(programRes.data)
      setSaved(ids)
      // Nothing saved yet (first visit): pre-tick the programme's courses.
      setSelected(ids.size > 0 ? new Set(ids) : new Set(programRes.data.map((row) => row.course_id)))
      // No course list for this programme yet: go straight to "All courses".
      setShowAll(programRes.data.length === 0)
      setLoading(false)
    }
    load()
  }, [user.id, program, yearGroup])

  // The groups of course cards to show, before searching.
  const groups = useMemo((): CourseGroup[] => {
    const byId = new Map(courses.map((c) => [c.id, c]))

    if (showAll) return [{ title: null, items: courses }]

    // My programme, grouped by semester (1, 2, then unknown).
    const programIds = new Set(programCourses.map((row) => row.course_id))
    const bySemester = new Map<number, CourseItem[]>()
    for (const row of programCourses) {
      const course = byId.get(row.course_id)
      if (!course) continue
      const key = row.semester ?? 0
      bySemester.set(key, [...(bySemester.get(key) ?? []), course])
    }
    const result: CourseGroup[] = [...bySemester]
      .sort(([a], [b]) => (a || 9) - (b || 9))
      .map(([key, items]) => ({
        title: SEMESTER_TITLES[key] ?? "Courses",
        items: items.sort((a, b) => a.code.localeCompare(b.code)),
      }))

    // Courses you already saved from outside your programme (electives,
    // resits...) stay visible here so you can untick them.
    const extras = [...saved].filter((id) => !programIds.has(id)).map((id) => byId.get(id)).filter((c) => c !== undefined)
    if (extras.length > 0) result.push({ title: "Other courses you've added", items: extras })

    return result
  }, [courses, programCourses, saved, showAll])

  const visibleGroups = useMemo(() => {
    const q = query.trim().toLowerCase()
    if (!q) return groups
    return groups
      .map((group) => ({
        ...group,
        items: group.items.filter((c) =>
          [c.code, c.name, c.lecturer].some((field) => field?.toLowerCase().includes(q)),
        ),
      }))
      .filter((group) => group.items.length > 0)
  }, [groups, query])

  function toggle(courseId: string) {
    const next = new Set(selected)
    if (next.has(courseId)) next.delete(courseId)
    else next.add(courseId)
    setSelected(next)
  }

  async function handleSave() {
    if (!profile) {
      setError("We couldn't find your profile. Please refresh and try again.")
      return
    }
    const universityId = profile.university_id
    setSaving(true)
    setError("")
    // Work out the difference between the database and the screen.
    const toAdd = [...selected].filter((id) => !saved.has(id))
    const toRemove = [...saved].filter((id) => !selected.has(id))

    if (toAdd.length > 0) {
      const rows = toAdd.map((courseId) => ({
        profile_id: user.id,
        course_id: courseId,
        university_id: universityId,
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

  const hasProgramList = programCourses.length > 0
  const tabClass = (active: boolean) =>
    `rounded-full px-4 py-1.5 text-sm font-semibold transition-colors ${
      active ? "bg-primary text-white" : "text-primary/70 hover:bg-primary/5"
    }`

  return (
    <div className="pb-24">
      <h1 className="text-2xl font-extrabold sm:text-3xl">
        {isWelcome ? "Welcome! Which courses are you taking?" : "My courses"}
      </h1>
      <p className="mt-2 text-sm text-primary/70">
        {hasProgramList && isWelcome && saved.size === 0
          ? "We've ticked your programme's courses for you. Untick any you don't take, and add electives or resits from All courses."
          : "Pick every course you take this semester. Notes for these courses will show up in your feed."}
      </p>

      {/* My programme / All courses */}
      <div className="mt-6 inline-flex rounded-full border-2 border-primary/10 bg-white p-1">
        <button type="button" onClick={() => setShowAll(false)} className={tabClass(!showAll)}>
          My programme
        </button>
        <button type="button" onClick={() => setShowAll(true)} className={tabClass(showAll)}>
          All courses
        </button>
      </div>
      {!showAll && program && (
        <p className="mt-3 text-sm font-medium text-primary/70">
          {program}{yearGroup ? ` · Year ${yearGroup}` : ""}
        </p>
      )}

      <div className="relative mt-4">
        <Search size={18} className="pointer-events-none absolute left-4 top-1/2 -translate-y-1/2 text-primary/40" />
        <input
          value={query}
          onChange={(e) => setQuery(e.target.value)}
          placeholder={showAll ? "Search all courses by code, name or lecturer" : "Search your programme's courses"}
          className="w-full rounded-3xl border-2 border-primary/20 bg-white py-2 pl-11 pr-4 focus:border-primary focus:outline-none"
        />
      </div>

      {!showAll && !hasProgramList ? (
        <div className="mt-10 rounded-3xl border-2 border-dashed border-primary/15 p-6 text-center text-sm text-primary/70">
          <p>
            We haven't added the course list for{" "}
            <span className="font-semibold">{program || "your programme"}{yearGroup ? `, Year ${yearGroup}` : ""}</span> yet.
          </p>
          <button type="button" onClick={() => setShowAll(true)} className="mt-3 font-semibold text-primary underline underline-offset-4 hover:text-accent">
            Find your courses in All courses
          </button>
        </div>
      ) : courses.length === 0 ? (
        <p className="mt-10 text-center text-sm text-primary/60">
          No courses have been added for your university yet.
        </p>
      ) : visibleGroups.length === 0 ? (
        <p className="mt-10 text-center text-sm text-primary/60">
          No course matches "{query}".
          {!showAll && (
            <>
              {" "}
              <button type="button" onClick={() => setShowAll(true)} className="font-semibold text-primary underline underline-offset-4 hover:text-accent">
                Search all courses
              </button>
            </>
          )}
        </p>
      ) : (
        visibleGroups.map((group) => (
          <section key={group.title ?? "all"} className="mt-6">
            {group.title && (
              <h2 className="mb-3 text-xs font-bold uppercase tracking-wider text-primary/50">{group.title}</h2>
            )}
            <div className="grid gap-3 sm:grid-cols-2">
              {group.items.map((course) => (
                <CourseCard
                  key={course.id}
                  course={course}
                  on={selected.has(course.id)}
                  onToggle={() => toggle(course.id)}
                />
              ))}
            </div>
          </section>
        ))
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

function CourseCard({ course, on, onToggle }: { course: CourseItem; on: boolean; onToggle: () => void }) {
  return (
    <button
      type="button"
      onClick={onToggle}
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
}

export default Courses
