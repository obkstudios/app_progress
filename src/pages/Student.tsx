import { useEffect, useState, type CSSProperties, type ReactNode } from "react"
import { Link, useSearchParams } from "react-router-dom"
import { ArrowLeft, ArrowRight, BookOpen, Check, ChevronRight, CloudOff, Plus } from "lucide-react"
import CourseCover from "../components/CourseCover"
import Materials from "../components/Materials"
import { useSignedInUser } from "../context/useAuth"
import { useDocumentTitle } from "../hooks/useDocumentTitle"
import { formatDate } from "../lib/notes"
import { fractionDone, readProgress, type TopicProgress } from "../lib/progress"
import { loadFeed, type Feed, type FeedCourse, type FeedTopic } from "../lib/topics"

// The student's home. Two views, chosen by the address:
//
//   /student               -> "What do you want to learn today?": every course as a card
//   /student?course=<id>   -> that course: its topics and the student's own materials
//
// Choosing a course adds a history entry, so the phone's Back button returns
// to the course cards. TopicView links back to /student?course=<id>.
//
// Where the data comes from is handled in lib/topics.ts.
function Student() {
  const { user, profile } = useSignedInUser()
  const [feed, setFeed] = useState<Feed | null>(null)
  const [error, setError] = useState(false)
  const [searchParams] = useSearchParams()
  const courseId = searchParams.get("course")
  // The time the page opened, for "New notes" badges. Read once, so the
  // page draws the same way every time React re-renders it.
  const [now] = useState(() => Date.now())

  useEffect(() => {
    loadFeed(user.id)
      .then(setFeed)
      .catch((err) => {
        console.log("Could not load feed:", err)
        setError(true)
      })
  }, [user.id])

  // Opening a course (or going back) starts at the top of the page.
  useEffect(() => {
    window.scrollTo(0, 0)
  }, [courseId])

  const course = feed?.courses.find((c) => c.id === courseId)
  useDocumentTitle(course ? course.name : "Home")

  if (error) {
    return (
      <Notice
        icon={<CloudOff size={22} />}
        title="We couldn't load your courses"
        body="Check your connection, then try again."
        action={<button onClick={() => window.location.reload()} className="btn btn-primary mt-5">Try again</button>}
      />
    )
  }
  if (!feed) return courseId ? <CourseSkeleton /> : <PickerSkeleton />

  // Progress is read once per visit, for every topic.
  const progress = new Map(feed.topics.map((t) => [t.id, readProgress(t.id)]))

  if (course) {
    return (
      <CourseView
        key={course.id}
        course={course}
        topics={feed.topics.filter((t) => t.course_id === course.id)}
        progress={progress}
      />
    )
  }
  return <CoursePicker feed={feed} progress={progress} now={now} firstName={profile?.full_name?.trim().split(/\s+/)[0] || ""} />
}

type ProgressMap = Map<string, TopicProgress | null>

// ───────────────────────── "What do you want to learn today?" ─────────────────────────

