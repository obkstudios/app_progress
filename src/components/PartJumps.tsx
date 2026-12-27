import { useEffect, useRef, useState } from "react"
import { headingId } from "../lib/sections"

// "In this part" as one row inside the sticky step bar, so the part's
// subheadings can be reached from anywhere on the page:
// - one line only; if the chips don't fit, the row scrolls sideways
//   (swipe on a phone, or scroll / drag on a laptop),
// - the chip of the subheading you're reading is highlighted, and the row
//   slides so that chip stays in view ("scroll-spy"),
// - tapping a chip scrolls to that subheading, stopping just below the bar.
//
// StepBar.tsx draws it; TopicView.tsx decides which topics use it.

type Props = { items: string[] }

// The chip's label: plain text (no markdown: "1. Relativism" would turn into
// a numbered list), without the leading number, and only the part before a
// colon, so "1. Relativism: right and wrong depend on…" shows as "Relativism".
// The full heading is the chip's tooltip and its screen-reader name.
function plain(text: string) {
  return text.replace(/[*_`$\\]/g, "").trim()
}
function shortLabel(text: string) {
  const withoutNumber = plain(text).replace(/^\d+\.\s+/, "")
  const beforeColon = withoutNumber.split(":")[0].trim()
  return beforeColon.length >= 3 ? beforeColon : withoutNumber
}

function PartJumps({ items }: Props) {
  const rowRef = useRef<HTMLDivElement>(null)
  const [active, setActive] = useState(-1)

  // Where the sticky bar's bottom edge sits once it is stuck: its "top" plus
  // its height. Headings above that line are hidden behind the bar.
  function barBottom() {
    const bar = rowRef.current?.closest<HTMLElement>("[data-stepbar]")
    if (!bar) return 0
    return (parseFloat(getComputedStyle(bar).top) || 0) + bar.offsetHeight
  }
  // The headings of the part on screen. Every step stays on the page (hidden),
  // so only look inside the step that is showing.
  function headings() {
    const step = document.querySelector(".step:not([hidden])")
    return items.map((text) => step?.querySelector<HTMLElement>(`#${CSS.escape(headingId(text))}`) ?? null)
  }

  // Scroll-spy: the active chip is the last heading that has passed under
  // the bar. Measured at most once per frame, however fast you scroll.
  useEffect(() => {
    let frame = 0
    function measure() {
      frame = 0
      const line = barBottom() + 24
      let current = -1
      headings().forEach((el, i) => {
        if (el && el.getBoundingClientRect().top <= line) current = i
      })
      setActive(current)
    }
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
    // headings() and barBottom() only read the page. The list is compared as
    // text, so a new array with the same headings doesn't restart this.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [items.join("\n")])

  // Keep the active chip in view by sliding the row (not the page).
  useEffect(() => {
    const row = rowRef.current
    const chip = row?.querySelectorAll<HTMLElement>("[data-chip]")[active]
    if (!row || !chip) return
    const left = chip.offsetLeft - row.clientWidth / 2 + chip.offsetWidth / 2
    row.scrollTo({ left: Math.max(0, left), behavior: "smooth" })
  }, [active])

  function jump(i: number) {
    const el = headings()[i]
    if (!el) return
    // Measured from the page's layout (offsetTop), not from where it is drawn:
    // headings slide up a little as they appear, and getBoundingClientRect
    // would catch them mid-slide.
    let top = 0
    for (let node: HTMLElement | null = el; node; node = node.offsetParent as HTMLElement | null) top += node.offsetTop
    window.scrollTo({ top: top - barBottom() - 12, behavior: "smooth" })
  }

  return (
    <nav aria-label="In this part" className="relative mt-1.5 -mb-0.5">
      {/* Soft fades at both ends hint that the row scrolls sideways. */}
      <div
        ref={rowRef}
        className="no-scrollbar flex items-center gap-1.5 overflow-x-auto overscroll-x-contain py-1 [mask-image:linear-gradient(to_right,transparent,black_0.75rem,black_calc(100%-1.5rem),transparent)] px-3"
      >
        <span className="mr-0.5 shrink-0 text-[0.625rem] font-semibold tracking-[0.12em] text-primary/35 uppercase">In this part</span>
        {items.map((text, i) => (
          <button
            key={i}
            type="button"
            data-chip
            onClick={() => jump(i)}
            aria-current={i === active ? "location" : undefined}
            title={plain(text)}
            aria-label={plain(text)}
            className={`part-jump shrink-0 max-w-[15rem] truncate text-left ${i === active ? "part-jump-active" : ""}`}
          >
            {shortLabel(text)}
          </button>
        ))}
      </div>
    </nav>
  )
}

export default PartJumps
