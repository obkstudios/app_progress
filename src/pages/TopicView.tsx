import { useEffect, useState } from "react"
import { Link, useParams } from "react-router-dom"
import { ArrowLeft, ArrowRight, ClipboardList, Clock, Lightbulb, MessageCircle } from "lucide-react"
import { ACTION_TYPES, formatDate, whatsappShareUrl } from "../lib/notes"
import { loadTopic, type TopicDetail, type TopicPage } from "../lib/topics"
import Loader from "../components/Loader"
import Markdown from "../components/Markdown"
import QuizCard from "../components/QuizCard"

// One topic: key takeaways, the notes, action items, then quizzes.
//
// key={topicId} makes React start fresh when you move to another topic, so
// quiz answers and ticked items never carry over.
function TopicView() {
  const { topicId = "" } = useParams()
  return <TopicContent key={topicId} topicId={topicId} />
}

function TopicContent({ topicId }: { topicId: string }) {
  const [page, setPage] = useState<TopicPage | null>(null)
  const [state, setState] = useState<"loading" | "ready" | "error">("loading")

  useEffect(() => {
    window.scrollTo(0, 0)
    let active = true // false once the user has left, so a late answer is ignored
    loadTopic(topicId)
      .then((result) => {
        if (!active) return
        setPage(result)
        setState("ready")
      })
      .catch((err) => {
        console.log("Could not load topic:", err)
        if (active) setState("error")
      })
    return () => {
      active = false
    }
  }, [topicId])

  if (state === "loading") return <Loader label="Loading topic…" />

  if (!page) {
    return (
      <div className="py-16 text-center">
        <p className="text-primary/70">
          {state === "error"
            ? "Couldn't load this topic. Check your connection and refresh the page."
            : "We couldn't find this topic, or it's not in one of your courses."}
        </p>
        <Link to="/student" className="mt-4 inline-block font-semibold underline">Back to feed</Link>
      </div>
    )
  }

  const { topic, siblings, quizzes } = page
  const position = siblings.findIndex((s) => s.id === topic.id)
  const previous = siblings[position - 1]
  const next = siblings[position + 1]

  function openWhatsApp() {
    const url = whatsappShareUrl({ courseCode: topic.courses.code, title: topic.title, url: window.location.href })
    window.open(url, "_blank", "noopener")
  }

  return (
    <article className="mx-auto max-w-3xl space-y-6 pb-16">
      <Link to={`/student?course=${topic.course_id}`} className="inline-flex items-center gap-1 text-sm text-primary/60 hover:text-primary">
        <ArrowLeft size={16} /> {topic.courses.name}
      </Link>

      {topic.status === "draft" && (
        <p className="rounded-2xl bg-accent-soft p-3 text-sm font-medium">
          Draft preview: only you can see this until it's published.
        </p>
      )}

      <header>
        <p className="text-xs font-bold uppercase tracking-wider text-accent">
          {topic.courses.code} · Topic {topic.section_order}
        </p>
        <h1 className="mt-1 text-2xl font-extrabold sm:text-3xl">{topic.title}</h1>
        <div className="mt-2 flex flex-wrap gap-x-4 gap-y-1 text-sm text-primary/60">
          <span>{formatDate(topic.recordings.created_at)}</span>
          {topic.recordings.lecturer_name && <span>{topic.recordings.lecturer_name}</span>}
          {topic.estimated_read_minutes && (
            <span className="inline-flex items-center gap-1"><Clock size={14} /> {topic.estimated_read_minutes} min read</span>
          )}
          {topic.recordings.textbook_reference && <span>📖 {topic.recordings.textbook_reference}</span>}
        </div>
      </header>

      {topic.key_takeaways.length > 0 && (
        <section className="rounded-3xl bg-primary p-5 text-white sm:p-6">
          <h2 className="flex items-center gap-2 text-lg font-bold">
            <Lightbulb size={20} className="text-accent" /> Key takeaways
          </h2>
          <ul className="mt-3 list-disc space-y-2 pl-5 text-sm leading-relaxed marker:text-accent">
            {topic.key_takeaways.map((takeaway, i) => (
              <li key={i}><Markdown inline>{takeaway}</Markdown></li>
            ))}
          </ul>
        </section>
      )}

      <section className="rounded-3xl border border-primary/10 bg-white p-5 shadow-sm sm:p-8">
        <Markdown>{topic.content_markdown}</Markdown>
      </section>

      {topic.action_items.length > 0 && <ActionItems items={topic.action_items} />}

      {quizzes.map((quiz) => <QuizCard key={quiz.id} quiz={quiz} />)}

      {/* Move through the lecture without going back to the list */}
      {(previous || next) && (
        <nav aria-label="Topics in this lecture" className="grid gap-3 sm:grid-cols-2">
          {previous && (
            <Link to={`/topics/${previous.id}`} className="rounded-3xl border border-primary/15 bg-white p-4 hover:border-primary/40">
              <span className="flex items-center gap-1 text-xs text-primary/60"><ArrowLeft size={14} /> Previous topic</span>
              <span className="mt-1 block font-semibold">{previous.title}</span>
            </Link>
          )}
          {next && (
            <Link to={`/topics/${next.id}`} className="rounded-3xl border border-primary/15 bg-white p-4 text-right hover:border-primary/40 sm:col-start-2">
              <span className="flex items-center justify-end gap-1 text-xs text-primary/60">Next topic <ArrowRight size={14} /></span>
              <span className="mt-1 block font-semibold">{next.title}</span>
            </Link>
          )}
        </nav>
      )}

      <button
        onClick={openWhatsApp}
        className="inline-flex w-full items-center justify-center gap-2 rounded-full bg-green-700 px-5 py-3 text-sm font-semibold text-white hover:bg-green-800 sm:w-auto"
      >
        <MessageCircle size={16} /> Share on WhatsApp
      </button>
    </article>
  )
}

// Ticks live only on this page for now; they aren't saved.
function ActionItems({ items }: { items: TopicDetail["action_items"] }) {
  const [done, setDone] = useState<Record<string, boolean>>({})

  return (
    <section className="rounded-3xl border-2 border-accent bg-accent-soft/60 p-5">
      <h2 className="flex items-center gap-2 text-lg font-bold">
        <ClipboardList size={20} className="text-accent" /> Action items
      </h2>
      <ul className="mt-3 space-y-2">
        {items.map((item) => (
          <li key={item.id}>
            <label className="flex cursor-pointer items-start gap-3 rounded-2xl bg-white p-3 text-sm">
              <input
                type="checkbox"
                checked={!!done[item.id]}
                onChange={(e) => setDone({ ...done, [item.id]: e.target.checked })}
                className="mt-0.5 h-4 w-4 shrink-0 accent-primary"
              />
              <span className={done[item.id] ? "text-primary/40 line-through" : ""}>
                <span className="mr-2 inline-block rounded-full bg-primary/5 px-2 py-0.5 text-xs font-semibold">
                  {ACTION_TYPES[item.type]}
                </span>
                <Markdown inline>{item.text}</Markdown>
              </span>
            </label>
          </li>
        ))}
      </ul>
    </section>
  )
}

export default TopicView
