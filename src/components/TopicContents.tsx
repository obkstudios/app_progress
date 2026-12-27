import { useEffect, useRef } from "react"
import { createPortal } from "react-dom"
import { Link } from "react-router-dom"
import { X } from "lucide-react"
import Markdown from "./Markdown"

// The contents of a topic page: every step of this topic (parts, quick
// checks, the final step) and the other topics of the same lecture.
// Tap a row to jump straight there instead of pressing Back many times.
//
// Shown two ways, with the same list (ContentsList):
//   ContentsSidebar  wide screens: always visible, in a column beside the notes
//   ContentsSheet    phones and tablets: no room for a column, so the
//                    "Contents" button in the step bar opens it from the bottom

export type ContentsStep = {
  label: string
  kind: "part" | "check" | "finish"
  meta: string // "4 min read", "5 questions"
}
type ListProps = {
  steps: ContentsStep[]
  current: number
  furthest: number // the furthest step this student has reached (0-based)
  topics: { id: string; title: string; section_order: number }[]
  topicId: string
  onSelect: (index: number) => void
  onNavigate?: () => void // called after any tap, e.g. to close the sheet
}

function ContentsList({ steps, current, furthest, topics, topicId, onSelect, onNavigate }: ListProps) {
  const currentRef = useRef<HTMLButtonElement>(null)

  // Keep the step you're on in view inside the scrolling list. Only the list
  // scrolls (not the whole page), so this never moves the notes.
  useEffect(() => {
    const row = currentRef.current
    const box = row?.closest<HTMLElement>("[data-contents-scroll]")
    if (!row || !box) return
    const r = row.getBoundingClientRect()
    const b = box.getBoundingClientRect()
    if (r.top < b.top || r.bottom > b.bottom) box.scrollTop += r.top - b.top - b.height / 2 + r.height / 2
  }, [current])

  return (
    <>
      {/* A timeline: one thin line down the left, a marker per step on it. */}
      <ol className="relative">
        <span aria-hidden="true" className="absolute top-4 bottom-4 left-[0.9375rem] w-px bg-primary/[0.09]" />
        {steps.map((step, i) => {
          const here = i === current
          const done = i < furthest && !here
          return (
            <li key={i} className="relative">
              <button
                ref={here ? currentRef : undefined}
                type="button"
                onClick={() => {
                  onSelect(i)
                  onNavigate?.()
                }}
                aria-current={here ? "step" : undefined}
                className={`group flex w-full items-start gap-3 rounded-xl py-2 pr-2.5 pl-1 text-left transition-colors ${
                  here ? "bg-white shadow-[0_1px_2px_rgb(30_27_75/0.06)] ring-1 ring-primary/[0.07]" : "hover:bg-primary/[0.035]"
                }`}
              >
                <StepMark kind={step.kind} here={here} done={done} />
                <span className="min-w-0 flex-1">
                  <span
                    className={`block text-[0.8125rem] leading-snug ${
                      here ? "font-semibold text-primary" : done ? "text-primary/50" : "text-primary/75 group-hover:text-primary"
                    } ${step.kind === "check" ? "italic" : ""}`}
                  >
                    <Markdown inline>{step.label}</Markdown>
                  </span>
                  <span className={`mt-0.5 block text-[0.6875rem] ${here ? "text-amber-700" : "text-primary/40"}`}>
                    {here ? "Reading now · " : done ? "Read · " : ""}
                    {step.meta}
                  </span>
                </span>
              </button>
            </li>
          )
        })}
      </ol>

      {topics.length > 1 && (
        <>
          <p className="mt-7 mb-2 px-1 text-[0.6875rem] font-semibold tracking-[0.12em] text-primary/40 uppercase">This lecture</p>
          <ul>
            {topics.map((t) => {
              const here = t.id === topicId
              const number = String(t.section_order).padStart(2, "0")
              return (
                <li key={t.id}>
                  {here ? (
                    <span className="flex gap-3 rounded-xl px-1 py-1.5 text-[0.8125rem] leading-snug">
                      <span className="w-7 shrink-0 pt-px text-center text-[0.6875rem] font-semibold text-amber-700 tabular-nums">{number}</span>
                      <span className="min-w-0 flex-1 font-semibold">{t.title}</span>
                    </span>
                  ) : (
                    <Link
                      to={`/topics/${t.id}`}
                      onClick={onNavigate}
                      className="group flex gap-3 rounded-xl px-1 py-1.5 text-[0.8125rem] leading-snug text-primary/65 transition-colors hover:bg-primary/[0.035] hover:text-primary"
                    >
                      <span className="w-7 shrink-0 pt-px text-center text-[0.6875rem] font-semibold text-primary/35 tabular-nums">{number}</span>
                      <span className="min-w-0 flex-1">{t.title}</span>
                    </Link>
                  )}
                </li>
              )
            })}
          </ul>
        </>
      )}
    </>
  )
}