function CoursePicker({ feed, progress, now, firstName }: { feed: Feed; progress: ProgressMap; now: number; firstName: string }) {
  const { courses, topics } = feed
  const resume = latestUnfinished(topics, progress)
  const done = topics.filter((t) => isDone(progress.get(t.id))).length
  const started = topics.filter((t) => isStarted(progress.get(t.id))).length

  // Courses with something new first (the newest lecture), then the rest by name.
  const newest = (id: string) => Math.max(0, ...topics.filter((t) => t.course_id === id).map((t) => Date.parse(t.recordings.created_at)))
  const ordered = [...courses].sort((a, b) => newest(b.id) - newest(a.id) || a.name.localeCompare(b.name))

  return (
    <div className="page-in">
      <header className="pt-2">
        <p className="eyebrow text-primary/45">
          {todayLabel()} · {greeting()}{firstName && `, ${firstName}`}
        </p>
        <h1 className="mt-2 max-w-xl text-[2rem] leading-[1.1] font-extrabold tracking-tight sm:text-[2.5rem]">
          What do you want to{" "}
          <span className="relative whitespace-nowrap">
            learn today?
            {/* A hand-drawn orange underline under the last two words. */}
            <svg aria-hidden="true" viewBox="0 0 200 12" preserveAspectRatio="none" className="absolute -bottom-1.5 left-0 h-2.5 w-full text-accent">
              <path d="M2 9c40-6 100-8 196-4" fill="none" stroke="currentColor" strokeWidth="4" strokeLinecap="round" />
            </svg>
          </span>
        </h1>
      </header>

      {/* Only shown once the student has read something: a row of zeros on
          day one would feel like a scolding. */}
      {done + started > 0 && (
        <dl className="mt-7 grid grid-cols-3 gap-2 sm:max-w-md">
          <Stat label="Topics done" value={done} tone="success" />
          <Stat label="In progress" value={started} tone="accent" />
          <Stat label="Courses" value={courses.length} tone="primary" />
        </dl>
      )}

      {resume && (
        <div className="mt-6">
          <ResumeCard topic={resume.topic} progress={resume.progress} course={courses.find((c) => c.id === resume.topic.course_id)} />
        </div>
      )}

      {courses.length === 0 ? (
        <Notice
          className="mt-8"
          icon={<BookOpen size={22} />}
          title="Pick your courses to get started"
          body="Choose the courses you take this semester and their notes will appear here."
          action={<Link to="/courses?welcome=1" className="btn btn-primary mt-5">Pick courses</Link>}
        />
      ) : (
        <section aria-labelledby="courses-heading" className="mt-9">
          <div className="flex items-baseline justify-between gap-4">
            <h2 id="courses-heading" className="text-lg font-extrabold">
              Your courses <span className="ml-1 text-sm font-semibold text-primary/40 tabular-nums">{courses.length}</span>
            </h2>
            <Link to="/courses" className="text-sm font-semibold text-primary/55 hover:text-primary">Edit</Link>
          </div>
          <ul className="mt-4 grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
            {ordered.map((c, i) => (
              <li key={c.id} className="stagger-in" style={{ "--i": i } as CSSProperties}>
                <CourseCard course={c} topics={topics.filter((t) => t.course_id === c.id)} progress={progress} now={now} />
              </li>
            ))}
            <li className="stagger-in" style={{ "--i": ordered.length } as CSSProperties}>
              <Link
                to="/courses"
                className="group flex h-full min-h-40 flex-col items-center justify-center gap-2 rounded-[1.25rem] border border-dashed border-primary/20 p-6 text-center text-primary/55 transition-colors hover:border-primary/40 hover:bg-white/60 hover:text-primary"
              >
                <span className="grid h-11 w-11 place-items-center rounded-full bg-white shadow-[var(--shadow-card)] transition-transform group-hover:scale-105">
                  <Plus size={20} />
                </span>
                <span className="text-sm font-semibold">Add a course</span>
              </Link>
            </li>
          </ul>
        </section>
      )}
    </div>
  )
}

function Stat({ label, value, tone }: { label: string; value: number; tone: "success" | "accent" | "primary" }) {
  const dot = { success: "bg-success", accent: "bg-accent", primary: "bg-primary" }[tone]
  return (
    <div className="rounded-2xl bg-white px-3.5 py-3 ring-1 ring-primary/[0.07] ring-inset">
      <dt className="flex items-center gap-1.5 text-[11px] font-semibold text-primary/50">
        <span aria-hidden="true" className={`h-1.5 w-1.5 rounded-full ${dot}`} />
        {label}
      </dt>
      <dd className="mt-1 text-2xl leading-none font-extrabold tabular-nums">{value}</dd>
    </div>
  )
}

