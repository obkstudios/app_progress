import { useEffect, useRef, useState, type ReactNode } from "react"
import { TableOfContents } from "lucide-react"
import Markdown from "./Markdown"
import { SHEET_COLUMNS } from "../lib/layout"

// The bar under the header on a topic page, like the segments at the top of
// a WhatsApp or Instagram status:
// - one segment per step; finished steps are full, later ones are empty,
// - the current segment fills up as you scroll down that step,
// - quick checks are drawn as short segments, so parts stand out,
// - tap a segment to jump to that step,
// - "Contents" opens the list of every step with its name (TopicContents.tsx).
//   Hidden on wide screens, where that list is always shown beside the notes.
//
// On wide screens (lg+) the bar is the top strip of the topic "sheet": it
// spans every column, using the same column widths as the page below
// (SHEET_COLUMNS), with `lead` above the contents and `trail` above the
// study column, so the dividing lines run straight down the whole screen.


export type BarStep = {
  label: string // shown next to the badge, e.g. the part's heading
  badge: string // e.g. "Part 2/4", "Check", "Quiz"
  minutes: number | null
  small: boolean
}
type Props = {
  steps: BarStep[]
  current: number
  onSelect: (index: number) => void
  onContents: () => void
  lead?: ReactNode // lg+ only: the cell above the contents column
  trail?: ReactNode // xl+ only: the cell above the study column
  below?: ReactNode // an extra row under the segments, e.g. PartJumps
}

function StepBar({ steps, current, onSelect, onContents, lead, trail, below }: Props) {
  const barRef = useRef<HTMLDivElement>(null)

  // Tell the page how tall the bar is (--sheet-bar on the topic sheet), so
  // the sticky side columns start just under it, even when an extra row
  // (`below`) makes it taller.
  useEffect(() => {
    const bar = barRef.current
    const sheet = bar?.closest<HTMLElement>(".topic-sheet")
    if (!bar || !sheet) return
    const observer = new ResizeObserver(() => sheet.style.setProperty("--sheet-bar", `${bar.offsetHeight}px`))
    observer.observe(bar)
    return () => observer.disconnect()
  }, [])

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
    <div ref={barRef} data-stepbar className={`sticky top-14 z-30 -mx-4 -mt-4 bg-cream/85 px-4 pt-2.5 pb-1.5 backdrop-blur-xl sm:mx-0 sm:px-1 md:top-0 lg:col-span-full lg:m-0 lg:grid lg:rounded-t-[1.75rem] lg:border-b lg:border-primary/[0.06] lg:bg-white/80 lg:p-0 ${SHEET_COLUMNS}`}>
      {lead && <div className="hidden min-w-0 items-center border-r border-primary/[0.06] px-6 lg:flex">{lead}</div>}
      <div className="min-w-0 lg:px-10 lg:pt-3.5 lg:pb-2.5 2xl:px-14">
      <div className="flex items-center gap-2.5 text-xs">
        <span className="shrink-0 rounded-md bg-primary/[0.06] px-1.5 py-0.5 font-semibold text-primary/70 tabular-nums">{step.badge}</span>
        <span className="min-w-0 flex-1 truncate font-medium text-primary/80">
          <Markdown inline>{step.label}</Markdown>
        </span>
        {step.minutes !== null && <span className="shrink-0 text-primary/40">{step.minutes} min</span>}
        <button
          type="button"
          onClick={onContents}
          aria-haspopup="dialog"
          className="press -my-1 -mr-1.5 inline-flex shrink-0 lg:hidden items-center gap-1.5 rounded-full px-2.5 py-1.5 font-semibold text-primary/70 transition-colors hover:bg-primary/[0.06] hover:text-primary"
        >
          <TableOfContents size={15} />
          <span className="hidden sm:inline">Contents</span>
          <span className="sr-only sm:hidden">Contents</span>
        </button>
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
            <span className="block h-[3px] overflow-hidden rounded-full bg-primary/[0.08]">
              <span
                className={`block h-full origin-left rounded-full transition-transform duration-300 ${s.small ? "bg-primary/60" : "bg-accent"}`}
                style={{ transform: `scaleX(${i < current ? 1 : i === current ? Math.max(progress, 0.04) : 0})` }}
              />
            </span>
          </button>
        ))}
      </div>
      {below}
      </div>
      {trail && <div className="hidden min-w-0 items-center border-l border-primary/[0.06] px-6 xl:flex">{trail}</div>}
    </div>
  )
}

export default StepBar
