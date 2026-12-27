import { useState } from "react"
import { Check, ChevronLeft, ChevronRight, CircleCheck, CircleX, ListChecks, RotateCcw, X } from "lucide-react"
import type { QuizWithQuestions } from "../lib/topics"
import type { OptionLetter, QuizKind, QuizQuestion } from "../types/database"
import Confetti from "./Confetti"
import Markdown from "./Markdown"

const TITLES: Record<QuizKind, { title: string; hint: string }> = {
  mini: { title: "Quick check", hint: "A few questions on the last two parts, then read on." },
  checkpoint: { title: "Checkpoint quiz", hint: "Make sure this topic has sunk in before you move on." },
  cumulative: { title: "Mixed quiz", hint: "Questions from this topic and the ones before it." },
  final: { title: "Final quiz", hint: "Questions from the whole lecture." },
}

// Short, varied praise so a right answer doesn't always say the same thing.
const PRAISE = ["Correct!", "Spot on!", "Nailed it!", "Exactly right!"]

// The database keeps the four options in separate columns; the page wants a list.
function optionsOf(q: QuizQuestion): { letter: OptionLetter; text: string; explanation: string }[] {
  return [
    { letter: "A", text: q.option_a, explanation: q.explanation_a },
    { letter: "B", text: q.option_b, explanation: q.explanation_b },
    { letter: "C", text: q.option_c, explanation: q.explanation_c },
    { letter: "D", text: q.option_d, explanation: q.explanation_d },
  ]
}