function CourseCard({ course, topics, progress, now }: { course: FeedCourse; topics: FeedTopic[]; progress: ProgressMap; now: number }) {
  const done = topics.filter((t) => isDone(progress.get(t.id))).length
  const minutes = topics.reduce((sum, t) => sum + (t.estimated_read_minutes ?? 0), 0)
  const latest = Math.max(0, ...topics.map((t) => Date.parse(t.recordings.created_at)))
  // "New" for a week after the latest lecture was added.
  const isNew = topics.length > 0 && now - latest < 7 * 24 * 60 * 60 * 1000 && done < topics.length

  return (
    <Link
      to={{ search: `?course=${course.id}` }}
      className="card card-link group flex h-full flex-col overflow-hidden"
    >
      <CourseCover courseId={course.id} code={course.code} className="h-28 px-4 pt-3.5">
        <div className="flex items-start justify-between gap-2">
          <span className="rounded-full bg-black/10 px-2.5 py-1 text-[11px] font-bold tracking-wide backdrop-blur-sm">{course.code}</span>
          {isNew && <span className="rounded-full bg-white px-2.5 py-1 text-[11px] font-bold text-primary shadow-sm">New notes</span>}
        </div>
      </CourseCover>
      <div className="flex flex-1 flex-col p-4">
        <p className="leading-snug font-bold">{course.name}</p>
        {course.lecturer && <p className="mt-0.5 truncate text-sm text-primary/50">{course.lecturer}</p>}
        <div className="mt-auto pt-4">
          {topics.length === 0 ? (
            <p className="text-xs font-medium text-primary/45">No notes yet</p>
          ) : (
            <>
              <p className="flex items-center justify-between text-xs font-semibold text-primary/50">
                <span>
                  {topics.length} topic{topics.length === 1 ? "" : "s"}
                  {minutes > 0 && ` · ${formatMinutes(minutes)}`}
                </span>
                <span className="tabular-nums">{done > 0 ? `${done}/${topics.length} done` : "Not started"}</span>
              </p>
              <span className="mt-2 block h-1.5 overflow-hidden rounded-full bg-primary/[0.07]">
                <span className="block h-full rounded-full bg-success transition-[width] duration-700" style={{ width: `${(done / topics.length) * 100}%` }} />
              </span>
            </>
          )}
        </div>
      </div>
    </Link>
  )
}

// ───────────────────────── One course ─────────────────────────

