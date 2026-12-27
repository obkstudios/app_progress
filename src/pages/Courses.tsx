import { useEffect, useMemo, useState } from "react"
import { useNavigate, useSearchParams } from "react-router-dom"
import { Check, CloudOff, Search, X } from "lucide-react"
import { supabase } from "../lib/supabase"
import { useSignedInUser } from "../context/useAuth"
import Loader from "../components/Loader"
import { FormError } from "../components/Field"
import { useDocumentTitle } from "../hooks/useDocumentTitle"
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
  const [loadFailed, setLoadFailed] = useState(false)
  useDocumentTitle(isWelcome ? "Pick your courses" : "My courses")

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
        setLoadFailed(true)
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

  if (loadFailed) {
    return (
      <div className="paper mt-2 px-6 py-12 text-center">
        <span className="mx-auto grid h-12 w-12 place-items-center rounded-2xl bg-accent-soft text-amber-700"><CloudOff size={22} /></span>
        <h1 className="mt-4 text-lg font-bold">We couldn't load the courses</h1>
        <p className="mx-auto mt-1 max-w-sm text-sm text-primary/60">Check your connection, then try again.</p>
        <button onClick={() => window.location.reload()} className="btn btn-primary mt-5">Try again</button>
      </div>
    )
  }

  const hasProgramList = programCourses.length > 0
  // How many ticks differ from what's saved, for the save bar.
  const changes =
    [...selected].filter((id) => !saved.has(id)).length + [...saved].filter((id) => !selected.has(id)).length
  const tabClass = (active: boolean) =>
    `rounded-full px-4 py-1.5 text-sm font-semibold transition-all duration-200 ${
      active ? "bg-white text-primary shadow-[var(--shadow-card)]" : "text-primary/55 hover:text-primary"
    }`

  return (
    <div className="page-in pt-2 pb-24">
      <h1 className="text-[1.875rem] leading-[1.1] font-bold tracking-[-0.03em] sm:text-[2.5rem]">
        {isWelcome ? "Welcome! Which courses are you taking?" : "My courses"}
      </h1>
      <p className="mt-2 max-w-xl text-[0.9375rem] leading-relaxed text-primary/60">
        {hasProgramList && isWelcome && saved.size === 0
          ? "We've ticked your programme's courses for you. Untick any you don't take, and add electives or resits from All courses."
          : "Pick every course you take this semester. Notes for these courses will show up in your feed."}
      </p>

      {/* My programme / All courses */}
      <div className="mt-6 flex flex-wrap items-center gap-x-4 gap-y-2">
        {/* A segmented control: two options in one sunken track. */}
        <div role="group" aria-label="Which courses to show" className="inline-flex rounded-full bg-sand p-1">
          <button type="button" aria-pressed={!showAll} onClick={() => setShowAll(false)} className={tabClass(!showAll)}>
            My programme
          </button>
          <button type="button" aria-pressed={showAll} onClick={() => setShowAll(true)} className={tabClass(showAll)}>
            All courses
          </button>
        </div>
        {!showAll && program && (
          <p className="text-sm font-medium text-primary/55">
            {program}{yearGroup ? ` · Year ${yearGroup}` : ""}
          </p>
        )}
      </div>

      <div className="relative mt-4">
        <Search size={18} className="pointer-events-none absolute left-3.5 top-1/2 -translate-y-1/2 text-primary/40" aria-hidden="true" />
        <input
          type="search"
          aria-label="Search courses"
          value={query}
          onChange={(e) => setQuery(e.target.value)}
          onKeyDown={(e) => { if (e.key === "Escape") setQuery("") }}
          placeholder={showAll ? "Search by code, name or lecturer" : "Search your programme's courses"}
          className="field-input pr-10 pl-10 [&::-webkit-search-cancel-button]:hidden"
        />
        {query && (
          <button
            type="button"
            onClick={() => setQuery("")}
            aria-label="Clear search"
            className="absolute top-1/2 right-2 grid h-8 w-8 -translate-y-1/2 place-items-center rounded-full text-primary/45 hover:bg-primary/5 hover:text-primary"
          >
            <X size={16} />
          </button>
        )}
      </div>

      {!showAll && !hasProgramList ? (
        <div className="paper mt-8 px-6 py-10 text-center text-sm text-primary/65">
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
          <section key={group.title ?? "all"} className="mt-7">
            {group.title && (
              <h2 className="mb-3 flex items-center gap-2 text-[0.6875rem] font-semibold tracking-[0.12em] text-primary/45 uppercase">
                {group.title}
                <span className="rounded-full bg-primary/[0.06] px-1.5 py-px text-[10px] tabular-nums">{group.items.length}</span>
              </h2>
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

      {/* Save bar: floats above the phone tab bar, at the bottom on desktop.
          The phone tab bar is 4rem tall plus the iPhone home-bar space. */}
      <div className="fixed inset-x-0 bottom-[calc(4.25rem+env(safe-area-inset-bottom))] z-30 px-3 md:bottom-4">
        <div className="mx-auto max-w-3xl">
          {error && <div className="mb-2"><FormError>{error}</FormError></div>}
          <div className="flex items-center justify-between gap-3 rounded-full border border-primary/8 bg-white/95 py-2 pr-2 pl-5 shadow-[var(--shadow-pop)] backdrop-blur">
            <span className="min-w-0 text-sm">
              <span className="font-bold tabular-nums">{selected.size}</span>
              <span className="text-primary/55"> selected</span>
              {changes > 0 && saved.size > 0 && (
                <span className="hidden text-primary/45 sm:inline"> · {changes} unsaved {changes === 1 ? "change" : "changes"}</span>
              )}
            </span>
            <button
              onClick={handleSave}
              disabled={saving || selected.size === 0}
              className="btn btn-primary"
            >
              {saving ? <><span className="spinner" aria-hidden="true" /> Saving…</> : "Save & open feed"}
            </button>
          </div>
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
      role="checkbox"
      aria-checked={on}
      className={`flex items-start justify-between gap-3 rounded-2xl border p-4 text-left sm:p-5 transition-all duration-150 active:scale-[0.99] ${
        on
          ? "border-primary/70 bg-white shadow-[0_0_0_3px_rgb(30_27_75/0.07),var(--shadow-card)]"
          : "border-primary/10 bg-white/70 hover:border-primary/25 hover:bg-white"
      }`}
    >
      <div className="min-w-0">
        <p className="text-[0.6875rem] font-semibold tracking-[0.12em] text-amber-700 uppercase">{course.code}</p>
        <p className="mt-1.5 leading-snug font-semibold tracking-[-0.01em]">{course.name}</p>
        {course.lecturer && <p className="mt-1 truncate text-sm text-primary/55">{course.lecturer}</p>}
      </div>
      {/* A checkbox drawn to match: fills navy with a tick when picked. */}
      <span
        aria-hidden="true"
        className={`grid h-[22px] w-[22px] shrink-0 place-items-center rounded-md border-[1.5px] transition-colors duration-150 ${
          on ? "border-primary bg-primary text-white" : "border-primary/25 bg-white"
        }`}
      >
        {on && <Check size={14} strokeWidth={3} className="fade-in" />}
      </span>
    </button>
  )
}

export default Courses
