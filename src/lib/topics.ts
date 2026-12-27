import { supabase } from "./supabase"
import type { ActionItem, Course, Quiz, QuizQuestion, Recording, Topic } from "../types/database"

// All reading of topics and quizzes happens here. The pages call loadFeed()
// and loadTopic() and don't know (or care) whether the data is mock or real.

// --- Mock mode ----------------------------------------------------------------
// To see the student pages with sample data, add this line to `.env.local`
// and restart `npm run dev`:
//
//     VITE_USE_MOCK_TOPICS=true
//
// Like test contributor mode, it never works in a production build.
export const USE_MOCK_TOPICS = import.meta.env.DEV && import.meta.env.VITE_USE_MOCK_TOPICS === "true"

// ---- What the pages receive ----
export type FeedCourse = Pick<Course, "id" | "code" | "name" | "lecturer">
export type FeedTopic = Pick<Topic, "id" | "course_id" | "title" | "section_order" | "estimated_read_minutes"> & {
  recordings: Pick<Recording, "id" | "lecturer_name" | "created_at">
}
export type Feed = { courses: FeedCourse[]; topics: FeedTopic[] }

export type QuizWithQuestions = Pick<Quiz, "id" | "kind" | "after_section" | "after_part" | "after_heading" | "quiz_order"> & {
  quiz_questions: QuizQuestion[]
}
export type TopicDetail = Pick<
  Topic,
  | "id"
  | "course_id"
  | "recording_id"
  | "title"
  | "section_order"
  | "content_markdown"
  | "key_takeaways"
  | "estimated_read_minutes"
  | "status"
> & {
  courses: Pick<Course, "code" | "name">
  recordings: Pick<Recording, "lecturer_name" | "textbook_reference" | "created_at">
  action_items: Pick<ActionItem, "id" | "type" | "text" | "item_order">[]
}
export type TopicPage = {
  topic: TopicDetail
  siblings: Pick<Topic, "id" | "title" | "section_order">[] // every topic of the same lecture, in order
  quizzes: QuizWithQuestions[] // the quizzes to show on this page, in order
}

// The course feed: the user's courses, and the published topics in them.
// Newest lecture first; inside a lecture, in the order it was taught.
export async function loadFeed(userId: string): Promise<Feed> {
  if (USE_MOCK_TOPICS) return (await import("../mocks/topics")).mockFeed()

  const [enrollmentsRes, topicsRes] = await Promise.all([
    supabase.from("enrollments").select("courses(id, code, name, lecturer)").eq("profile_id", userId),
    // RLS only returns topics of courses this user is enrolled in. The status
    // filter is for contributors, who can also see their own drafts.
    supabase
      .from("topics")
      .select("id, course_id, title, section_order, estimated_read_minutes, recordings!inner(id, lecturer_name, created_at)")
      .eq("status", "published"),
  ])
  if (enrollmentsRes.error) throw enrollmentsRes.error
  if (topicsRes.error) throw topicsRes.error
  return {
    courses: enrollmentsRes.data.map((row) => row.courses).sort((a, b) => a.name.localeCompare(b.name)),
    topics: sortFeed(topicsRes.data),
  }
}

// One topic page. Returns null if the topic doesn't exist or this user may
// not see it (RLS makes those two cases look the same on purpose).
export async function loadTopic(topicId: string): Promise<TopicPage | null> {
  if (USE_MOCK_TOPICS) return (await import("../mocks/topics")).mockTopicPage(topicId)

  const { data: topic, error } = await supabase
    .from("topics")
    .select(
      "id, course_id, recording_id, title, section_order, content_markdown, key_takeaways, estimated_read_minutes, status, courses(code, name), recordings(lecturer_name, textbook_reference, created_at), action_items(id, type, text, item_order)",
    )
    .eq("id", topicId)
    .maybeSingle()
  // 22P02 = the id in the address isn't a valid id at all: also "not found".
  if (error && error.code !== "22P02") throw error
  if (!topic) return null

  const [siblingsRes, quizzesRes] = await Promise.all([
    supabase
      .from("topics")
      .select("id, title, section_order")
      .eq("recording_id", topic.recording_id)
      .order("section_order"),
    // This topic's own quizzes, plus the lecture-wide ones (no topic_id).
    // RLS hides the lecture-wide ones until the whole lecture is published.
    supabase
      .from("quizzes")
      .select("id, kind, after_section, after_part, after_heading, quiz_order, quiz_questions(*)")
      .eq("recording_id", topic.recording_id)
      .or(`topic_id.eq.${topic.id},topic_id.is.null`),
  ])
  if (siblingsRes.error) throw siblingsRes.error
  if (quizzesRes.error) throw quizzesRes.error

  return {
    topic: { ...topic, action_items: [...topic.action_items].sort((a, b) => a.item_order - b.item_order) },
    siblings: siblingsRes.data,
    quizzes: quizzesForTopic(quizzesRes.data, topic.section_order, siblingsRes.data),
  }
}

export function sortFeed(topics: FeedTopic[]): FeedTopic[] {
  return [...topics].sort(
    (a, b) =>
      new Date(b.recordings.created_at).getTime() - new Date(a.recordings.created_at).getTime() ||
      // Two lectures uploaded at the same moment: keep each one's topics together.
      a.recordings.id.localeCompare(b.recordings.id) ||
      a.section_order - b.section_order,
  )
}

const KIND_ORDER = { mini: 1, checkpoint: 2, cumulative: 3, final: 4 }

// Decides which quizzes appear on a topic page:
//   mini, checkpoint -> always (the query only returns this topic's own;
//                       TopicView puts a mini quiz with after_part between parts)
//   cumulative       -> on the section it comes after
//   final            -> on the last section of the lecture
export function quizzesForTopic(
  quizzes: QuizWithQuestions[],
  sectionOrder: number,
  siblings: { section_order: number }[],
): QuizWithQuestions[] {
  const lastSection = Math.max(...siblings.map((s) => s.section_order))
  return quizzes
    .filter((quiz) => quiz.quiz_questions.length > 0)
    .filter((quiz) => quiz.kind !== "cumulative" || quiz.after_section === sectionOrder)
    .filter((quiz) => quiz.kind !== "final" || sectionOrder === lastSection)
    .map((quiz) => ({
      ...quiz,
      quiz_questions: [...quiz.quiz_questions].sort((a, b) => a.question_order - b.question_order),
    }))
    .sort((a, b) => KIND_ORDER[a.kind] - KIND_ORDER[b.kind] || a.quiz_order - b.quiz_order)
}