function CourseView({ course, topics, progress }: { course: FeedCourse; topics: FeedTopic[]; progress: ProgressMap }) {
  const done = topics.filter((t) => isDone(progress.get(t.id))).length
  const minutes = topics.reduce((sum, t) => sum + (t.estimated_read_minutes ?? 0), 0)
  const next = nextTopic(topics, progress)

  // Topics grouped by lecture, newest lecture first (the feed is already in that order).
  const lectures: { id: string; date: string; lecturer: string | null; topics: FeedTopic[] }[] = []
  for (const t of topics) {
    const last = lectures.at(-1)
    if (last?.id === t.recordings.id) last.topics.push(t)
    else lectures.push({ id: t.recordings.id, date: t.recordings.created_at, lecturer: t.recordings.lecturer_name, topics: [t] })
  }

  return (
    <div className="page-in">
      <Link
        to="/student"
        className="group -ml-2 inline-flex items-center gap-1 rounded-full px-2 py-1 text-sm font-medium text-primary/55 transition-colors hover:bg-primary/5 hover:text-primary"
      >
        <ArrowLeft size={16} className="transition-transform group-hover:-translate-x-0.5" /> All courses
      </Link>

      <CourseCover courseId={course.id} code={course.code} size="hero" className="mt-3 rounded-[1.75rem] p-6 shadow-[var(--shadow-lift)] sm:p-8">
        <p className="eyebrow opacity-70">{course.code}</p>
        <h1 className="mt-1 max-w-lg text-[1.75rem] leading-tight font-extrabold sm:text-3xl">{course.name}</h1>
        {course.lecturer && <p className="mt-1 text-sm opacity-70">{course.lecturer}</p>}

        {topics.length > 0 && (
          <>
            <div className="mt-6 flex flex-wrap items-center gap-x-4 gap-y-1 text-sm font-semibold opacity-80">
              <span>{topics.length} topic{topics.length === 1 ? "" : "s"}</span>
              {minutes > 0 && <span>{formatMinutes(minutes)} of reading</span>}
              <span>{done} done</span>
            </div>
            <span className="mt-2.5 block h-1.5 max-w-sm overflow-hidden rounded-full bg-current/15">
              <span className="block h-full rounded-full bg-current transition-[width] duration-700" style={{ width: `${Math.max((done / topics.length) * 100, 0)}%` }} />
            </span>
            {next && (
              <Link
                to={topicLink(next.topic, next.progress)}
                className="group mt-6 inline-flex max-w-full items-center gap-3 rounded-full bg-white py-1.5 pr-1.5 pl-5 text-primary shadow-[var(--shadow-card)] transition-transform hover:-translate-y-px active:translate-y-0"
              >
                <span className="min-w-0 truncate text-sm font-bold">
                  {next.label}: <span className="font-semibold text-primary/65">{next.topic.title}</span>
                </span>
                <span className="grid h-9 w-9 shrink-0 place-items-center rounded-full bg-accent transition-transform group-hover:translate-x-0.5">
                  <ArrowRight size={17} />
                </span>
              </Link>
            )}
          </>
        )}
      </CourseCover>

      <section aria-labelledby="topics-heading" className="mt-9">
        <h2 id="topics-heading" className="text-lg font-extrabold">Topics</h2>
        {topics.length === 0 ? (
          <Notice
            className="mt-4"
            icon={<BookOpen size={22} />}
            title={`No notes for ${course.code} yet`}
            body="When a classmate uploads the first lecture, its topics will show up here. Meanwhile, you can add your own materials below."
          />
        ) : (
          lectures.map((lecture) => (
            <div key={lecture.id} className="mt-4">
              <p className="mb-2 px-1 text-xs font-semibold text-primary/45">
                Lecture of {formatDate(lecture.date)}
                {lecture.lecturer && ` · ${lecture.lecturer}`}
              </p>
              {/* One card with rows (like a phone's settings list) is calmer
                  to scan than a stack of separate boxes. */}
              <ol className="card divide-y divide-primary/[0.06] overflow-hidden">
                {lecture.topics.map((topic) => (
                  <TopicRow key={topic.id} topic={topic} progress={progress.get(topic.id) ?? null} />
                ))}
              </ol>
            </div>
          ))
        )}
      </section>

      <Materials courseId={course.id} courseCode={course.code} />
    </div>
  )
}

// One topic in the list. The ring says everything about progress (a tick
// when done), so the text underneath only says how long it takes to read.
function TopicRow({ topic, progress }: { topic: FeedTopic; progress: TopicProgress | null }) {
  const fraction = progress ? fractionDone(progress) : 0
  const done = isDone(progress)
  const started = isStarted(progress)

  return (
    <li>
      <Link
        to={topicLink(topic, progress)}
        aria-label={`${topic.title}${done ? ", done" : started ? `, ${Math.round(fraction * 100)}% read` : ""}`}
        className="group flex items-center gap-4 px-4 py-4 transition-colors hover:bg-cream/70 active:bg-sand/60 sm:px-5"
      >
        <ProgressRing fraction={fraction} done={done} label={topic.section_order} />
        <span className="min-w-0 flex-1">
          <span className={`block leading-snug font-semibold ${done ? "text-primary/70" : ""}`}>{topic.title}</span>
          <span className="mt-1 block text-xs text-primary/50">
            {started ? (
              <span className="font-semibold text-amber-700">{Math.round(fraction * 100)}% read</span>
            ) : (
              topic.estimated_read_minutes && `${topic.estimated_read_minutes} min read`
            )}
          </span>
        </span>
        <ChevronRight size={18} className="shrink-0 text-primary/25 transition-transform group-hover:translate-x-0.5 group-hover:text-primary/50" aria-hidden="true" />
      </Link>
    </li>
  )
}

