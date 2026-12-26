import { useState } from "react"
import { Check, ChevronLeft, ChevronRight, CircleCheck, CircleX, ListChecks, RotateCcw, Sparkles, X } from "lucide-react"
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

  const { title, hint } = TITLES[quiz.kind]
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
      className="press inline-flex items-center gap-2 rounded-full border border-primary/20 bg-white px-5 py-2 text-sm font-semibold hover:border-primary/50"
    >
      <ListChecks size={16} /> Review answers
    </button>
  )

  return (
    <section aria-label={title} className="relative rounded-3xl border border-primary/10 bg-white p-5 shadow-sm sm:p-6">
      <div className="flex items-start justify-between gap-3">
        <div>
          <h2 className="flex items-center gap-2 text-lg font-bold">
            <Sparkles size={20} className="shrink-0 text-accent" /> {title}
          </h2>
          <p className="mt-1 text-sm text-primary/60">{hint}</p>
        </div>
        {reviewing !== null ? (
          <span className="shrink-0 text-sm text-primary/60">{reviewing + 1} of {questions.length}</span>
        ) : (
          !finished && <span className="shrink-0 text-sm text-primary/60">{index + 1} of {questions.length}</span>
        )}
      </div>

      {/* One dot per question: green right, red wrong, wide = the one on show.
          While reviewing, each dot is a button that jumps to its question. */}
      {questions.length > 1 && (
        <div className="mt-3 flex flex-wrap gap-1.5" aria-hidden={reviewing === null}>
          {questions.map((q, i) => {
            const colour = i < results.length ? (results[i] ? "bg-green-600" : "bg-red-500") : "bg-primary/15"
            if (reviewing !== null) {
              return (
                <button
                  key={q.id}
                  type="button"
                  onClick={() => setReviewing(i)}
                  aria-label={`Question ${i + 1}, ${results[i] ? "right" : "wrong"}`}
                  aria-current={i === reviewing}
                  className={`h-2 rounded-full transition-all duration-300 ${colour} ${i === reviewing ? "w-5" : "w-2 opacity-60 hover:opacity-100"}`}
                />
              )
            }
            return (
              <span
                key={q.id}
                className={`h-2 rounded-full transition-all duration-300 ${
                  i < results.length ? `dot-pop w-2 ${colour}` : i === index ? "w-5 bg-accent" : "w-2 bg-primary/15"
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
        <div className="fade-in relative mt-5 rounded-2xl bg-accent-soft p-5 text-center">
          {score === questions.length && <Confetti pieces={26} spread={130} />}
          <p className="text-3xl font-extrabold">{score} / {questions.length}</p>
          <p className="mt-1 text-sm text-primary/70">
            {score === questions.length
              ? "Everything right. Well done!"
              : score >= questions.length / 2
                ? "Good effort. Review the ones you missed, then try again."
                : "Go back over the parts above, then have another go. You'll get there."}
          </p>
          <div className="mt-4 flex flex-wrap justify-center gap-2">
            {reviewButton}
            <button
              onClick={restart}
              className="press inline-flex items-center gap-2 rounded-full bg-primary px-5 py-2 text-sm font-semibold text-white hover:bg-primary-hover"
            >
              <RotateCcw size={16} /> Try again
            </button>
          </div>
        </div>
      ) : (
        // key={index}: each new question fades in fresh.
        <div key={index} className="fade-in">
          <div className="mt-5 font-semibold"><Markdown>{current.question}</Markdown></div>
          <div className="mt-4 grid gap-2">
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
          <div className="mt-4 flex flex-wrap items-center justify-end gap-3">
            {!checked ? (
              <p className="mr-auto text-sm text-primary/60">
                {picked === null ? "Tap an answer twice to check it." : "Tap it again to check."}
              </p>
            ) : isLast && isQuickCheck && allAnswered ? (
              // No score screen for quick checks: the dots above already
              // show how it went, and the Continue button is just below.
              <>
                <p className="mr-auto text-sm text-primary/60">Quick check done. Carry on with the notes.</p>
                {reviewButton}
              </>
            ) : (
              <button
                onClick={() => goTo(index + 1)}
                className="press rounded-full bg-primary px-5 py-2 text-sm font-semibold text-white hover:bg-primary-hover"
              >
                {isLast ? "See my score" : "Next question"}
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
      <p className="mt-5 text-xs font-semibold uppercase tracking-wide text-primary/50">Reviewing your answers</p>
      <div className="mt-1 font-semibold"><Markdown>{question.question}</Markdown></div>
      <div className="mt-4 grid gap-2">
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
      <div className="mt-4 flex flex-wrap items-center justify-between gap-3">
        <button
          onClick={() => onMove(position - 1)}
          disabled={position === 0}
          className="press inline-flex items-center gap-1 rounded-full border border-primary/20 px-4 py-2 text-sm font-semibold hover:border-primary/50 disabled:invisible"
        >
          <ChevronLeft size={16} /> Previous
        </button>
        <button
          onClick={() => (isLast ? onClose() : onMove(position + 1))}
          className="press inline-flex items-center gap-1 rounded-full bg-primary px-5 py-2 text-sm font-semibold text-white hover:bg-primary-hover"
        >
          {isLast ? "Done reviewing" : <>Next <ChevronRight size={16} /></>}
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
    <div
      className={`fade-in relative mt-4 rounded-r-xl border-l-4 bg-primary/[0.04] p-4 text-sm ${
        right ? "border-green-600" : "border-red-500"
      }`}
    >
      <p className={`relative flex items-center gap-2 text-base font-bold ${right ? "text-green-700" : "text-red-700"}`}>
        {right ? <CircleCheck size={20} aria-hidden="true" /> : <CircleX size={20} aria-hidden="true" />}
        {right ? praise : "Incorrect"}
      </p>
      <div className="mt-2 text-primary/80">
        <Markdown inline>{withoutCorrect(yours.explanation)}</Markdown>
      </div>
      {!right && (
        <div className="mt-3 border-t border-primary/10 pt-3">
          <p className="text-xs font-semibold uppercase tracking-wide text-primary/50">
            Correct answer · Option {answer.letter}
          </p>
          <div className="mt-1 text-primary/80">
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
  let box = picked ? "border-primary bg-accent-soft" : "border-primary/15 hover:border-primary/40"
  let badge = picked ? "border-primary bg-primary text-white" : "border-primary/30"
  let motion = ""
  if (checked) {
    if (correct) {
      box = "border-green-600 bg-green-50 text-green-700"
      badge = "border-green-600 bg-green-600 text-white"
      motion = still ? "" : "quiz-pop"
    } else if (picked) {
      box = "border-red-500 bg-red-50 text-red-700"
      badge = "border-red-500 bg-red-500 text-white"
      motion = still ? "" : "quiz-shake"
    } else {
      box = "border-primary/10 opacity-50"
      badge = "border-primary/20 text-primary/50"
    }
  }

  return (
    <button
      type="button"
      onClick={onTap}
      disabled={checked}
      aria-pressed={picked}
      // touch-manipulation: a quick double-tap is two taps, not a zoom.
      className={`press touch-manipulation flex items-center gap-3 rounded-xl border p-3 text-left text-sm transition-colors ${box} ${motion}`}
    >
      <span className={`grid h-6 w-6 shrink-0 place-items-center rounded-full border text-xs font-bold transition-colors ${badge}`}>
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
