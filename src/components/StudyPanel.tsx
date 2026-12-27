import { ArrowRight } from "lucide-react"
import Markdown from "./Markdown"

// The column on the right of a topic page, on big screens only (xl, 1280px+).
// It keeps the useful things in view while you read:
//   - the key takeaways (on smaller screens they appear once, above part 1)
//   - the next step
// It stays in place while the notes scroll ("sticky"). How far through the
// topic you are sits above it, in the step bar (StudyProgress below).

type Props = {
  takeaways: string[]
  next: { label: string; hint: string } | null
  onNext: () => void
}

function StudyPanel({ takeaways, next, onNext }: Props) {
  return (
    <aside aria-label="Study panel" className="no-scrollbar sticky top-[var(--sheet-bar,4.25rem)] max-h-[calc(100dvh-var(--sheet-bar,4.25rem)-1.75rem)] divide-y divide-primary/[0.06] overflow-y-auto overscroll-contain px-6 pb-6">
      {takeaways.length > 0 && (
        <section className="pt-7 pb-6">
          <p className="text-[0.6875rem] font-semibold tracking-[0.12em] text-primary/40 uppercase">Key takeaways</p>
          <ol className="mt-3 space-y-3">
            {takeaways.map((takeaway, i) => (
              <li key={i} className="flex gap-2.5 text-[0.8125rem] leading-relaxed text-primary/75">
                <span className="mt-[0.2rem] grid h-4 w-4 shrink-0 place-items-center rounded-full bg-accent-soft text-[0.625rem] font-bold text-amber-800 tabular-nums">
                  {i + 1}
                </span>
                <span className="min-w-0 [&_strong]:font-semibold [&_strong]:text-primary"><Markdown inline>{takeaway}</Markdown></span>
              </li>
            ))}
          </ol>
        </section>
      )}

      {next && (
        <section className="py-4">
        <button type="button" onClick={onNext} className="group -mx-3 flex w-[calc(100%+1.5rem)] items-center gap-3 rounded-2xl p-3 text-left transition-colors hover:bg-white">
          <span className="min-w-0 flex-1">
            <span className="block text-[0.6875rem] font-semibold tracking-[0.12em] text-primary/40 uppercase">Up next</span>
            <span className="mt-1 block text-sm leading-snug font-semibold"><Markdown inline>{next.label}</Markdown></span>
            <span className="block text-xs text-primary/50">{next.hint}</span>
          </span>
          <span className="grid h-8 w-8 shrink-0 place-items-center rounded-full bg-primary text-white transition-transform group-hover:translate-x-0.5">
            <ArrowRight size={15} />
          </span>
        </button>
        </section>
      )}
    </aside>
  )
}

// The top-right cell of the step bar (xl+): a small ring, the step and the
// time left.
export function StudyProgress({ percent, minutesLeft, stepNumber, stepCount }: { percent: number; minutesLeft: number; stepNumber: number; stepCount: number }) {
  return (
    <div className="flex min-w-0 items-center gap-3">
      <ProgressRing percent={percent} />
      <p className="min-w-0 text-[0.8125rem] leading-tight">
        <span className="block font-semibold">Step {stepNumber} of {stepCount}</span>
        <span className="block text-xs text-primary/50">{minutesLeft > 0 ? `About ${minutesLeft} min left` : "All notes read"}</span>
      </p>
    </div>
  )
}

// A thin circle that fills clockwise. The SVG draws two circles: a pale
// track, and an orange arc whose visible length is set with
// stroke-dasharray (dash = filled part, gap = the rest).
function ProgressRing({ percent }: { percent: number }) {
  const radius = 16
  const length = 2 * Math.PI * radius
  return (
    <span className="relative grid h-10 w-10 shrink-0 place-items-center">
      <svg viewBox="0 0 40 40" className="absolute inset-0 -rotate-90" aria-hidden="true">
        <circle cx="20" cy="20" r={radius} fill="none" strokeWidth="3" className="stroke-primary/[0.08]" />
        <circle
          cx="20"
          cy="20"
          r={radius}
          fill="none"
          strokeWidth="3"
          strokeLinecap="round"
          strokeDasharray={`${(percent / 100) * length} ${length}`}
          className="stroke-accent transition-[stroke-dasharray] duration-700"
        />
      </svg>
      <span className="text-[0.625rem] font-semibold tabular-nums">{percent}%</span>
    </span>
  )
}

export default StudyPanel
