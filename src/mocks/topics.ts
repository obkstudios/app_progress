import type { OptionLetter, QuizKind, QuizQuestion } from "../types/database"
import {
  quizzesForTopic,
  sortFeed,
  type Feed,
  type FeedCourse,
  type QuizWithQuestions,
  type TopicDetail,
  type TopicPage,
} from "../lib/topics"

// Sample data for the student pages (see "Mock mode" in lib/topics.ts).
// A .ts file rather than .json, so TypeScript checks it has the same shape
// as the real data. String.raw keeps LaTeX backslashes as typed.

const maths: FeedCourse = { id: "mock-maths", code: "MATH 151", name: "Algebra", lecturer: "Dr. A. Owusu" }
const computing: FeedCourse = { id: "mock-computing", code: "CSM 157", name: "Introduction to Computing", lecturer: null }

type MockTopic = TopicDetail & { quizzes: QuizWithQuestions[] }

const lecture = {
  course_id: maths.id,
  recording_id: "mock-lecture-1",
  status: "published" as const,
  courses: { code: maths.code, name: maths.name },
  recordings: {
    lecturer_name: "Dr. A. Owusu",
    textbook_reference: "Stroud, Engineering Mathematics Ch. 2",
    created_at: "2026-12-14T09:00:00Z",
  },
}

// Short way to write a question: each option is [text, explanation].
function question(
  order: number,
  text: string,
  correct: OptionLetter,
  options: [[string, string], [string, string], [string, string], [string, string]],
): QuizQuestion {
  const [a, b, c, d] = options
  return {
    id: `mock-question-${order}`,
    university_id: "mock",
    quiz_id: "mock",
    question_order: order,
    question: text,
    option_a: a[0], explanation_a: a[1],
    option_b: b[0], explanation_b: b[1],
    option_c: c[0], explanation_c: c[1],
    option_d: d[0], explanation_d: d[1],
    correct_option: correct,
    created_at: "2026-12-14T09:00:00Z",
  }
}

function quiz(id: string, kind: QuizKind, questions: QuizQuestion[], afterSection: number | null = null): QuizWithQuestions {
  return { id, kind, after_section: afterSection, quiz_order: 1, quiz_questions: questions }
}