// One quiz, one question at a time: tap an option twice to check it. The
// options turn green (right) and red (your wrong pick), and one panel below
// explains your pick and, if it was wrong, the right answer. Quick checks
// (kind "mini") have no score screen: after the last question the student
// just carries on reading. At the end, "Review answers" steps back through
// every question with the student's pick and the right answer marked.
// Nothing is saved; leaving the page resets it.
function QuizCard({ quiz }: { quiz: QuizWithQuestions }) {
  const questions = quiz.quiz_questions
  const [index, setIndex] = useState(0) // equals questions.length once finished
  const [picked, setPicked] = useState<OptionLetter | null>(null)
  const [checked, setChecked] = useState(false)
  // The letter the student picked for each answered question, in order.
  const [answers, setAnswers] = useState<OptionLetter[]>([])
  // Which question the review is showing, or null when not reviewing.
  const [reviewing, setReviewing] = useState<number | null>(null)
  // After a review, the last question is shown again: don't replay its shake.
  const [hasReviewed, setHasReviewed] = useState(false)

  const { title } = TITLES[quiz.kind]
  // A quick check inside the notes (after_heading) tests what was just read.
  const hint = quiz.after_heading ? "A few questions on what you've just read, then carry on." : TITLES[quiz.kind].hint
  const results = answers.map((letter, i) => letter === questions[i].correct_option)
  const finished = index >= questions.length
  const allAnswered = answers.length === questions.length
  const score = results.filter(Boolean).length
  const current = questions[index]
  const isLast = index === questions.length - 1
  const isQuickCheck = quiz.kind === "mini"

  // First tap picks an option; a second tap on the same option checks it.
  // A double-click is just two taps, so it works with a mouse too.
  function tapOption(letter: OptionLetter) {
    if (checked) return
    if (picked !== letter) {
      setPicked(letter)
      return
    }
    setChecked(true)
    setAnswers([...answers, letter])
  }
  function goTo(nextIndex: number) {
    setIndex(nextIndex)
    setPicked(null)
    setChecked(false)
  }
  function restart() {
    goTo(0)
    setAnswers([])
    setReviewing(null)
    setHasReviewed(false)
  }

  const reviewButton = (
    <button
      onClick={() => {
        setReviewing(0)
        setHasReviewed(true)
      }}
      className="quiz-btn quiz-btn-quiet"
    >
      <ListChecks size={15} /> Review answers
    </button>
  )

  return (
    <section aria-label={title} className="paper relative px-5 py-6 sm:px-9 sm:py-8">
      <div className="flex items-start justify-between gap-3">
        <div>
          <p className="text-[0.6875rem] font-semibold tracking-[0.12em] text-amber-700 uppercase">{title}</p>
          <p className="mt-1 text-sm text-primary/50">{hint}</p>
        </div>
        {(reviewing !== null || !finished) && (
          <span className="shrink-0 rounded-md bg-primary/[0.05] px-2 py-0.5 text-xs font-semibold text-primary/60 tabular-nums">
            {(reviewing ?? index) + 1} / {questions.length}
          </span>
        )}
      </div>

      {/* One segment per question: green right, red wrong, orange = the one
          on show. While reviewing, each segment is a button to its question. */}
      {questions.length > 1 && (
        <div className="mt-5 flex gap-1" aria-hidden={reviewing === null}>
          {questions.map((q, i) => {
            const colour = i < results.length ? (results[i] ? "bg-emerald-500" : "bg-rose-500") : "bg-primary/[0.08]"
            if (reviewing !== null) {
              return (
                <button
                  key={q.id}
                  type="button"
                  onClick={() => setReviewing(i)}
                  aria-label={`Question ${i + 1}, ${results[i] ? "right" : "wrong"}`}
                  aria-current={i === reviewing}
                  className={`h-1 flex-1 rounded-full transition-all duration-300 ${colour} ${i === reviewing ? "scale-y-[2]" : "opacity-50 hover:opacity-100"}`}
                />
              )
            }
            return (
              <span
                key={q.id}
                className={`h-1 flex-1 rounded-full transition-colors duration-300 ${
                  i < results.length ? colour : i === index ? "bg-accent" : "bg-primary/[0.08]"
                }`}
              />
            )
          })}
        </div>
      )}

      {reviewing !== null ? (
        <Review
          key={reviewing}
          question={questions[reviewing]}
          picked={answers[reviewing]}
          position={reviewing}
          total={questions.length}
          onMove={setReviewing}
          onClose={() => setReviewing(null)}
        />
      ) : finished ? (
        <div className="fade-in relative mt-6 rounded-2xl border border-primary/[0.07] bg-cream/60 px-5 py-8 text-center">
          {score === questions.length && <Confetti pieces={26} spread={130} />}
          <p className="text-[0.6875rem] font-semibold tracking-[0.12em] text-primary/40 uppercase">Your score</p>
          <p className="mt-2 text-5xl font-light tracking-[-0.04em] tabular-nums">
            {score}<span className="text-primary/25">/{questions.length}</span>
          </p>
          <p className="mx-auto mt-3 max-w-sm text-sm text-primary/60">
            {score === questions.length
              ? "Everything right. Well done!"
              : score >= questions.length / 2
                ? "Good effort. Review the ones you missed, then try again."
                : "Go back over the parts above, then have another go. You'll get there."}
          </p>
          <div className="mt-6 flex flex-wrap justify-center gap-2">
            {reviewButton}
            <button onClick={restart} className="quiz-btn quiz-btn-main">
              <RotateCcw size={15} /> Try again
            </button>
          </div>
        </div>
      ) : (
        // key={index}: each new question fades in fresh.
        <div key={index} className="fade-in">
          <div className="quiz-question mt-6"><Markdown>{current.question}</Markdown></div>
          <div className="mt-5 grid gap-2.5">
            {optionsOf(current).map((option) => (
              <Option
                key={option.letter}
                letter={option.letter}
                text={option.text}
                picked={picked === option.letter}
                correct={current.correct_option === option.letter}
                checked={checked}
                still={hasReviewed}
                onTap={() => tapOption(option.letter)}
              />
            ))}
          </div>
          {/* aria-live: screen readers announce the feedback when it appears */}
          <div aria-live="polite">
            {checked && <Feedback question={current} picked={picked!} praise={PRAISE[index % PRAISE.length]} />}
          </div>
          <div className="mt-5 flex flex-wrap items-center justify-end gap-3">
            {!checked ? (
              <p className="mr-auto text-xs text-primary/45">
                {picked === null ? "Tap an answer twice to check it." : "Tap it again to check."}
              </p>
            ) : isLast && isQuickCheck && allAnswered ? (
              // No score screen for quick checks: the dots above already
              // show how it went, and the Continue button is just below.
              <>
                <p className="mr-auto text-sm text-primary/55">Quick check done. Carry on with the notes.</p>
                {reviewButton}
              </>
            ) : (
              <button onClick={() => goTo(index + 1)} className="quiz-btn quiz-btn-main">
                {isLast ? "See my score" : "Next question"} <ChevronRight size={15} />
              </button>
            )}
          </div>
        </div>
      )}
    </section>
  )
}

type ReviewProps = {
  question: QuizQuestion
  picked: OptionLetter
  position: number
  total: number
  onMove: (position: number) => void
  onClose: () => void
}

// One answered question, shown again: the student's pick and the right
// answer marked, the explanation panel below, and buttons to move through.
function Review({ question, picked, position, total, onMove, onClose }: ReviewProps) {
  const isLast = position === total - 1
  return (
    <div className="fade-in">
      <p className="mt-6 text-[0.6875rem] font-semibold tracking-[0.12em] text-primary/40 uppercase">Reviewing your answers</p>
      <div className="quiz-question mt-2"><Markdown>{question.question}</Markdown></div>
      <div className="mt-5 grid gap-2.5">
        {optionsOf(question).map((option) => (
          <Option
            key={option.letter}
            letter={option.letter}
            text={option.text}
            picked={picked === option.letter}
            correct={question.correct_option === option.letter}
            checked
            still
            onTap={() => {}}
          />
        ))}
      </div>
      <Feedback question={question} picked={picked} praise="Correct" />
      <div className="mt-5 flex flex-wrap items-center justify-between gap-3">
        <button onClick={() => onMove(position - 1)} disabled={position === 0} className="quiz-btn quiz-btn-quiet disabled:invisible">
          <ChevronLeft size={15} /> Previous
        </button>
        <button onClick={() => (isLast ? onClose() : onMove(position + 1))} className="quiz-btn quiz-btn-main">
          {isLast ? "Done reviewing" : <>Next <ChevronRight size={15} /></>}
        </button>
      </div>
    </div>
  )
}