// ---- Helpers ----

function isDone(p: TopicProgress | null | undefined) {
  return !!p && fractionDone(p) >= 1
}
// Only opening a topic (still on step 1) doesn't count as started.
function isStarted(p: TopicProgress | null | undefined): p is TopicProgress {
  return !!p && p.furthest > 0 && !isDone(p)
}
// Half-read topics open where the student left off.
function topicLink(topic: FeedTopic, p: TopicProgress | null) {
  return isStarted(p) && p.last > 0 ? `/topics/${topic.id}?step=${p.last + 1}` : `/topics/${topic.id}`
}

// The half-read topic opened most recently, for the "Pick up" card.
function latestUnfinished(topics: FeedTopic[], progress: ProgressMap) {
  let best: { topic: FeedTopic; progress: TopicProgress } | null = null
  for (const topic of topics) {
    const p = progress.get(topic.id)
    if (!isStarted(p)) continue
    if (!best || (p.at ?? 0) > (best.progress.at ?? 0)) best = { topic, progress: p }
  }
  return best
}

// What the course page's main button opens: a half-read topic, else the
// first unread one in teaching order, else nothing (all done).
function nextTopic(topics: FeedTopic[], progress: ProgressMap) {
  const inOrder = [...topics].sort(
    (a, b) => Date.parse(a.recordings.created_at) - Date.parse(b.recordings.created_at) || a.section_order - b.section_order,
  )
  const half = latestUnfinished(inOrder, progress)
  if (half) return { topic: half.topic, progress: half.progress as TopicProgress | null, label: "Continue" }
  const unread = inOrder.find((t) => !isDone(progress.get(t.id)))
  if (!unread) return null
  const anyDone = inOrder.some((t) => isDone(progress.get(t.id)))
  return { topic: unread, progress: progress.get(unread.id) ?? null, label: anyDone ? "Up next" : "Start" }
}

function formatMinutes(minutes: number) {
  if (minutes < 60) return `${minutes} min`
  const h = Math.floor(minutes / 60)
  const m = minutes % 60
  return m ? `${h} h ${m} min` : `${h} h`
}

function greeting() {
  const hour = new Date().getHours()
  if (hour < 5) return "Still up"
  if (hour < 12) return "Good morning"
  if (hour < 17) return "Good afternoon"
  return "Good evening"
}

function todayLabel() {
  return new Date().toLocaleDateString("en-GB", { weekday: "long", day: "numeric", month: "long" })
}

// ---- Pieces ----

function ResumeCard({ topic, progress, course }: { topic: FeedTopic; progress: TopicProgress; course?: FeedCourse }) {
  const percent = Math.round(fractionDone(progress) * 100)
  return (
    <Link
      to={topicLink(topic, progress)}
      className="card-link group relative block overflow-hidden rounded-[1.25rem] bg-primary p-5 text-white shadow-[var(--shadow-lift)]"
    >
      {/* A soft orange glow in the corner, purely decorative. */}
      <span aria-hidden="true" className="pointer-events-none absolute -top-16 -right-10 h-40 w-40 rounded-full bg-accent/25 blur-3xl" />
      <p className="eyebrow relative text-accent">Pick up where you left off</p>
      <p className="relative mt-2 text-lg leading-snug font-bold">{topic.title}</p>
      <p className="relative mt-1 text-sm text-white/60">
        {[course?.name, `Topic ${topic.section_order}`].filter(Boolean).join(" · ")}
      </p>
      <div className="relative mt-4 flex items-center gap-3">
        <span className="h-1.5 flex-1 overflow-hidden rounded-full bg-white/15">
          <span className="block h-full rounded-full bg-accent" style={{ width: `${Math.max(percent, 4)}%` }} />
        </span>
        <span className="text-xs font-semibold text-white/70 tabular-nums">{percent}%</span>
        <span className="grid h-9 w-9 place-items-center rounded-full bg-accent text-primary transition-transform group-hover:translate-x-0.5">
          <ArrowRight size={18} />
        </span>
      </div>
    </Link>
  )
}