const topics: MockTopic[] = [
  {
    ...lecture,
    id: "mock-topic-1",
    title: "Solving quadratics by factorising",
    section_order: 1,
    estimated_read_minutes: 4,
    key_takeaways: [
      "A quadratic has the form $ax^2 + bx + c = 0$ with $a \\neq 0$.",
      "Look for two numbers that **multiply to $ac$** and **add to $b$**.",
      "If no whole numbers work, switch to the formula.",
    ],
    content_markdown: String.raw`## What a quadratic equation is

A quadratic equation has the general form

$$
ax^2 + bx + c = 0, \qquad a \neq 0
$$

If $a$ were zero the $x^2$ term would vanish and the equation would be linear.

## The method

1. Multiply $a$ and $c$.
2. Find two numbers that multiply to $ac$ and add to $b$.
3. Split the middle term and factorise in pairs.

### Worked example

Solve $x^2 - 5x + 6 = 0$. Here $ac = 6$ and $b = -5$, so the numbers are $-2$ and $-3$:

$$
x^2 - 5x + 6 = (x - 2)(x - 3) = 0 \;\Rightarrow\; x = 2 \text{ or } x = 3
$$

> Always substitute your answers back into the original equation to check them.

| Equation | Numbers | Roots |
|---|---|---|
| $x^2 - 5x + 6 = 0$ | $-2, -3$ | $2, 3$ |
| $x^2 + x - 12 = 0$ | $4, -3$ | $-4, 3$ |
`,
    action_items: [{ id: "mock-a1", type: "assignment", text: "Exercise 2.3, questions 1 to 10", item_order: 1 }],
    quizzes: [
      quiz("mock-q1", "mini", [
        question(1, "Which pair of numbers factorises $x^2 + 7x + 12$?", "C", [
          ["$2$ and $6$", "They multiply to 12 but add to 8, not 7."],
          ["$1$ and $12$", "They multiply to 12 but add to 13."],
          ["$3$ and $4$", "$3 \\times 4 = 12$ and $3 + 4 = 7$, so both conditions hold."],
          ["$-3$ and $-4$", "They multiply to 12 but add to $-7$. The signs are wrong."],
        ]),
        question(2, "Why must $a \\neq 0$ in $ax^2 + bx + c = 0$?", "A", [
          ["Otherwise it is linear", "With $a = 0$ only $bx + c = 0$ is left, which is a linear equation."],
          ["Otherwise it has no roots", "A linear equation usually still has one root."],
          ["Otherwise $c$ is also zero", "$a$ and $c$ don't depend on each other."],
          ["Otherwise $b$ is negative", "The sign of $b$ has nothing to do with $a$."],
        ]),
      ]),
    ],
  },
  {
    ...lecture,
    id: "mock-topic-2",
    title: "The quadratic formula and the discriminant",
    section_order: 2,
    estimated_read_minutes: 6,
    key_takeaways: ["The formula works for **every** quadratic.", "The sign of $b^2 - 4ac$ tells you how many real roots there are."],
    content_markdown: String.raw`## The formula

Completing the square on the general equation gives

$$
x = \frac{-b \pm \sqrt{b^2 - 4ac}}{2a}
$$

## The discriminant

The part under the root, $\Delta = b^2 - 4ac$, is called the **discriminant**.

- $\Delta > 0$: two different real roots
- $\Delta = 0$: one repeated real root
- $\Delta < 0$: no real roots

A longer derivation, to show how wide formulas scroll on a phone:

$$
ax^2 + bx + c = a\left(x + \frac{b}{2a}\right)^2 - \frac{b^2 - 4ac}{4a} = 0 \;\Rightarrow\; \left(x + \frac{b}{2a}\right)^2 = \frac{b^2 - 4ac}{4a^2} \;\Rightarrow\; x = -\frac{b}{2a} \pm \frac{\sqrt{b^2 - 4ac}}{2a}
$$
`,
    action_items: [
      { id: "mock-a2", type: "deadline", text: "Problem set 1 is due next Friday", item_order: 1 },
      { id: "mock-a3", type: "exam_hint", text: "The lecturer said the discriminant will be on the mid-sem", item_order: 2 },
    ],
    quizzes: [
      quiz("mock-q2", "checkpoint", [
        question(1, "How many real roots does $x^2 + 4x + 4 = 0$ have?", "B", [
          ["None", "That needs a negative discriminant. Here it is 0."],
          ["One, repeated", "$\\Delta = 16 - 16 = 0$, so there is exactly one repeated root."],
          ["Two", "That needs a positive discriminant. Here it is 0."],
          ["Infinitely many", "A quadratic never has more than two roots."],
        ]),
      ]),
    ],
  },
]

const lectureQuizzes: QuizWithQuestions[] = [
  quiz(
    "mock-q3",
    "cumulative",
    [
      question(1, "Which method works for any quadratic equation?", "D", [
        ["Factorising", "It only works easily when the roots are nice numbers."],
        ["Guessing", "Guessing can't find irrational roots."],
        ["Dividing by $x$", "That loses a root and leaves a fraction."],
        ["The quadratic formula", "It comes from the general equation, so it always applies."],
      ]),
    ],
    2,
  ),
  quiz("mock-q4", "final", [
    question(1, "If $\\Delta < 0$, what can you say about $ax^2 + bx + c = 0$?", "A", [
      ["It has no real roots", "The formula would need the square root of a negative number."],
      ["It has one real root", "That happens when $\\Delta = 0$."],
      ["It has two real roots", "That happens when $\\Delta > 0$."],
      ["It isn't a quadratic", "The discriminant only exists because it is one."],
    ]),
  ]),
]

export function mockFeed(): Feed {
  return {
    courses: [maths, computing],
    topics: sortFeed(topics.map((t) => ({ ...t, recordings: { ...t.recordings, id: t.recording_id } }))),
  }
}

export function mockTopicPage(topicId: string): TopicPage | null {
  const topic = topics.find((t) => t.id === topicId)
  if (!topic) return null
  return {
    topic,
    siblings: topics,
    quizzes: quizzesForTopic([...topic.quizzes, ...lectureQuizzes], topic.section_order, topics),
  }
}
