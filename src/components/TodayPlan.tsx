import { useState, type CSSProperties } from "react"
import { Link } from "react-router-dom"
import { Check, ChevronRight } from "lucide-react"
import { formatMinutes } from "../lib/notes"
import { isTaskDone, taskMinutes, todaysPlan, type PlanKind } from "../lib/plan"
import { fractionDone, type TopicProgress } from "../lib/progress"
import type { FeedCourse, FeedTopic } from "../lib/topics"

// "Today's plan" on the home page: the day's date on the left, up to three
// small tasks on the right that tick off as they're done. Which tasks, and
// why, is decided in lib/plan.ts.

const KIND: Record<PlanKind, { label: string; tone: string }> = {
  finish: { label: "Finish", tone: "text-amber-700" },
  read: { label: "New lecture", tone: "text-primary/50" },
  review: { label: "Test yourself again", tone: "text-primary/50" },
}

type Props = { courses: FeedCourse[]; topics: FeedTopic[]; progress: Map<string, TopicProgress | null> }

function TodayPlan({ courses, topics, progress }: Props) {
  // Worked out (or loaded) once when the page opens.
  const [plan] = useState(() => todaysPlan(topics, progress))
  const byId = new Map(topics.map((t) => [t.id, t]))
  const tasks = plan.items.flatMap((item) => {
    const topic = byId.get(item.topicId)
    if (!topic) return []
    const p = progress.get(topic.id)
    return [{ item, topic, p, done: isTaskDone(item, p, plan.made), minutes: taskMinutes(item, topic, p) }]
  })
  if (tasks.length === 0) return null

  const doneCount = tasks.filter((t) => t.done).length
  const minutesLeft = tasks.filter((t) => !t.done).reduce((sum, t) => sum + t.minutes, 0)
  const today = new Date()

  return (
    <section aria-labelledby="plan-heading" className="paper mt-7 overflow-hidden sm:grid sm:grid-cols-[14rem_minmax(0,1fr)]">
      <div className="relative border-b border-primary/[0.06] px-6 py-5 sm:border-r sm:border-b-0 sm:py-6">
        <h2 id="plan-heading" className="text-[0.6875rem] font-semibold tracking-[0.12em] text-amber-700 uppercase">Today's plan</h2>
        <p className="mt-3 flex items-end gap-3">
          <span className="text-[3.5rem] leading-[0.85] font-extralight tracking-[-0.05em] tabular-nums">{today.getDate()}</span>
          <span className="pb-0.5 text-sm leading-tight text-primary/55">
            {today.toLocaleDateString("en-GB", { weekday: "long" })}
            <br />
            {today.toLocaleDateString("en-GB", { month: "long" })}
          </span>
        </p>
        <p className="mt-5 text-sm text-primary/60">
          {doneCount === tasks.length ? "All done for today." : `About ${formatMinutes(minutesLeft)} left`}
        </p>
        {/* One segment per task, filled as each is done. */}
        <div className="mt-2.5 flex gap-1" aria-hidden="true">
          {tasks.map((t) => (
            <span key={t.item.topicId} className={`h-1.5 flex-1 rounded-full transition-colors duration-500 ${t.done ? "bg-primary" : "bg-primary/10"}`} />
          ))}
        </div>
        <p className="mt-2 text-xs text-primary/45 tabular-nums">
          {doneCount} of {tasks.length} done
        </p>
      </div>

      <ol className="divide-y divide-primary/[0.06]">
        {tasks.map(({ item, topic, p, done, minutes }, i) => {
          const course = courses.find((c) => c.id === topic.course_id)
          const detail = [
            course?.code,
            item.kind === "finish" && p ? `${Math.round(fractionDone(p) * 100)}% read` : null,
            done ? "Done" : formatMinutes(minutes),
          ].filter(Boolean)
          return (
            <li key={item.topicId} className="stagger-in" style={{ "--i": i } as CSSProperties}>
              <Link to={taskLink(item.kind, topic, p)} className="group flex items-center gap-4 px-5 py-4 transition-colors hover:bg-primary/[0.025] sm:px-6">
                <span
                  aria-hidden="true"
                  className={`grid h-6 w-6 shrink-0 place-items-center rounded-full border-[1.5px] transition-colors ${done ? "border-primary bg-primary text-white" : "border-primary/20 text-transparent"}`}
                >
                  <Check size={14} strokeWidth={3} />
                </span>
                <span className="min-w-0 flex-1">
                  <span className={`block text-[0.6875rem] font-semibold tracking-[0.1em] uppercase ${done ? "text-primary/35" : KIND[item.kind].tone}`}>
                    {KIND[item.kind].label}
                  </span>
                  <span className={`mt-0.5 block leading-snug font-semibold ${done ? "text-primary/45 line-through decoration-primary/25" : ""}`}>
                    {topic.title}
                  </span>
                  <span className="mt-0.5 block text-xs text-primary/50">{detail.join(" · ")}</span>
                </span>
                <span className="sr-only">{done ? "(done)" : ""}</span>
                <ChevronRight size={18} className="shrink-0 text-primary/25 transition-transform group-hover:translate-x-0.5 group-hover:text-primary/50" aria-hidden="true" />
              </Link>
            </li>
          )
        })}
      </ol>
    </section>
  )
}

// Finish: where they left off. Review: straight to the "Test yourself" step
// (the last one; steps in the address count from 1). Read: the start.
function taskLink(kind: PlanKind, topic: FeedTopic, p: TopicProgress | null | undefined) {
  if (kind === "review" && p) return `/topics/${topic.id}?step=${p.total}`
  if (kind === "finish" && p && p.last > 0) return `/topics/${topic.id}?step=${p.last + 1}`
  return `/topics/${topic.id}`
}

export default TodayPlan
