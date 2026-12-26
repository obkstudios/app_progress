import { useEffect, useMemo, useRef, useState } from "react"
import { Box, ChevronLeft, ChevronRight, Clapperboard, Pause, Play, RotateCcw, SlidersHorizontal } from "lucide-react"
import { buildStates, parseVisual, stateAt, type VisualSpec } from "../../lib/visuals"
import Markdown from "../Markdown"
import Model3D from "./Model3D"
import Scene2D from "./Scene2D"

// One visual inside the notes (see lib/visuals.ts): the picture, a caption
// for the step on show, and buttons (or a slider) to move through the steps.

const prefersReducedMotion = () => window.matchMedia("(prefers-reduced-motion: reduce)").matches

// How long Play waits on a step: long enough to read its caption.
function readingTime(caption: string): number {
  const words = caption.split(/\s+/).length
  return Math.min(7000, Math.max(2400, words * 280))
}

function Visual({ source }: { source: string }) {
  const parsed = useMemo(() => parseVisual(source), [source])
  if (!parsed.ok) {
    // Students see a quiet note; the reason only shows while developing.
    return (
      <div className="visual-broken rounded-2xl border border-dashed border-primary/20 p-4 text-sm text-primary/60">
        This animation couldn't be shown.
        {import.meta.env.DEV && <code className="mt-1 block">{parsed.error}</code>}
      </div>
    )
  }
  return <Player spec={parsed.spec} />
}

