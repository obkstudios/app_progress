import { useEffect, useMemo, useRef, useState, type CSSProperties } from "react"
import { Link, useParams, useSearchParams } from "react-router-dom"
import { ArrowLeft, ArrowRight, ClipboardList, Clock, Lightbulb, MessageCircle, PartyPopper } from "lucide-react"
import { ACTION_TYPES, formatDate, whatsappShareUrl } from "../lib/notes"
import { loadTopic, type QuizWithQuestions, type TopicDetail, type TopicPage } from "../lib/topics"
import Confetti from "../components/Confetti"
import Loader from "../components/Loader"
import Markdown from "../components/Markdown"
import QuizCard from "../components/QuizCard"
import StepBar from "../components/StepBar"
import { useReveal } from "../hooks/useReveal"
import { useDocumentTitle } from "../hooks/useDocumentTitle"
import { saveProgress } from "../lib/progress"
import { readMinutes, splitSections, type NoteSection } from "../lib/sections"

// One topic, shown one step at a time so it never feels like a wall of text.
//
//   part 1        header, key takeaways, then the first part of the notes
//   part 2
//   quick check   a mini quiz placed after part 2 (its after_part is 2)
//   part 3
//   …
//   finish        "Test yourself": action items, the other quizzes, next topic
//
// A part is one "## " heading of the notes (lib/sections.ts).
//
// The step lives in the address (?step=3). That way the phone's back button
// goes back one step, and refreshing the page keeps your place.
//
// key={topicId} makes React start fresh when you move to another topic, so
// quiz answers and ticked items never carry over.
function TopicView() {
  const { topicId = "" } = useParams()
  return <TopicContent key={topicId} topicId={topicId} />
}

type Step =
  | { kind: "part"; part: number; section: NoteSection } // part counts from 0
  | { kind: "check"; quiz: QuizWithQuestions }
  | { kind: "finish" }

// Puts each mini quiz with an after_part straight after that part. A quiz
// whose after_part is the last part (or missing) goes to the finish step,
// because the finish step comes right after the last part anyway.
function buildSteps(sections: NoteSection[], quizzes: QuizWithQuestions[]) {
  const placed = (q: QuizWithQuestions) =>
    q.kind === "mini" && q.after_part !== null && q.after_part < sections.length
  const steps: Step[] = []
  sections.forEach((section, i) => {
    steps.push({ kind: "part", part: i, section })
    for (const quiz of quizzes) {
      if (placed(quiz) && quiz.after_part === i + 1) steps.push({ kind: "check", quiz })
    }
  })
  steps.push({ kind: "finish" })
  return { steps, endQuizzes: quizzes.filter((q) => !placed(q)) }
}

