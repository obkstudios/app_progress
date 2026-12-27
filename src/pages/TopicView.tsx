import { useCallback, useEffect, useMemo, useRef, useState, type CSSProperties } from "react"
import { Link, useParams, useSearchParams } from "react-router-dom"
import { ArrowLeft, ArrowRight, ClipboardList, Clock, Lightbulb, MessageCircle, PartyPopper } from "lucide-react"
import { ACTION_TYPES, formatDate, whatsappShareUrl } from "../lib/notes"
import { loadTopic, type QuizWithQuestions, type TopicDetail, type TopicPage } from "../lib/topics"
import Confetti from "../components/Confetti"
import Loader from "../components/Loader"
import Markdown from "../components/Markdown"
import QuizCard from "../components/QuizCard"
import StepBar from "../components/StepBar"
import PartJumps from "../components/PartJumps"
import { SHEET_COLUMNS } from "../lib/layout"
import StudyPanel, { StudyProgress } from "../components/StudyPanel"
import { ContentsSheet, ContentsSidebar } from "../components/TopicContents"
import { useReveal } from "../hooks/useReveal"
import { useDocumentTitle } from "../hooks/useDocumentTitle"
import { readProgress, saveProgress } from "../lib/progress"
import { headingId, readMinutes, splitSections, subheadings, withoutHeading, type NoteSection } from "../lib/sections"

// One topic, shown one step at a time so it never feels like a wall of text.
//
//   part 1        header, key takeaways, then the first part of the notes
//   part 2
//   quick check   a mini quiz placed after part 2 (its after_part is 2)
//                 (a mini quiz with after_heading is not a step: it sits
//                 inside its part, after that subheading. See PartBody.)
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
// Topics that show "In this part" in the sticky bar (PartJumps) instead of
// under each part's title. A trial on ChatGPT's Session 1; once Benniton
// decides, this becomes the default (or is removed).
const TOPICS_WITH_BAR_JUMPS = new Set(["mock-ethics-1-gpt"])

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
//
// A mini quiz with an after_heading isn't a step at all: it goes inside the
// part that has that heading (`inline`, by part number), so students answer
// it on the same scroll. If no part has that heading, it goes to the finish
// step rather than disappearing.
function buildSteps(sections: NoteSection[], quizzes: QuizWithQuestions[]) {
  const inline = new Map<number, QuizWithQuestions[]>()
  const inlinePlaced = new Set<QuizWithQuestions>()
  for (const quiz of quizzes) {
    if (quiz.kind !== "mini" || !quiz.after_heading) continue
    const wanted = headingId(quiz.after_heading)
    const part = sections.findIndex(
      (s) => (s.title !== null && headingId(s.title) === wanted) || subheadings(s.markdown).some((h) => headingId(h) === wanted),
    )
    if (part === -1) continue
    inline.set(part, [...(inline.get(part) ?? []), quiz])
    inlinePlaced.add(quiz)
  }
  const placed = (q: QuizWithQuestions) =>
    !inlinePlaced.has(q) && !q.after_heading && q.kind === "mini" && q.after_part !== null && q.after_part < sections.length
  const steps: Step[] = []
  sections.forEach((section, i) => {
    steps.push({ kind: "part", part: i, section })
    for (const quiz of quizzes) {
      if (placed(quiz) && quiz.after_part === i + 1) steps.push({ kind: "check", quiz })
    }
  })
  steps.push({ kind: "finish" })
  return { steps, inline, endQuizzes: quizzes.filter((q) => !placed(q) && !inlinePlaced.has(q)) }
}

