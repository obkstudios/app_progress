import { useEffect, useState } from "react"
import Markdown from "./Markdown"

// The bar under the header on a topic page, like the segments at the top of
// a WhatsApp or Instagram status:
// - one segment per step; finished steps are full, later ones are empty,
// - the current segment fills up as you scroll down that step,
// - quick checks are drawn as short segments, so parts stand out,
// - tap a segment to jump to that step.

export type BarStep = {
  label: string // shown next to the badge, e.g. the part's heading
  badge: string // e.g. "Part 2/4", "Check", "Quiz"
  minutes: number | null
  small: boolean
}
type Props = { steps: BarStep[]; current: number; onSelect: (index: number) => void }

function StepBar({ steps, current, onSelect }: Props) {
  // How far down the current step you've scrolled, from 0 to 1.
  const [progress, setProgress] = useState(0)

  useEffect(() => {
    let frame = 0
    function measure() {
      frame = 0
      const scrollable = document.documentElement.scrollHeight - window.innerHeight
      // A step shorter than the screen counts as fully read.
      setProgress(scrollable > 40 ? Math.min(1, Math.max(0, window.scrollY / scrollable)) : 1)
    }
    // Measure at most once per frame, however fast the user scrolls.
    function schedule() {
      if (!frame) frame = requestAnimationFrame(measure)
    }
    schedule()
    window.addEventListener("scroll", schedule, { passive: true })
    window.addEventListener("resize", schedule)
    return () => {
      window.removeEventListener("scroll", schedule)
      window.removeEventListener("resize", schedule)
      cancelAnimationFrame(frame)
    }
  }, [current]) // a new step is a new page to measure

  const step = steps[current]

  return (
    <div className="sticky top-14 z-30 -mx-4 -mt-4 border-b border-primary/8 bg-cream/90 px-4 pt-2 pb-1 backdrop-blur-md sm:mx-0 sm:rounded-b-2xl sm:border-x sm:px-5">
      <div className="flex items-center gap-2 text-xs">
        <span className="shrink-0 rounded-full bg-primary px-2 py-0.5 font-bold text-white tabular-nums">{step.badge}</span>
        <span className="min-w-0 flex-1 truncate font-semibold">
          <Markdown inline>{step.label}</Markdown>
        </span>
        {step.minutes !== null && <span className="shrink-0 text-primary/50">{step.minutes} min</span>}
      </div>

      <div className="mt-1 flex gap-1">
        {steps.map((s, i) => (
          // The button is taller than the line it draws, so it's easy to tap.
          <button
            key={i}
            onClick={() => onSelect(i)}
            aria-label={`Go to ${s.badge}: ${s.label}`}
            aria-current={i === current ? "step" : undefined}
            className={`py-1.5 ${s.small ? "w-3 shrink-0" : "flex-1"}`}
          >
            <span className="block h-1.5 overflow-hidden rounded-full bg-primary/12">
              <span
                className={`block h-full origin-left rounded-full transition-transform duration-300 ${s.small ? "bg-primary" : "bg-accent"}`}
                style={{ transform: `scaleX(${i < current ? 1 : i === current ? Math.max(progress, 0.04) : 0})` }}
              />
            </span>
          </button>
        ))}
      </div>
    </div>
  )
}

export default StepBar