function TopicContent({ topicId }: { topicId: string }) {
  const [page, setPage] = useState<TopicPage | null>(null)
  const [state, setState] = useState<"loading" | "ready" | "error">("loading")
  const [searchParams, setSearchParams] = useSearchParams()
  // Which way we last moved, so the new step slides in from the right side.
  const [direction, setDirection] = useState<"forward" | "back">("forward")
  const articleRef = useRef<HTMLElement>(null)
  useDocumentTitle(page?.topic.title)

  const sections = useMemo(() => (page ? splitSections(page.topic.content_markdown) : []), [page])
  const { steps, endQuizzes } = useMemo(() => buildSteps(sections, page?.quizzes ?? []), [sections, page])
  // The address counts from 1; in code we count from 0. Bad values fall back to step 1.
  const requested = Number(searchParams.get("step")) - 1
  const current = Number.isInteger(requested) && requested >= 0 && requested < steps.length ? requested : 0

  // Fade in each block of the notes, and each card marked data-animate.
  useReveal(articleRef, ".notes > *, [data-animate]", [page])

  useEffect(() => {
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

  // Every new step starts at the top of the page.
  useEffect(() => {
    window.scrollTo(0, 0)
  }, [current, topicId])

  // Remember where this student is, for the progress ring on the feed.
  useEffect(() => {
    if (page) saveProgress(topicId, current, steps.length)
  }, [page, topicId, current, steps.length])

  if (state === "loading") return <Loader label="Loading topic…" />

  if (!page) {
    return (
      <div className="card mx-auto mt-6 max-w-md px-6 py-12 text-center">
        <h1 className="text-lg font-bold">{state === "error" ? "We couldn't load this topic" : "Topic not found"}</h1>
        <p className="mx-auto mt-1 max-w-sm text-sm text-primary/60">
          {state === "error"
            ? "Check your connection and refresh the page."
            : "It may have been removed, or it isn't in one of your courses."}
        </p>
        <Link to="/student" className="btn btn-primary mt-5">Back to your courses</Link>
      </div>
    )
  }

  const { topic, siblings } = page
  const position = siblings.findIndex((s) => s.id === topic.id)
  const previous = siblings[position - 1]
  const next = siblings[position + 1]
  const finishLabel = endQuizzes.length > 0 ? "Test yourself" : "Wrap up"

  // What each step is called in the bar at the top and on the Continue button.
  function labelOf(step: Step) {
    if (step.kind === "part") return step.section.title ?? `Part ${step.part + 1}`
    if (step.kind === "check") return "Quick check"
    return finishLabel
  }
  function hintOf(step: Step) {
    if (step.kind === "part") return "Continue reading"
    if (step.kind === "check") {
      const n = step.quiz.quiz_questions.length
      return `Before you go on: ${n} question${n === 1 ? "" : "s"}`
    }
    return "You've finished the notes"
  }

  const barSteps = steps.map((step) => ({
    label: labelOf(step),
    minutes: step.kind === "part" ? readMinutes(step.section.markdown) : null,
    badge: step.kind === "part" ? `Part ${step.part + 1}/${sections.length}` : step.kind === "check" ? "Check" : "Quiz",
    small: step.kind === "check", // drawn as a short segment in the bar
  }))

  function goTo(target: number) {
    setDirection(target < current ? "back" : "forward")
    // Step 1 has a clean address with no ?step=.
    setSearchParams(target === 0 ? {} : { step: String(target + 1) })
  }

  function openWhatsApp() {
    // Share the topic itself, not the step this person happens to be on.
    const topicUrl = window.location.origin + window.location.pathname
    const url = whatsappShareUrl({ courseCode: topic.courses.code, title: topic.title, url: topicUrl })
    window.open(url, "_blank", "noopener")
  }

  // Back and Continue at the bottom of a step. Continue names what's next.
  function buttons(i: number) {
    const following = steps[i + 1]
    return (
      <StepButtons
        showBack={i > 0}
        onBack={() => goTo(i - 1)}
        nextLabel={labelOf(following)}
        nextHint={hintOf(following)}
        onNext={() => goTo(i + 1)}
      />
    )
  }

  const smallTitle = (
    <p className="text-sm font-semibold text-primary/55">
      {topic.courses.code} · {topic.title}
    </p>
  )

  return (
    <article ref={articleRef} className="mx-auto max-w-3xl pb-16">
      <StepBar steps={barSteps} current={current} onSelect={goTo} />

      <Link
        to={`/student?course=${topic.course_id}`}
        className="group mt-4 -ml-2 inline-flex items-center gap-1 rounded-full px-2 py-1 text-sm font-medium text-primary/55 transition-colors hover:bg-primary/5 hover:text-primary"
      >
        <ArrowLeft size={16} className="transition-transform group-hover:-translate-x-0.5" /> {topic.courses.name}
      </Link>

      {topic.status === "draft" && (
        <p className="mt-4 rounded-2xl bg-accent-soft p-3 text-sm font-medium ring-1 ring-accent/30 ring-inset">
          Draft preview: only you can see this until it's published.
        </p>
      )}

      {/*
        Every step stays on the page and the others are only hidden. That is
        what keeps quiz answers when you go back to re-read a part. When a
        step stops being hidden, its slide-in animation (index.css) plays.
      */}
      {/* overflow-x-clip: while a step slides in, it must not widen the page. */}
      <div data-direction={direction} className="mt-4 overflow-x-clip">
        {steps.map((step, i) => {
          if (step.kind === "part") {
            return (
              <div key={i} hidden={current !== i} className="step space-y-6">
                {step.part === 0 ? (
                  <>
                    <TopicHeader topic={topic} />
                    {topic.key_takeaways.length > 0 && <KeyTakeaways items={topic.key_takeaways} />}
                  </>
                ) : (
                  smallTitle
                )}
                <section className="notes-animated card rounded-3xl p-5 sm:p-8">
                  <p className="eyebrow mb-4 flex items-center justify-between text-amber-700">
                    <span>Part {step.part + 1} of {sections.length}</span>
                    <span className="inline-flex items-center gap-1 font-semibold normal-case tracking-normal text-primary/45">
                      <Clock size={12} /> {readMinutes(step.section.markdown)} min
                    </span>
                  </p>
                  <Markdown>{step.section.markdown}</Markdown>
                </section>
                {buttons(i)}
              </div>
            )
          }

          if (step.kind === "check") {
            return (
              <div key={i} hidden={current !== i} className="step space-y-6">
                {smallTitle}
                <QuizCard quiz={step.quiz} />
                {buttons(i)}
              </div>
            )
          }

          // ---- The finish step: check what stuck, then move on ----
          return (
            <div key={i} hidden={current !== i} className="step space-y-6">
              <section className="relative rounded-3xl bg-primary p-5 text-white sm:p-6">
                {/* Plays each time this step appears (it comes back from display: none). */}
                <Confetti pieces={24} spread={120} />
                <h1 className="flex items-center gap-2 text-xl font-extrabold">
                  <PartyPopper size={22} className="text-accent" /> Notes done!
                </h1>
                <p className="mt-1 text-sm text-white/75">
                  {endQuizzes.length > 0
                    ? `You've read all of "${topic.title}". Now check what stuck: wrong answers explain themselves.`
                    : `You've read all of "${topic.title}".`}
                </p>
              </section>

              {topic.action_items.length > 0 && <div data-animate><ActionItems items={topic.action_items} /></div>}

              {endQuizzes.map((quiz) => <div key={quiz.id} data-animate><QuizCard quiz={quiz} /></div>)}

              {/* Move through the lecture without going back to the list */}
              {(previous || next) && (
                <nav aria-label="Topics in this lecture" className="grid gap-3 sm:grid-cols-2">
                  {previous && (
                    <Link to={`/topics/${previous.id}`} className="card card-link p-4">
                      <span className="flex items-center gap-1 text-xs text-primary/60"><ArrowLeft size={14} /> Previous topic</span>
                      <span className="mt-1 block font-semibold">{previous.title}</span>
                    </Link>
                  )}
                  {next && (
                    <Link to={`/topics/${next.id}`} className="card-link rounded-[1.25rem] bg-primary p-4 text-right text-white shadow-[var(--shadow-lift)] sm:col-start-2">
                      <span className="flex items-center justify-end gap-1 text-xs text-accent">Next topic <ArrowRight size={14} /></span>
                      <span className="mt-1 block font-bold">{next.title}</span>
                    </Link>
                  )}
                </nav>
              )}

              <div className="flex flex-col gap-3 sm:flex-row">
                <button
                  onClick={() => goTo(i - 1)}
                  className="btn btn-outline"
                >
                  <ArrowLeft size={16} /> Back to the notes
                </button>
                <button
                  onClick={openWhatsApp}
                  className="btn bg-[#128c4a] text-white shadow-[inset_0_1px_0_rgb(255_255_255/0.15),0_4px_12px_-4px_rgb(18_140_74/0.5)] hover:bg-[#0f7a40]"
                >
                  <MessageCircle size={16} /> Share on WhatsApp
                </button>
              </div>
            </div>
          )
        })}
      </div>
    </article>
  )
}

function TopicHeader({ topic }: { topic: TopicDetail }) {
  return (
    <header className="pt-1">
      <p className="eyebrow text-amber-700">
        {topic.courses.code} · Topic {topic.section_order}
      </p>
      <h1 className="mt-1.5 text-[1.75rem] leading-[1.2] font-extrabold sm:text-[2rem]">{topic.title}</h1>
      {/* Dots between items come from CSS, so they never start a line. */}
      <div className="mt-3 flex flex-wrap gap-x-3 gap-y-1 text-sm text-primary/55 [&>*+*]:before:mr-3 [&>*+*]:before:text-primary/25 [&>*+*]:before:content-['·']">
        <span>{formatDate(topic.recordings.created_at)}</span>
        {topic.recordings.lecturer_name && <span>{topic.recordings.lecturer_name}</span>}
        {topic.estimated_read_minutes && (
          <span className="inline-flex items-center gap-1"><Clock size={14} /> {topic.estimated_read_minutes} min read</span>
        )}
        {topic.recordings.textbook_reference && <span>📖 {topic.recordings.textbook_reference}</span>}
      </div>
    </header>
  )
}

function KeyTakeaways({ items }: { items: string[] }) {
  return (
    <section data-animate className="rounded-3xl bg-primary p-5 text-white sm:p-6">
      <h2 className="flex items-center gap-2 text-lg font-bold">
        <Lightbulb size={20} className="text-accent" /> Key takeaways
      </h2>
      <ul className="stagger mt-3 list-disc space-y-2 pl-5 text-sm leading-relaxed marker:text-accent">
        {items.map((takeaway, i) => (
          // --i tells index.css how long this point waits before appearing.
          <li key={i} style={{ "--i": i } as CSSProperties}><Markdown inline>{takeaway}</Markdown></li>
        ))}
      </ul>
    </section>
  )
}

function StepButtons(props: {
  showBack: boolean
  onBack: () => void
  nextLabel: string
  nextHint: string
  onNext: () => void
}) {
  return (
    // data-animate: fades in when scrolled to, which also starts the arrow's nudge.
    <div data-animate className="flex items-stretch gap-3">
      {props.showBack && (
        <button
          onClick={props.onBack}
          aria-label="Back"
          className="press inline-flex shrink-0 items-center gap-1 rounded-2xl border border-primary/15 bg-white px-4 text-sm font-semibold shadow-[var(--shadow-card)] hover:border-primary/30"
        >
          <ArrowLeft size={16} /> <span className="hidden sm:inline">Back</span>
        </button>
      )}
      <button
        onClick={props.onNext}
        className="press group flex min-w-0 flex-1 items-center justify-between gap-3 rounded-2xl bg-accent px-5 py-4 text-left shadow-[inset_0_1px_0_rgb(255_255_255/0.35),0_1px_2px_rgb(180_83_9/0.25),0_8px_20px_-8px_rgb(245_158_11/0.6)] hover:bg-accent-hover"
      >
        <span className="min-w-0">
          <span className="block text-xs font-semibold text-primary/65">{props.nextHint}</span>
          <span className="block truncate font-bold"><Markdown inline>{props.nextLabel}</Markdown></span>
        </span>
        <span className="nudge grid h-9 w-9 shrink-0 place-items-center rounded-full bg-primary/[0.08]">
          <ArrowRight size={20} className="transition-transform group-hover:translate-x-1" />
        </span>
      </button>
    </div>
  )
}

// Ticks live only on this page for now; they aren't saved.
function ActionItems({ items }: { items: TopicDetail["action_items"] }) {
  const [done, setDone] = useState<Record<string, boolean>>({})

  return (
    <section className="card rounded-3xl p-5 sm:p-6">
      <h2 className="flex items-center gap-2 text-lg font-bold">
        <ClipboardList size={20} className="text-accent" /> Action items
      </h2>
      <ul className="mt-3 space-y-2">
        {items.map((item) => (
          <li key={item.id}>
            <label className="flex cursor-pointer items-start gap-3 rounded-xl border border-primary/8 bg-cream/60 p-3 text-sm transition-colors hover:bg-cream">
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