// The explanations start with "Correct." in the data; the panel already
// says that in its heading, so it is trimmed here.
const withoutCorrect = (text: string) => text.replace(/^Correct[.!]\s*/, "")

// The panel under the options after checking. Wrong: why your pick is wrong,
// then the right option and why. Right: why it's right.
function Feedback({ question, picked, praise }: { question: QuizQuestion; picked: OptionLetter; praise: string }) {
  const options = optionsOf(question)
  const yours = options.find((o) => o.letter === picked)!
  const answer = options.find((o) => o.letter === question.correct_option)!
  const right = picked === question.correct_option

  return (
    <div className={`fade-in relative mt-4 rounded-2xl border p-4 text-sm leading-relaxed sm:p-5 ${right ? "border-emerald-200/80 bg-emerald-50/50" : "border-rose-200/80 bg-rose-50/50"}`}>
      <p className={`relative flex items-center gap-2 font-semibold ${right ? "text-emerald-700" : "text-rose-700"}`}>
        {right ? <CircleCheck size={17} aria-hidden="true" /> : <CircleX size={17} aria-hidden="true" />}
        {right ? praise : "Not quite"}
      </p>
      <div className="mt-1.5 text-primary/75">
        <Markdown inline>{withoutCorrect(yours.explanation)}</Markdown>
      </div>
      {!right && (
        <div className="mt-4 border-t border-primary/[0.08] pt-4">
          <p className="text-[0.6875rem] font-semibold tracking-[0.12em] text-emerald-700 uppercase">
            The answer is {answer.letter}
          </p>
          <div className="mt-1.5 text-primary/75">
            <Markdown inline>{withoutCorrect(answer.explanation)}</Markdown>
          </div>
        </div>
      )}
    </div>
  )
}

type OptionProps = {
  letter: OptionLetter
  text: string
  picked: boolean
  correct: boolean
  checked: boolean
  still?: boolean // in review: show the colours without the pop and shake
  onTap: () => void
}

// One option. After checking: the right one turns green, your wrong pick
// turns red, and the other two fade back.
function Option({ letter, text, picked, correct, checked, still = false, onTap }: OptionProps) {
  let box = picked
    ? "border-primary bg-primary/[0.025] shadow-[0_0_0_3px_rgb(30_27_75/0.06)]"
    : "border-primary/[0.1] bg-white hover:border-primary/25 hover:bg-cream/40"
  let badge = picked ? "border-primary bg-primary text-white" : "border-primary/15 text-primary/55"
  let motion = ""
  if (checked) {
    if (correct) {
      box = "border-emerald-500/70 bg-emerald-50/70 text-emerald-950"
      badge = "border-emerald-600 bg-emerald-600 text-white"
      motion = still ? "" : "quiz-pop"
    } else if (picked) {
      box = "border-rose-400/80 bg-rose-50/70 text-rose-950"
      badge = "border-rose-500 bg-rose-500 text-white"
      motion = still ? "" : "quiz-shake"
    } else {
      box = "border-primary/[0.07] bg-white opacity-45"
      badge = "border-primary/10 text-primary/40"
    }
  }

  return (
    <button
      type="button"
      onClick={onTap}
      disabled={checked}
      aria-pressed={picked}
      // touch-manipulation: a quick double-tap is two taps, not a zoom.
      className={`press touch-manipulation flex items-center gap-3.5 rounded-2xl border px-4 py-3.5 text-left text-[0.9375rem] leading-snug transition-[background-color,border-color,box-shadow,opacity] ${box} ${motion}`}
    >
      <span className={`grid h-7 w-7 shrink-0 place-items-center rounded-lg border text-xs font-semibold tabular-nums transition-colors ${badge}`}>
        {checked && correct ? (
          <Check size={14} strokeWidth={3} aria-label="Correct answer" />
        ) : checked && picked ? (
          <X size={14} strokeWidth={3} aria-label="Your answer" />
        ) : (
          letter
        )}
      </span>
      <span className="min-w-0 flex-1">
        <Markdown inline>{text}</Markdown>
      </span>
    </button>
  )
}

export default QuizCard