// Wide screens: a column beside the notes that stays in place while the
// notes scroll ("sticky"). If the list is longer than the screen, only the
// list scrolls.
export function ContentsSidebar(props: ListProps & { topicTitle: string }) {
  const { topicTitle, ...list } = props
  return (
    <nav aria-label="Contents of this topic" className="sticky top-[var(--sheet-bar,4.25rem)] flex max-h-[calc(100dvh-var(--sheet-bar,4.25rem)-1.75rem)] flex-col px-5 2xl:px-6">
      <div className="px-1 pt-7 pb-4">
        <p className="text-[0.6875rem] font-semibold tracking-[0.12em] text-primary/40 uppercase">In this topic</p>
        <p className="mt-1.5 text-[0.9375rem] leading-snug font-semibold tracking-[-0.01em]">
          <Markdown inline>{topicTitle}</Markdown>
        </p>
      </div>
      <div data-contents-scroll className="no-scrollbar -mr-3 min-h-0 overflow-y-auto overscroll-contain pr-3 pb-6">
        <ContentsList {...list} />
      </div>
    </nav>
  )
}

// Phones and tablets: rises from the bottom like the "Add materials" sheet;
// on medium screens it is a centred dialog (the .sheet-panel styles in index.css).
export function ContentsSheet(props: ListProps & { courseCode: string; topicTitle: string; onClose: () => void }) {
  const { courseCode, topicTitle, onClose, ...list } = props
  const closeRef = useRef<HTMLButtonElement>(null)

  // While open: Escape closes it, focus starts on the close button, and the
  // page behind can't scroll.
  useEffect(() => {
    closeRef.current?.focus()
    const before = document.body.style.overflow
    document.body.style.overflow = "hidden"
    const onKey = (e: KeyboardEvent) => e.key === "Escape" && onClose()
    window.addEventListener("keydown", onKey)
    return () => {
      document.body.style.overflow = before
      window.removeEventListener("keydown", onKey)
    }
  }, [onClose])

  return createPortal(
    <div className="fixed inset-0 z-50 flex items-end justify-center sm:items-center sm:p-6 lg:hidden">
      <div aria-hidden="true" onClick={onClose} className="sheet-backdrop absolute inset-0 bg-primary/40 backdrop-blur-[2px]" />
      <div
        role="dialog"
        aria-modal="true"
        aria-labelledby="contents-title"
        className="sheet-panel relative flex max-h-[85dvh] w-full max-w-lg flex-col rounded-t-[1.75rem] bg-white shadow-[var(--shadow-pop)] sm:rounded-[1.75rem]"
      >
        <div className="px-5 pt-4 sm:px-6 sm:pt-6">
          <span aria-hidden="true" className="mx-auto -mt-1 mb-4 block h-1 w-10 rounded-full bg-primary/15 sm:hidden" />
          <div className="flex items-start justify-between gap-4">
            <div className="min-w-0">
              <p className="eyebrow text-amber-700">{courseCode} · Contents</p>
              <h2 id="contents-title" className="mt-0.5 text-xl leading-tight font-extrabold">
                <Markdown inline>{topicTitle}</Markdown>
              </h2>
            </div>
            <button ref={closeRef} type="button" onClick={onClose} aria-label="Close" className="grid h-9 w-9 shrink-0 place-items-center rounded-full text-primary/50 hover:bg-primary/5 hover:text-primary">
              <X size={18} />
            </button>
          </div>
        </div>
        {/* Only this part scrolls, so the title and close button stay put. */}
        <div data-contents-scroll className="mt-3 overflow-y-auto overscroll-contain px-3 pb-[calc(1rem+env(safe-area-inset-bottom))] sm:px-4 sm:pb-5">
          <ContentsList {...list} onNavigate={onClose} />
        </div>
      </div>
    </div>,
    document.body,
  )
}

// The marker on the timeline. Kept small and quiet on purpose:
//   read       a small solid navy dot
//   reading    an orange dot with a soft halo
//   not yet    a hollow ring
// Quick checks use a small diamond, the final step a square, so the shape
// tells you what kind of step it is without any colour.
function StepMark({ kind, here, done }: { kind: ContentsStep["kind"]; here: boolean; done: boolean }) {
  const shape = kind === "check" ? "h-[0.4375rem] w-[0.4375rem] rotate-45 rounded-[1px]" : kind === "finish" ? "h-2 w-2 rounded-[2px]" : "h-2 w-2 rounded-full"
  const look = here
    ? "bg-accent shadow-[0_0_0_4px_rgb(245_158_11/0.2)]"
    : done
      ? "bg-primary/70"
      : "border-[1.5px] border-primary/25 bg-cream"
  return (
    <span aria-hidden="true" className="relative z-10 grid h-[1.125rem] w-7 shrink-0 place-items-center">
      <span className={`block ${shape} ${look}`} />
    </span>
  )
}