// The topic number inside a ring that fills as the topic is read; a green
// tick once it's done. The circle's circumference is 2 × π × 16 ≈ 100.5, so
// drawing "fraction × 100.5" of the dashed outline fills that share of the ring.
function ProgressRing({ fraction, done, label }: { fraction: number; done: boolean; label: number }) {
  const length = 100.5
  if (done) {
    return (
      <span className="grid h-10 w-10 shrink-0 place-items-center rounded-full bg-success text-white shadow-[0_2px_8px_-2px_rgb(21_128_61/0.5)]" aria-hidden="true">
        <Check size={18} strokeWidth={3} />
      </span>
    )
  }
  return (
    <span className="relative grid h-10 w-10 shrink-0 place-items-center" aria-hidden="true">
      <svg viewBox="0 0 36 36" className="absolute inset-0 -rotate-90">
        <circle cx="18" cy="18" r="16" fill="none" strokeWidth="2.5" className="stroke-primary/10" />
        {/* Only drawn once started: a round line end shows as a dot even at length 0. */}
        {fraction > 0 && (
          <circle
            cx="18"
            cy="18"
            r="16"
            fill="none"
            strokeWidth="2.5"
            strokeLinecap="round"
            strokeDasharray={`${fraction * length} ${length}`}
            className="stroke-accent transition-[stroke-dasharray] duration-700"
          />
        )}
      </svg>
      <span className="text-sm font-bold tabular-nums">{label}</span>
    </span>
  )
}

function Notice({ icon, title, body, action, className = "" }: { icon: ReactNode; title: string; body: string; action?: ReactNode; className?: string }) {
  return (
    <div className={`card px-6 py-12 text-center ${className}`}>
      <span className="mx-auto grid h-12 w-12 place-items-center rounded-2xl bg-accent-soft text-amber-700">{icon}</span>
      <h2 className="mt-4 text-lg font-bold">{title}</h2>
      <p className="mx-auto mt-1 max-w-sm text-sm leading-relaxed text-primary/60">{body}</p>
      {action}
    </div>
  )
}

// The page's shape in grey while it loads, so nothing jumps when it arrives.
function PickerSkeleton() {
  return (
    <div className="pt-2" aria-busy="true" aria-label="Loading your courses">
      <div className="skeleton h-3 w-48" />
      <div className="skeleton mt-3 h-9 w-72 max-w-full" />
      <div className="skeleton mt-2 h-9 w-48" />
      <div className="mt-10 grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
        {[0, 1, 2].map((i) => (
          <div key={i} className="card overflow-hidden">
            <div className="skeleton h-28 rounded-none" />
            <div className="p-4">
              <div className="skeleton h-4 w-3/4" />
              <div className="skeleton mt-2 h-3 w-1/2" />
              <div className="skeleton mt-6 h-1.5 w-full" />
            </div>
          </div>
        ))}
      </div>
    </div>
  )
}

function CourseSkeleton() {
  return (
    <div aria-busy="true" aria-label="Loading the course">
      <div className="skeleton h-5 w-28" />
      <div className="skeleton mt-3 h-52 rounded-[1.75rem]" />
      <div className="card mt-9 divide-y divide-primary/[0.06]">
        {[0, 1, 2, 3].map((i) => (
          <div key={i} className="flex items-center gap-4 px-4 py-4">
            <div className="skeleton h-10 w-10 rounded-full" />
            <div className="flex-1">
              <div className="skeleton h-4 w-3/4" />
              <div className="skeleton mt-2 h-3 w-1/4" />
            </div>
          </div>
        ))}
      </div>
    </div>
  )
}

export default Student
