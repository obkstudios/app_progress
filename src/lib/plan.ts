// "Today's plan" on the student's home page: up to three small tasks, picked
// once a day from what the student has read so far.
//
//   finish  the half-read topic opened most recently
//   read    the next unread topic of a course (the course with the newest lecture first)
//   review  "Test yourself" again on a topic finished on an earlier day, the one
//           left alone longest (coming back to it after a gap helps memory)
//
// The plan is saved for the day, so the list doesn't reshuffle every time the
// student comes back: tasks tick off instead. Like reading progress
// (progress.ts), it lives in this browser's localStorage only.
import { fractionDone, isDone, isStarted, type TopicProgress } from "./progress"
import type { FeedTopic } from "./topics"

export type PlanKind = "finish" | "read" | "review"
export type PlanItem = { topicId: string; kind: PlanKind }
export type Plan = { day: string; made: number; items: PlanItem[] }
type ProgressMap = Map<string, TopicProgress | null>

const KEY = "lectify:plan"
const MAX_TASKS = 3
// A rough length for a "Test yourself" quiz, for the plan's time estimate.
export const REVIEW_MINUTES = 5

// The local date (not UTC), so the plan changes at the student's midnight.
function dayKey(time: number) {
  const d = new Date(time)
  return `${d.getFullYear()}-${d.getMonth() + 1}-${d.getDate()}`
}

export function pickTasks(topics: FeedTopic[], progress: ProgressMap, now: number): PlanItem[] {
  const at = (t: FeedTopic) => progress.get(t.id)?.at ?? 0
  const posted = (t: FeedTopic) => Date.parse(t.recordings.created_at)

  const half = topics.filter((t) => isStarted(progress.get(t.id))).sort((a, b) => at(b) - at(a))[0]

  // Each course's first topic in teaching order that hasn't been started.
  const nextUnread = new Map<string, FeedTopic>()
  for (const t of [...topics].sort((a, b) => posted(a) - posted(b) || a.section_order - b.section_order)) {
    const p = progress.get(t.id)
    if (!isDone(p) && !isStarted(p) && !nextUnread.has(t.course_id)) nextUnread.set(t.course_id, t)
  }
  const newest = (courseId: string) => Math.max(0, ...topics.filter((t) => t.course_id === courseId).map(posted))
  const sameCourse = (t: FeedTopic) => (half && t.course_id === half.course_id ? 1 : 0)
  const reads = [...nextUnread.values()].sort((a, b) => sameCourse(a) - sameCourse(b) || newest(b.course_id) - newest(a.course_id))

  // Finished before today, so a topic finished this morning isn't "reviewed" tonight.
  const startOfToday = new Date(now).setHours(0, 0, 0, 0)
  const review = topics.filter((t) => isDone(progress.get(t.id)) && at(t) < startOfToday).sort((a, b) => at(a) - at(b))[0]

  const items: PlanItem[] = []
  if (half) items.push({ topicId: half.id, kind: "finish" })
  if (reads[0]) items.push({ topicId: reads[0].id, kind: "read" })
  if (review) items.push({ topicId: review.id, kind: "review" })
  // Fewer than three so far (nothing to finish or review): more new reading.
  for (const t of reads.slice(1)) {
    if (items.length >= MAX_TASKS) break
    items.push({ topicId: t.id, kind: "read" })
  }
  return items.slice(0, MAX_TASKS)
}

function readSaved(): Plan | null {
  try {
    const parsed: unknown = JSON.parse(localStorage.getItem(KEY) ?? "null")
    if (!parsed || typeof parsed !== "object") return null
    const plan = parsed as Plan
    return typeof plan.day === "string" && typeof plan.made === "number" && Array.isArray(plan.items) ? plan : null
  } catch {
    return null
  }
}

// Today's saved plan, or a new one. A saved plan is thrown away if it is from
// another day or points at a topic that no longer exists.
export function todaysPlan(topics: FeedTopic[], progress: ProgressMap, now = Date.now()): Plan {
  const day = dayKey(now)
  const ids = new Set(topics.map((t) => t.id))
  const saved = readSaved()
  if (saved && saved.day === day && saved.items.length > 0 && saved.items.every((i) => ids.has(i.topicId))) return saved

  const plan: Plan = { day, made: now, items: pickTasks(topics, progress, now) }
  if (plan.items.length > 0) {
    try {
      localStorage.setItem(KEY, JSON.stringify(plan))
    } catch {
      // Can't save: the plan is simply worked out again on the next visit.
    }
  }
  return plan
}

// A reading task is done once the topic is finished; a review once the topic
// has been opened again since the plan was made.
export function isTaskDone(item: PlanItem, p: TopicProgress | null | undefined, made: number) {
  if (item.kind === "review") return (p?.at ?? 0) >= made
  return isDone(p)
}

// Minutes the task still needs.
export function taskMinutes(item: PlanItem, topic: FeedTopic, p: TopicProgress | null | undefined) {
  if (item.kind === "review") return REVIEW_MINUTES
  const total = topic.estimated_read_minutes ?? 10
  return item.kind === "finish" && p ? Math.max(1, Math.ceil(total * (1 - fractionDone(p)))) : total
}