function TopicContent({ topicId }: { topicId: string }) {
  const [page, setPage] = useState<TopicPage | null>(null)
  const [state, setState] = useState<"loading" | "ready" | "error">("loading")
  const [searchParams, setSearchParams] = useSearchParams()
  // Which way we last moved, so the new step slides in from the right side.
  const [direction, setDirection] = useState<"forward" | "back">("forward")
  const [contentsOpen, setContentsOpen] = useState(false)
  // The same function every render, so the panel doesn't re-run its setup.
  const closeContents = useCallback(() => setContentsOpen(false), [])
  const articleRef = useRef<HTMLElement>(null)
  useDocumentTitle(page?.topic.title)

  const sections = useMemo(() => (page ? splitSections(page.topic.content_markdown) : []), [page])
  const { steps, inline, endQuizzes } = useMemo(() => buildSteps(sections, page?.quizzes ?? []), [sections, page])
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

  // The rows of the Contents panel.
  const contentsSteps = steps.map((step) => ({
    label: labelOf(step),
    kind: step.kind,
    meta:
      step.kind === "part"
        ? `${readMinutes(step.section.markdown)} min read`
        : step.kind === "check"
          ? `${step.quiz.quiz_questions.length} questions`
          : endQuizzes.length > 0
            ? "Action items and quizzes"
            : "Action items and next topic",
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
    <p className="text-[0.8125rem] text-primary/45">
      <span className="font-semibold text-primary/60">{topic.courses.code}</span> · {topic.title}
    </p>
  )

  // What both views of the contents need. furthest = saved progress, or at
  // least the step you're on now.
  const contents = {
    steps: contentsSteps,
    current,
    furthest: Math.max(current, readProgress(topicId)?.furthest ?? 0),
    topics: siblings,
    topicId: topic.id,
    topicTitle: topic.title,
    onSelect: goTo,
  }

  // For the study panel: reading time of the parts from here on.
  const minutesLeft = steps
    .slice(current)
    .reduce((sum, step) => sum + (step.kind === "part" ? readMinutes(step.section.markdown) : 0), 0)
  const following = steps[current + 1]
  // "In this part" in the sticky bar instead of under each part's title.
  // Trying it out on ChatGPT's Session 1 first (see TOPICS_WITH_BAR_JUMPS).
  const jumpsInBar = TOPICS_WITH_BAR_JUMPS.has(topic.id)
  const shown = steps[current]
  const jumps = shown?.kind === "part" ? subheadings(shown.section.markdown) : []

  return (
    // Columns by screen width:
    //   phones, tablets (under 1024px)  notes only; contents behind a button
    //   lg (1024px+)                    contents | notes
    //   xl (1280px+)                    contents | notes | study panel
    // min-h: the grid is at least a screen tall, so the sticky columns never
    // get pushed up when a step is short.
    // On lg+ the whole page is one "sheet": a single white surface whose
    // columns are split by hairline rules, with the step bar as its top
    // strip. `isolate` keeps the soft glow behind the title above the
    // sheet's white instead of underneath it.
    <div className={`topic-sheet lg:relative lg:isolate lg:grid lg:min-h-[calc(100dvh-2rem)] lg:grid-rows-[auto_1fr] lg:rounded-[1.75rem] lg:border lg:border-primary/[0.07] lg:bg-white lg:shadow-[0_1px_2px_rgb(30_27_75/0.04),0_40px_90px_-50px_rgb(30_27_75/0.28)] ${SHEET_COLUMNS}`}>
    <StepBar
      steps={barSteps}
      current={current}
      onSelect={goTo}
      onContents={() => setContentsOpen(true)}
      below={jumpsInBar && jumps.length > 1 ? <PartJumps key={current} items={jumps} /> : undefined}
      lead={
        <Link to={`/student?course=${topic.course_id}`} className="group flex min-w-0 items-center gap-2 text-[0.8125rem] font-medium text-primary/55 transition-colors hover:text-primary">
          <ArrowLeft size={14} className="shrink-0 transition-transform group-hover:-translate-x-0.5" />
          <span className="truncate"><span className="font-semibold text-amber-700">{topic.courses.code}</span> · {topic.courses.name}</span>
        </Link>
      }
      trail={
        <StudyProgress
          percent={steps.length > 1 ? Math.round((current / (steps.length - 1)) * 100) : 100}
          minutesLeft={minutesLeft}
          stepNumber={current + 1}
          stepCount={steps.length}
        />
      }
    />
    <div className="hidden border-r border-primary/[0.06] bg-primary/[0.012] lg:block lg:rounded-bl-[1.75rem]">
      <ContentsSidebar {...contents} />
    </div>
    <article ref={articleRef} className="relative mx-auto max-w-3xl pb-16 lg:mx-0 lg:max-w-none lg:px-10 lg:pb-14 xl:px-8 min-[88rem]:px-10 2xl:px-14">
      {/* A soft warm light behind the title, fading out downwards. Decoration only. */}
      <div aria-hidden="true" className="pointer-events-none absolute inset-x-[-10%] -top-10 -z-10 h-96 bg-[radial-gradient(50%_60%_at_30%_0%,rgb(245_158_11/0.13),transparent_70%),radial-gradient(40%_50%_at_85%_10%,rgb(99_102_241/0.08),transparent_70%)] lg:inset-x-0 lg:top-0" />

      {contentsOpen && <ContentsSheet {...contents} courseCode={topic.courses.code} onClose={closeContents} />}

      <Link
        to={`/student?course=${topic.course_id}`}
        className="group mt-5 -ml-2 inline-flex items-center gap-1.5 rounded-full px-2 py-1 text-[0.8125rem] font-medium lg:hidden text-primary/50 transition-colors hover:bg-primary/5 hover:text-primary"
      >
        <ArrowLeft size={14} className="transition-transform group-hover:-translate-x-0.5" /> {topic.courses.name}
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
      <div data-direction={direction} className="mt-4 overflow-x-clip lg:mt-9">
        {steps.map((step, i) => {
          if (step.kind === "part") {
            return (
              <div key={i} hidden={current !== i} className="step space-y-6">
                {step.part === 0 ? (
                  <>
                    <TopicHeader topic={topic} />
                    {/* On xl screens the study panel on the right shows them instead. */}
                    {topic.key_takeaways.length > 0 && <div className="xl:hidden"><KeyTakeaways items={topic.key_takeaways} /></div>}
                  </>
                ) : (
                  smallTitle
                )}
                <section className="notes-animated paper relative overflow-hidden px-5 py-7 sm:px-10 sm:py-10 lg:rounded-none lg:border-x-0 lg:border-b-0 lg:border-primary/[0.06] lg:bg-transparent lg:px-0 lg:pt-10 lg:pb-4 lg:shadow-none">
                  <PartOpener
                    number={step.part + 1}
                    total={sections.length}
                    title={step.section.title}
                    minutes={readMinutes(step.section.markdown)}
                    subheadings={jumpsInBar ? [] : subheadings(step.section.markdown)}
                  />
                  <div className="part-body">
                    <PartBody markdown={withoutHeading(step.section.markdown)} title={step.section.title} quizzes={inline.get(step.part) ?? []} />
                  </div>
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
              {/* The "finish line": a dark card with a soft glow, the topic's
                  numbers, and what comes next on this screen. */}
              <section className="finish-hero relative overflow-hidden rounded-3xl px-6 py-8 text-white sm:px-10 sm:py-10">
                {/* Plays each time this step appears (it comes back from display: none). */}
                <Confetti pieces={24} spread={120} />
                <p className="flex items-center gap-2 text-[0.6875rem] font-semibold tracking-[0.12em] text-accent uppercase">
                  <PartyPopper size={14} /> Topic complete
                </p>
                <h1 className="mt-3 text-[1.75rem] leading-tight font-semibold tracking-[-0.03em] sm:text-[2.25rem]">
                  You've read all of <span className="text-accent-hover">{topic.title}</span>
                </h1>
                <p className="mt-3 max-w-xl text-sm leading-relaxed text-white/65">
                  {endQuizzes.length > 0
                    ? "Now check what stuck. Wrong answers explain themselves, so a miss still teaches you something."
                    : "Have a look at the action items, then move on to the next topic."}
                </p>
                <dl className="mt-7 flex flex-wrap gap-x-10 gap-y-4 border-t border-white/10 pt-6">
                  {[
                    [String(sections.length), sections.length === 1 ? "part read" : "parts read"],
                    [String(sections.reduce((sum, s) => sum + readMinutes(s.markdown), 0)), "minutes of notes"],
                    [String(endQuizzes.reduce((sum, q) => sum + q.quiz_questions.length, 0)), "questions below"],
                  ].map(([value, label]) => (
                    <div key={label}>
                      <dt className="sr-only">{label}</dt>
                      <dd className="text-3xl font-light tracking-[-0.04em] tabular-nums">{value}</dd>
                      <dd className="text-xs text-white/50">{label}</dd>
                    </div>
                  ))}
                </dl>
              </section>

              {topic.action_items.length > 0 && <div data-animate><ActionItems items={topic.action_items} /></div>}

              {endQuizzes.map((quiz) => <div key={quiz.id} data-animate><QuizCard quiz={quiz} /></div>)}

              {/* Move through the lecture without going back to the list */}
              {(previous || next) && (
                <nav aria-label="Topics in this lecture" className="grid gap-3 sm:grid-cols-2">
                  {previous && (
                    <Link to={`/topics/${previous.id}`} className="panel panel-link p-5">
                      <span className="flex items-center gap-1.5 text-[0.6875rem] font-semibold tracking-[0.12em] text-primary/40 uppercase"><ArrowLeft size={13} /> Previous topic</span>
                      <span className="mt-1.5 block font-semibold tracking-[-0.01em]">{previous.title}</span>
                    </Link>
                  )}
                  {next && (
                    <Link to={`/topics/${next.id}`} className="card-link rounded-2xl bg-primary p-5 text-right text-white shadow-[0_16px_32px_-20px_rgb(30_27_75/0.8)] sm:col-start-2">
                      <span className="flex items-center justify-end gap-1.5 text-[0.6875rem] font-semibold tracking-[0.12em] text-accent uppercase">Next topic <ArrowRight size={13} /></span>
                      <span className="mt-1.5 block font-semibold tracking-[-0.01em]">{next.title}</span>
                    </Link>
                  )}
                </nav>
              )}

              <div className="flex flex-col gap-2 sm:flex-row">
                <button onClick={() => goTo(i - 1)} className="quiz-btn quiz-btn-quiet justify-center py-3">
                  <ArrowLeft size={15} /> Back to the notes
                </button>
                <button onClick={openWhatsApp} className="quiz-btn quiz-btn-quiet justify-center py-3">
                  <MessageCircle size={15} className="text-[#128c4a]" /> Share on WhatsApp
                </button>
              </div>
            </div>
          )
        })}
      </div>
    </article>
    <div className="hidden border-l border-primary/[0.06] bg-primary/[0.012] xl:block xl:rounded-br-[1.75rem]">
    <StudyPanel
      takeaways={topic.key_takeaways}
      next={following ? { label: labelOf(following), hint: hintOf(following) } : null}
      onNext={() => goTo(current + 1)}
    />
    </div>
    </div>
  )
}

// A part's text with its quick checks in between. The text is split at each
// "### " subheading; a quiz whose after_heading matches a subheading comes
// straight after that subsection, and one matching the part's own "## "
// title comes at the end of the part. Without quizzes it's one Markdown, as
// before.
function PartBody({ markdown, title, quizzes }: { markdown: string; title: string | null; quizzes: QuizWithQuestions[] }) {
  if (quizzes.length === 0) return <Markdown>{markdown}</Markdown>

  // Each chunk starts at a "### " line (the first may have no heading).
  // Lines inside ``` or ~~~ code blocks are never treated as headings.
  const chunks: { heading: string | null; text: string[] }[] = [{ heading: null, text: [] }]
  let inCode = false
  for (const line of markdown.split("\n")) {
    const trimmed = line.trimStart()
    if (trimmed.startsWith("```") || trimmed.startsWith("~~~")) inCode = !inCode
    if (!inCode && line.startsWith("### ")) chunks.push({ heading: line.slice(4).trim(), text: [] })
    chunks.at(-1)!.text.push(line)
  }
  const after = (heading: string | null) =>
    heading === null ? [] : quizzes.filter((q) => headingId(q.after_heading ?? "") === headingId(heading))
  const atEnd = title === null ? [] : after(title)

  return (
    <>
      {chunks.map((chunk, i) => (
        <div key={i}>
          {chunk.text.join("\n").trim() && <Markdown>{chunk.text.join("\n")}</Markdown>}
          {after(chunk.heading).map((quiz) => <InlineCheck key={quiz.id} quiz={quiz} />)}
        </div>
      ))}
      {atEnd.map((quiz) => <InlineCheck key={quiz.id} quiz={quiz} />)}
    </>
  )
}

// A quick check inside the notes: the usual quiz card, with room around it.
function InlineCheck({ quiz }: { quiz: QuizWithQuestions }) {
  return (
    <div data-animate className="my-10 sm:my-12">
      <QuizCard quiz={quiz} />
    </div>
  )
}

// The top of each part: a large, faint part number in the corner, the
// part's title, and "In this part": its subheadings, which jump to that
// place in the text when tapped. Seeing what's coming makes a part feel
// shorter and easier to start.
function PartOpener(props: { number: number; total: number; title: string | null; minutes: number; subheadings: string[] }) {
  // Look for the heading only inside this part: every part stays on the page
  // (hidden), and two parts could have a subheading with the same text.
  const jump = (button: HTMLElement, text: string) =>
    button
      .closest("section")
      ?.querySelector(`#${CSS.escape(headingId(text))}`)
      ?.scrollIntoView({ behavior: "smooth", block: "start" })
  return (
    // pr: keeps the title clear of the large number in the corner.
    <header className="relative mb-8 pr-14 sm:pr-40">
      <span aria-hidden="true" className="part-number">{String(props.number).padStart(2, "0")}</span>
      <p className="flex items-center gap-2 text-xs text-primary/45">
        <span className="font-semibold tracking-[0.12em] uppercase">
          Part <span className="text-amber-700">{props.number}</span> of {props.total}
        </span>
        <span className="text-primary/20">·</span>
        <span className="inline-flex items-center gap-1"><Clock size={12} /> {props.minutes} min read</span>
      </p>
      {props.title && (
        <h2 className="mt-3 text-[1.625rem] leading-[1.15] font-semibold tracking-[-0.03em] text-primary sm:text-[2rem]">
          <Markdown inline>{props.title}</Markdown>
        </h2>
      )}
      {props.subheadings.length > 1 && (
        <nav aria-label="In this part" className="mt-5 flex flex-wrap items-center gap-1.5">
          <span className="mr-1 text-[0.6875rem] font-semibold tracking-[0.12em] text-primary/35 uppercase">In this part</span>
          {props.subheadings.map((text, i) => (
            <button key={i} type="button" onClick={(e) => jump(e.currentTarget, text)} className="part-jump">
              <Markdown inline>{text}</Markdown>
            </button>
          ))}
        </nav>
      )}
    </header>
  )
}

function TopicHeader({ topic }: { topic: TopicDetail }) {
  return (
    <header className="pt-2 pb-1">
      <p className="text-xs font-semibold tracking-[0.12em] text-amber-700 uppercase">
        {topic.courses.code} <span className="text-primary/25">/</span> Topic {topic.section_order}
      </p>
      <h1 className="mt-3 text-[2rem] leading-[1.1] font-bold tracking-[-0.03em] sm:text-[2.5rem] xl:text-[2.75rem]">{topic.title}</h1>
      {/* Dots between items come from CSS, so they never start a line. */}
      <div className="mt-4 flex flex-wrap gap-x-3 gap-y-1 text-[0.8125rem] text-primary/50 [&>*+*]:before:mr-3 [&>*+*]:before:text-primary/20 [&>*+*]:before:content-['·']">
        <span>{formatDate(topic.recordings.created_at)}</span>
        {topic.recordings.lecturer_name && <span>{topic.recordings.lecturer_name}</span>}
        {topic.estimated_read_minutes && (
          <span className="inline-flex items-center gap-1"><Clock size={14} /> {topic.estimated_read_minutes} min read</span>
        )}
      </div>
      {/* On its own line: it is long, and would wrap mid-row. */}
      {topic.recordings.textbook_reference && (
        <p className="mt-1.5 text-[0.8125rem] text-primary/50">📖 {topic.recordings.textbook_reference}</p>
      )}
    </header>
  )
}

function KeyTakeaways({ items }: { items: string[] }) {
  return (
    <section data-animate className="panel p-5 sm:p-6">
      <h2 className="flex items-center gap-2 text-[0.6875rem] font-semibold tracking-[0.12em] text-primary/45 uppercase">
        <Lightbulb size={14} className="text-amber-600" /> Key takeaways
      </h2>
      <ol className="stagger mt-4 grid gap-3 sm:grid-cols-2">
        {items.map((takeaway, i) => (
          // --i tells index.css how long this point waits before appearing.
          <li key={i} style={{ "--i": i } as CSSProperties} className="flex gap-3 text-sm leading-relaxed text-primary/75 [&_strong]:font-semibold [&_strong]:text-primary">
            <span className="mt-0.5 grid h-5 w-5 shrink-0 place-items-center rounded-full bg-accent-soft text-[0.6875rem] font-bold text-amber-800 tabular-nums">{i + 1}</span>
            <span className="min-w-0"><Markdown inline>{takeaway}</Markdown></span>
          </li>
        ))}
      </ol>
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
          className="press inline-flex shrink-0 items-center gap-1.5 rounded-2xl border border-primary/[0.1] bg-white/70 px-4 text-sm font-medium text-primary/70 hover:border-primary/25 hover:bg-white hover:text-primary"
        >
          <ArrowLeft size={16} /> <span className="hidden sm:inline">Back</span>
        </button>
      )}
      <button
        onClick={props.onNext}
        className="press group flex min-w-0 flex-1 items-center justify-between gap-3 rounded-2xl bg-primary px-5 py-4 text-left text-white shadow-[inset_0_1px_0_rgb(255_255_255/0.1),0_1px_2px_rgb(30_27_75/0.2),0_12px_28px_-14px_rgb(30_27_75/0.6)] hover:bg-primary-hover"
      >
        <span className="min-w-0">
          <span className="block text-xs text-white/55">{props.nextHint}</span>
          <span className="mt-0.5 block truncate font-semibold"><Markdown inline>{props.nextLabel}</Markdown></span>
        </span>
        <span className="nudge grid h-9 w-9 shrink-0 place-items-center rounded-full bg-accent text-primary">
          <ArrowRight size={18} className="transition-transform group-hover:translate-x-0.5" />
        </span>
      </button>
    </div>
  )
}

// Ticks live only on this page for now; they aren't saved.
function ActionItems({ items }: { items: TopicDetail["action_items"] }) {
  const [done, setDone] = useState<Record<string, boolean>>({})

  return (
    <section className="paper px-5 py-6 sm:px-8 sm:py-7">
      <div className="flex items-center justify-between gap-3">
        <h2 className="flex items-center gap-2 text-[0.6875rem] font-semibold tracking-[0.12em] text-amber-700 uppercase">
          <ClipboardList size={14} /> Action items
        </h2>
        <span className="text-xs text-primary/40 tabular-nums">{Object.values(done).filter(Boolean).length} of {items.length} done</span>
      </div>
      <ul className="mt-4 divide-y divide-primary/[0.06]">
        {items.map((item) => (
          <li key={item.id}>
            <label className="group flex cursor-pointer items-start gap-3.5 py-3.5 text-[0.9375rem] leading-relaxed">
              <input
                type="checkbox"
                checked={!!done[item.id]}
                onChange={(e) => setDone({ ...done, [item.id]: e.target.checked })}
                className="mt-1 h-4 w-4 shrink-0 rounded accent-primary"
              />
              <span className={`min-w-0 flex-1 ${done[item.id] ? "text-primary/35 line-through" : "text-primary/80"}`}>
                <Markdown inline>{item.text}</Markdown>
              </span>
              <span className="mt-0.5 shrink-0 rounded-md bg-primary/[0.05] px-2 py-0.5 text-[0.6875rem] font-semibold text-primary/55">
                {ACTION_TYPES[item.type]}
              </span>
            </label>
          </li>
        ))}
      </ul>
    </section>
  )
}

export default TopicView
