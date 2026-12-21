import { useEffect, useState, type ReactNode } from "react"
import { Link, useSearchParams } from "react-router-dom"
import { ChevronRight, Sparkles } from "lucide-react"
import { useSignedInUser } from "../context/useAuth"
import { formatDate } from "../lib/notes"
import { loadFeed, type Feed, type FeedCourse, type FeedTopic } from "../lib/topics"
import Loader from "../components/Loader"

// The course feed: pick a course, see its topics, open one.
// Every student (and contributor) lands here.
//
// One course is shown at a time. The choice is kept in the URL
// (?course=<id>), so coming back from a topic returns you to the same course.
//
// Where the data comes from is handled in lib/topics.ts.
function Student() {
  const { user, profile } = useSignedInUser()
  const [feed, setFeed] = useState<Feed | null>(null)
  const [searchParams, setSearchParams] = useSearchParams()
  const [error, setError] = useState(false)

  useEffect(() => {
    loadFeed(user.id)
      .then(setFeed)
      .catch((err) => {
        console.log("Could not load feed:", err)
        setError(true)
      })
  }, [user.id])

  function selectCourse(courseId: string) {
    setSearchParams({ course: courseId }, { replace: true })
  }

  if (error) {
    return (
      <p className="rounded-2xl bg-red-50 p-4 text-sm text-red-700">
        Couldn't load your feed. Check your connection and refresh the page.
      </p>
    )
  }
  if (!feed) return <Loader label="Loading your feed…" />

  // The selected course: the one in the URL, otherwise the course with the
  // newest topic, otherwise the first course alphabetically.
  const { courses } = feed
  const findCourse = (id: string | null | undefined) => courses.find((c) => c.id === id)
  const selectedCourse =
    findCourse(searchParams.get("course")) ?? findCourse(feed.topics[0]?.course_id) ?? courses[0] ?? null
  const topics = feed.topics.filter((t) => t.course_id === selectedCourse?.id)

  const firstName = profile?.full_name?.split(" ")[0] || "there"

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-extrabold sm:text-3xl">Hey {firstName} 👋</h1>
        <p className="mt-1 text-sm text-primary/70">Pick a course, then a topic to study.</p>
      </div>

      {courses.length > 0 && (
        <section className="border-b border-primary/10 pb-5">
          <h2 className="mb-3 text-xs font-bold uppercase tracking-wider text-primary/50">Courses</h2>
          <div className="flex flex-wrap gap-2">
            {courses.map((c) => (
              <CourseButton
                key={c.id}
                course={c}
                active={selectedCourse?.id === c.id}
                onClick={() => selectCourse(c.id)}
              />
            ))}
          </div>
        </section>
      )}

      {selectedCourse && (
        <div>
          <p className="text-xs font-bold uppercase tracking-wider text-accent">{selectedCourse.code}</p>
          <h2 className="text-xl font-bold">{selectedCourse.name}</h2>
          <p className="mt-1 text-sm text-primary/60">
            {[selectedCourse.lecturer, `${topics.length} ${topics.length === 1 ? "topic" : "topics"}`]
              .filter(Boolean)
              .join(" · ")}
          </p>
        </div>
      )}

      {courses.length === 0 ? (
        <EmptyState
          title="You haven't picked any courses yet"
          body="Choose your courses and their notes will appear here."
          action={<Link to="/courses?welcome=1" className="mt-4 inline-block rounded-full bg-primary px-5 py-2 text-sm font-semibold text-white">Pick courses</Link>}
        />
      ) : topics.length === 0 ? (
        <EmptyState
          title={`No topics for ${selectedCourse?.code ?? "this course"} yet`}
          body="A contributor in your course will upload the first lecture soon. Its topics will appear here as soon as they're published."
        />
      ) : (
        <ol className="grid gap-3">
          {topics.map((topic) => <TopicCard key={topic.id} topic={topic} />)}
        </ol>
      )}
    </div>
  )
}

// One topic in the list. The lecture's date and lecturer are small print:
// students look for a topic, not for a date.
function TopicCard({ topic }: { topic: FeedTopic }) {
  const details = [
    formatDate(topic.recordings.created_at),
    topic.recordings.lecturer_name,
    topic.estimated_read_minutes && `${topic.estimated_read_minutes} min read`,
  ]
  return (
    <li>
      <Link
        to={`/topics/${topic.id}`}
        className="group flex items-center gap-4 rounded-3xl border border-primary/10 bg-white p-4 shadow-sm transition-shadow hover:shadow-md sm:p-5"
      >
        <span className="grid h-10 w-10 shrink-0 place-items-center rounded-full bg-accent-soft font-bold" aria-hidden="true">
          {topic.section_order}
        </span>
        <span className="min-w-0 flex-1">
          <span className="block font-semibold group-hover:underline">{topic.title}</span>
          <span className="mt-1 block text-xs text-primary/60">{details.filter(Boolean).join(" · ")}</span>
        </span>
        <ChevronRight size={20} className="shrink-0 text-primary/30" aria-hidden="true" />
      </Link>
    </li>
  )
}

// One course button. Navy by default; the selected course turns orange.
function CourseButton({ course, active, onClick }: { course: FeedCourse; active: boolean; onClick: () => void }) {
  return (
    <button
      type="button"
      onClick={onClick}
      title={course.code}
      aria-pressed={active}
      className={`rounded-lg px-3 py-1.5 text-sm font-semibold transition-colors ${
        active
          ? "bg-accent text-primary ring-2 ring-primary"
          : "bg-primary text-white hover:bg-primary-hover"
      }`}
    >
      {course.name}
    </button>
  )
}

function EmptyState({ title, body, action }: { title: string; body: string; action?: ReactNode }) {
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
