import type { QuizWithQuestions, TopicDetail } from "../../lib/topics"
import type { VerifyItem } from "../build"

// One Ethics session as written in session1.ts … session8.ts.
// index.ts turns each into a topic of the sample Ethics course.
export type Session = {
  title: string
  markdown: string
  key_takeaways: string[]
  action_items: TopicDetail["action_items"]
  quizzes: QuizWithQuestions[]
  verify: VerifyItem[]
}
