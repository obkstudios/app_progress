import { useState } from "react"
import { Check, RotateCcw, Sparkles, X } from "lucide-react"
import type { QuizWithQuestions } from "../lib/topics"
import type { OptionLetter, QuizKind, QuizQuestion } from "../types/database"
import Markdown from "./Markdown"

const TITLES: Record<QuizKind, { title: string; hint: string }> = {
  mini: { title: "Quick quiz", hint: "Check you followed this topic." },
  checkpoint: { title: "Checkpoint quiz", hint: "Make sure this topic has sunk in before you move on." },
  cumulative: { title: "Mixed quiz", hint: "Questions from this topic and the ones before it." },
  final: { title: "Final quiz", hint: "Questions from the whole lecture." },
}

// The database keeps the four options in separate columns; the page wants a list.
function optionsOf(q: QuizQuestion): { letter: OptionLetter; text: string; explanation: string }[] {
  return [
    { letter: "A", text: q.option_a, explanation: q.explanation_a },
    { letter: "B", text: q.option_b, explanation: q.explanation_b },
    { letter: "C", text: q.option_c, explanation: q.explanation_c },
    { letter: "D", text: q.option_d, explanation: q.explanation_d },
  ]
}

// One quiz, one question at a time: pick an option, check it, read why each
// option is right or wrong, go on. Nothing is saved; leaving the page resets it.
function QuizCard({ quiz }: { quiz: QuizWithQuestions }) {
  const questions = quiz.quiz_questions
  const [index, setIndex] = useState(0) // equals questions.length once finished
  const [picked, setPicked] = useState<OptionLetter | null>(null)
  const [checked, setChecked] = useState(false)
  const [score, setScore] = useState(0)

  const { title, hint } = TITLES[quiz.kind]
  const finished = index >= questions.length

  function checkAnswer() {
    setChecked(true)
    if (picked === questions[index].correct_option) setScore(score + 1)
  }
  function goTo(nextIndex: number) {
    setIndex(nextIndex)
    setPicked(null)
    setChecked(false)
  }
  function restart() {
    goTo(0)
    setScore(0)
  }

  return (
    <section aria-label={title} className="rounded-3xl border border-primary/10 bg-white p-5 shadow-sm sm:p-6">
      <div className="flex items-start justify-between gap-3">
        <div>
          <h2 className="flex items-center gap-2 text-lg font-bold">
            <Sparkles size={20} className="shrink-0 text-accent" /> {title}
          </h2>
          <p className="mt-1 text-sm text-primary/60">{hint}</p>
        </div>
        {!finished && (
          <span className="shrink-0 text-sm text-primary/60">{index + 1} of {questions.length}</span>
        )}
      </div>

      {finished ? (
        <div className="mt-5 rounded-2xl bg-accent-soft p-5 text-center">
          <p className="text-2xl font-extrabold">{score} / {questions.length}</p>
          <p className="mt-1 text-sm text-primary/70">
            {score === questions.length ? "Everything right. Well done!" : "Read the topic again and have another go."}
          </p>
          <button
            onClick={restart}
            className="mt-4 inline-flex items-center gap-2 rounded-full bg-primary px-5 py-2 text-sm font-semibold text-white hover:bg-primary-hover"
          >
            <RotateCcw size={16} /> Try again
          </button>
        </div>
      ) : (
        <>
          <div className="mt-5 font-semibold"><Markdown>{questions[index].question}</Markdown></div>
          <div className="mt-4 grid gap-2">
            {optionsOf(questions[index]).map((option) => (
              <Option
                key={option.letter}
                {...option}
                picked={picked === option.letter}
                correct={questions[index].correct_option === option.letter}
                checked={checked}
                onPick={() => setPicked(option.letter)}
              />
            ))}
          </div>
          {/* aria-live: screen readers announce the result when it appears */}
          <div aria-live="polite" className="mt-4 flex flex-wrap items-center justify-between gap-3">
            {checked ? (
              <>
                <p className={`text-sm font-semibold ${picked === questions[index].correct_option ? "text-green-700" : "text-red-700"}`}>
                  {picked === questions[index].correct_option
                    ? "Correct!"
                    : `Not quite. The answer is ${questions[index].correct_option}.`}
                </p>
                <button
                  onClick={() => goTo(index + 1)}
                  className="rounded-full bg-primary px-5 py-2 text-sm font-semibold text-white hover:bg-primary-hover"
                >
                  {index === questions.length - 1 ? "See my score" : "Next question"}
                </button>
              </>
            ) : (
              <button
                onClick={checkAnswer}
                disabled={picked === null}
                className="rounded-full bg-primary px-5 py-2 text-sm font-semibold text-white hover:bg-primary-hover disabled:opacity-40"
              >
                Check answer
              </button>
            )}
          </div>
        </>
      )}
    </section>
  )
}

type OptionProps = {
  letter: OptionLetter
  text: string
  explanation: string
  picked: boolean
  correct: boolean
  checked: boolean
  onPick: () => void
}

// One option. After checking, every option shows its own explanation.
function Option({ letter, text, explanation, picked, correct, checked, onPick }: OptionProps) {
  let look = picked ? "border-primary bg-accent-soft" : "border-primary/15 hover:border-primary/40"
  if (checked) {
    look = correct ? "border-green-600 bg-green-50" : picked ? "border-red-500 bg-red-50" : "border-primary/10"
  }

  return (
    <button
      type="button"
      onClick={onPick}
      disabled={checked}
      aria-pressed={picked}
      className={`flex items-start gap-3 rounded-2xl border p-3 text-left text-sm transition-colors ${look}`}
    >
      <span className="grid h-6 w-6 shrink-0 place-items-center rounded-full border border-primary/30 text-xs font-bold">
        {checked && correct ? (
          <Check size={14} aria-label="Correct answer" />
        ) : checked && picked ? (
          <X size={14} aria-label="Your answer" />
        ) : (
          letter
        )}
      </span>
      <span className="min-w-0 flex-1 pt-0.5">
        <Markdown inline>{text}</Markdown>
        {checked && explanation && (
          <span className="mt-1.5 block text-primary/70"><Markdown inline>{explanation}</Markdown></span>
        )}
      </span>
    </button>
  )
}

export default QuizCard