function Player({ spec }: { spec: VisualSpec }) {
  const states = useMemo(() => buildStates(spec), [spec])
  const last = spec.steps.length - 1
  // position: where the picture is, as a step number; 1.5 = halfway from 1 to 2.
  const first = spec.start ?? 0 // a slider can open in the middle, e.g. at "0 V"
  const [position, setPosition] = useState(first)
  // target: the step being shown, or being moved to.
  const [target, setTarget] = useState(first)
  const [playing, setPlaying] = useState(false)
  const positionRef = useRef(first)
  const frame = useRef(0)
  const timer = useRef(0)

  function stop() {
    cancelAnimationFrame(frame.current)
    window.clearTimeout(timer.current)
  }
  useEffect(() => stop, []) // stop the animation if the visual leaves the page

  function show(p: number) {
    positionRef.current = p
    setPosition(p)
  }

  // Glide to a step. Passing through several steps plays each one in turn.
  function moveTo(step: number, then?: () => void) {
    stop()
    const goal = Math.min(last, Math.max(0, step))
    setTarget(goal)
    const from = positionRef.current
    if (prefersReducedMotion() || from === goal) {
      show(goal)
      then?.()
      return
    }
    // A slider glides quickly; a step animation takes its time.
    const perStep = spec.control === "slider" ? 450 : (spec.steps[Math.max(goal, Math.ceil(from))]?.ms ?? 1100)
    const duration = Math.min(3000, Math.abs(goal - from) * perStep)
    const start = performance.now()
    const tick = (now: number) => {
      const t = Math.min(1, (now - start) / duration)
      show(from + (goal - from) * t)
      if (t < 1) frame.current = requestAnimationFrame(tick)
      else then?.()
    }
    frame.current = requestAnimationFrame(tick)
  }

  function play() {
    setPlaying(true)
    const go = (step: number) =>
      moveTo(step, () => {
        if (step >= last) {
          setPlaying(false)
          return
        }
        timer.current = window.setTimeout(() => go(step + 1), readingTime(spec.steps[step].caption))
      })
    if (target >= last) {
      show(0) // at the end: start again from the top
      setTarget(0)
      timer.current = window.setTimeout(() => go(1), 600)
    } else {
      go(target + 1)
    }
  }
  function pause() {
    stop()
    setPlaying(false)
  }
  function step(direction: 1 | -1) {
    pause()
    const here = positionRef.current
    moveTo(direction === 1 ? Math.floor(here + 0.001) + 1 : Math.ceil(here - 0.001) - 1)
  }

  const picture = stateAt(spec, states, position)
  const shown = spec.control === "slider" ? Math.round(position) : target
  const caption = spec.steps[shown].caption
  // The caption is markdown (it may hold $maths$); only redraw it when it changes.
  const captionView = useMemo(() => <Markdown inline>{caption}</Markdown>, [caption])

  const Icon = spec.control === "slider" ? SlidersHorizontal : spec.type === "model3d" ? Box : Clapperboard
  const kicker = spec.control === "slider" ? "Try it" : spec.type === "model3d" ? "Turn it around" : "Watch it"

  return (
    <figure className="visual rounded-3xl border border-primary/10 bg-white p-2.5 shadow-sm sm:p-4">
      <div className="flex items-center gap-2 px-1">
        <span className="grid h-7 w-7 shrink-0 place-items-center rounded-full bg-primary text-accent">
          <Icon size={15} aria-hidden="true" />
        </span>
        <div className="min-w-0 leading-tight">
          <p className="text-[11px] font-bold uppercase tracking-wider text-primary/50">{kicker}</p>
          <p className="font-semibold">{spec.title}</p>
        </div>
      </div>

      <div className="visual-stage mt-3 overflow-hidden rounded-2xl bg-cream">
        {spec.type === "scene" ? <Scene2D spec={spec} state={picture} /> : <Model3D spec={spec} state={picture} />}
      </div>

      <figcaption aria-live="polite" className="mt-3 min-h-[3.5rem] px-1 text-[0.95rem] leading-relaxed">
        {captionView}
      </figcaption>

      {spec.control === "slider" ? (
        <div className="mt-3 px-1">
          <label className="text-xs font-semibold text-primary/60">
            {spec.sliderLabel ?? "Drag to change it"}
            <input
              type="range"
              min={0}
              max={last}
              step={0.01}
              value={position}
              aria-valuetext={spec.steps[shown].label}
              onChange={(e) => {
                pause()
                show(Number(e.target.value))
                setTarget(Math.round(Number(e.target.value)))
              }}
              // Let go: settle on the nearest step so its caption matches.
              onPointerUp={() => moveTo(Math.round(positionRef.current))}
              onKeyDown={(e) => {
                const keys: Record<string, number> = { ArrowRight: 1, ArrowUp: 1, ArrowLeft: -1, ArrowDown: -1 }
                if (keys[e.key]) {
                  e.preventDefault()
                  moveTo(shown + keys[e.key])
                }
              }}
              className="visual-slider mt-2 block w-full"
            />
          </label>
          <div className="mt-1 flex justify-between gap-1">
            {spec.steps.map((s, i) => (
              <button
                key={i}
                type="button"
                onClick={() => moveTo(i)}
                className={`press rounded-full px-1.5 py-0.5 text-[11px] font-semibold ${i === shown ? "bg-primary text-white" : "text-primary/60 hover:text-primary"}`}
              >
                {s.label}
              </button>
            ))}
          </div>
        </div>
      ) : (
        <div className="mt-3 flex items-center gap-2 px-1">
          <button type="button" onClick={() => step(-1)} disabled={shown === 0} aria-label="Previous step" className="visual-btn press">
            <ChevronLeft size={18} />
          </button>
          <button
            type="button"
            onClick={playing ? pause : play}
            className="press inline-flex items-center gap-1.5 rounded-full bg-primary px-4 py-2 text-sm font-semibold text-white hover:bg-primary-hover"
          >
            {playing ? <Pause size={15} /> : shown === last ? <RotateCcw size={15} /> : <Play size={15} />}
            {playing ? "Pause" : shown === last ? "Replay" : shown === 0 ? "Play" : "Play on"}
          </button>
          <button type="button" onClick={() => step(1)} disabled={shown === last} aria-label="Next step" className="visual-btn press">
            <ChevronRight size={18} />
          </button>
          {/* One dot per step; tap one to jump there. */}
          <div className="ml-auto flex items-center gap-1">
            {spec.steps.map((_, i) => (
              <button
                key={i}
                type="button"
                onClick={() => {
                  pause()
                  moveTo(i)
                }}
                aria-label={`Step ${i + 1} of ${spec.steps.length}`}
                aria-current={i === shown}
                className={`h-2 rounded-full transition-all duration-300 ${i === shown ? "w-5 bg-accent" : "w-2 bg-primary/20 hover:bg-primary/40"}`}
              />
            ))}
          </div>
        </div>
      )}
    </figure>
  )
}

export default Visual
