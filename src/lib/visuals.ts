// Visuals: step-by-step animations that sit inside the notes.
//
// A visual is written in the notes as a ~~~visual block holding JSON (see
// docs/output-spec.md, "Visuals"). It is DATA, never code: the model that
// writes the notes describes shapes and how they change from step to step,
// and the browser draws and animates them. That keeps it safe (nothing the
// model writes is run) and cheap (no video rendering or storage).
//
// Two kinds:
// - "scene":   2D shapes (circles, boxes, arrows, curves, labels), like manim.
// - "model3d": atoms joined by bonds, drawn in 3D; students drag to turn it.
//
// Each step names the shapes that change and their new values. Moving from
// one step to the next blends every number (position, size, opacity) and
// colour smoothly, which is what makes it an animation.

export const PALETTE: Record<string, string> = {
  navy: "#1e1b4b",
  orange: "#f59e0b",
  cream: "#fdfaf3",
  red: "#ef4444",
  green: "#16a34a",
  blue: "#3b82f6",
  yellow: "#facc15",
  purple: "#8b5cf6",
  grey: "#94a3b8",
  white: "#ffffff",
}

export type Point = [number, number]
// The values a shape can have. Every key is optional; steps change some of them.
export type Props = {
  x?: number; y?: number; z?: number; r?: number; w?: number; h?: number; rx?: number
  x1?: number; y1?: number; x2?: number; y2?: number
  points?: Point[]; d?: string
  text?: string; size?: number; anchor?: "start" | "middle" | "end"; weight?: "normal" | "bold"
  fill?: string; stroke?: string; color?: string; width?: number; dash?: boolean; opacity?: number
  label?: string
  // Only inside a step: start this shape's change later (0 to 0.9 of the step).
  delay?: number
}
export const SHAPES = ["circle", "rect", "line", "arrow", "text", "path", "curve"] as const
export type Shape = (typeof SHAPES)[number]
export type Element2D = Props & { id: string; kind: Shape }
export type Atom = Props & { id: string; x: number; y: number; z: number }
export type Bond = Props & { id: string; a: string; b: string }
export type Step = { caption: string; label?: string; ms?: number; set?: Record<string, Props> }

type Common = { title: string; alt: string; control?: "steps" | "slider"; sliderLabel?: string; start?: number; steps: Step[] }
export type SceneSpec = Common & { type: "scene"; width?: number; height?: number; elements: Element2D[] }
export type ModelSpec = Common & { type: "model3d"; atoms: Atom[]; bonds: Bond[] }
export type VisualSpec = SceneSpec | ModelSpec

export type State = Record<string, Props>
export type ParseResult = { ok: true; spec: VisualSpec } | { ok: false; error: string }

// ---------------------------------------------------------------- checking

const LIMITS = { steps: 12, elements: 150, atoms: 80, bonds: 160, points: 80, text: 60, caption: 500, title: 80, alt: 400 }
const NUMBER_KEYS = ["x", "y", "z", "r", "w", "h", "rx", "x1", "y1", "x2", "y2", "size", "width", "opacity", "delay"] as const
const COLOUR_KEYS = ["fill", "stroke", "color"] as const
const ID = /^[A-Za-z0-9_-]{1,40}$/
// SVG path commands and numbers only: no url(), no scripts.
const PATH = /^[MmLlHhVvCcSsQqTtAaZz0-9.,\s-]{1,600}$/

export function colourOf(value: string | undefined, fallback = PALETTE.navy): string {
  if (!value) return fallback
  return PALETTE[value] ?? value
}
function isColour(value: unknown): boolean {
  return typeof value === "string" && (value in PALETTE || /^#[0-9a-fA-F]{6}$/.test(value) || value === "none")
}

class Invalid extends Error {}
function fail(message: string): never {
  throw new Invalid(message)
}

// Checks one set of shape values and returns a clean copy (unknown keys dropped).
function cleanProps(raw: unknown, where: string): Props {
  if (typeof raw !== "object" || raw === null || Array.isArray(raw)) fail(`${where}: expected an object`)
  const input = raw as Record<string, unknown>
  const out: Props = {}
  for (const key of NUMBER_KEYS) {
    if (input[key] === undefined) continue
    const n = input[key]
    if (typeof n !== "number" || !Number.isFinite(n) || Math.abs(n) > 5000) fail(`${where}.${key}: expected a number`)
    out[key] = n
  }
  if (out.opacity !== undefined) out.opacity = Math.min(1, Math.max(0, out.opacity))
  if (out.delay !== undefined) out.delay = Math.min(0.9, Math.max(0, out.delay))
  for (const key of COLOUR_KEYS) {
    if (input[key] === undefined) continue
    if (!isColour(input[key])) fail(`${where}.${key}: use a palette name or #rrggbb`)
    out[key] = input[key] as string
  }
  if (input.text !== undefined) {
    if (typeof input.text !== "string" || input.text.length > LIMITS.text) fail(`${where}.text: up to ${LIMITS.text} characters`)
    out.text = input.text
  }
  if (input.label !== undefined) {
    if (typeof input.label !== "string" || input.label.length > LIMITS.text) fail(`${where}.label: up to ${LIMITS.text} characters`)
    out.label = input.label
  }
  if (input.d !== undefined) {
    if (typeof input.d !== "string" || !PATH.test(input.d)) fail(`${where}.d: only SVG path commands and numbers`)
    out.d = input.d
  }
  if (input.points !== undefined) {
    const pts = input.points
    if (!Array.isArray(pts) || pts.length < 2 || pts.length > LIMITS.points) fail(`${where}.points: 2 to ${LIMITS.points} [x, y] pairs`)
    out.points = pts.map((p, i) => {
      if (!Array.isArray(p) || p.length !== 2 || !p.every((v) => typeof v === "number" && Number.isFinite(v))) {
        fail(`${where}.points[${i}]: expected [x, y]`)
      }
      return [p[0], p[1]] as Point
    })
  }
  if (input.dash !== undefined) out.dash = input.dash === true
  if (input.anchor !== undefined) {
    if (!["start", "middle", "end"].includes(input.anchor as string)) fail(`${where}.anchor: start, middle or end`)
    out.anchor = input.anchor as Props["anchor"]
  }
  if (input.weight !== undefined) out.weight = input.weight === "bold" ? "bold" : "normal"
  return out
}

function text(value: unknown, max: number, where: string): string {
  if (typeof value !== "string" || !value.trim() || value.length > max) fail(`${where}: text of 1 to ${max} characters`)
  return value
}

// Reads the JSON inside a ~~~visual block. Anything wrong gives a readable
// error instead of a crash; the pipeline uses the same check before saving.
export function parseVisual(source: string): ParseResult {
  try {
    let raw: unknown
    try {
      raw = JSON.parse(source)
    } catch {
      fail("not valid JSON")
    }
    if (typeof raw !== "object" || raw === null) fail("expected a JSON object")
    const input = raw as Record<string, unknown>
    const type = input.type
    if (type !== "scene" && type !== "model3d") fail('type must be "scene" or "model3d"')

    const ids = new Set<string>()
    const claim = (id: unknown, where: string) => {
      if (typeof id !== "string" || !ID.test(id)) fail(`${where}: id must be letters, digits, - or _`)
      if (ids.has(id)) fail(`${where}: id "${id}" is used twice`)
      ids.add(id)
      return id
    }

    const common = {
      title: text(input.title, LIMITS.title, "title"),
      alt: text(input.alt, LIMITS.alt, "alt"),
      control: input.control === "slider" ? ("slider" as const) : ("steps" as const),
      sliderLabel: typeof input.sliderLabel === "string" ? input.sliderLabel.slice(0, LIMITS.text) : undefined,
    }

    let spec: VisualSpec
    if (type === "scene") {
      const elements = input.elements
      if (!Array.isArray(elements) || elements.length === 0 || elements.length > LIMITS.elements) {
        fail(`elements: 1 to ${LIMITS.elements} shapes`)
      }
      const width = typeof input.width === "number" ? Math.min(800, Math.max(200, input.width)) : 400
      const height = typeof input.height === "number" ? Math.min(600, Math.max(100, input.height)) : 240
      spec = {
        type, ...common, width, height, steps: [],
        elements: elements.map((el, i) => {
          const where = `elements[${i}]`
          const kind = (el as Record<string, unknown>)?.kind
          if (!SHAPES.includes(kind as Shape)) fail(`${where}.kind: one of ${SHAPES.join(", ")}`)
          return { ...cleanProps(el, where), id: claim((el as Record<string, unknown>).id, where), kind: kind as Shape }
        }),
      }
    } else {
      const atoms = input.atoms
      const bonds = input.bonds ?? []
      if (!Array.isArray(atoms) || atoms.length === 0 || atoms.length > LIMITS.atoms) fail(`atoms: 1 to ${LIMITS.atoms}`)
      if (!Array.isArray(bonds) || bonds.length > LIMITS.bonds) fail(`bonds: up to ${LIMITS.bonds}`)
      const cleanAtoms = atoms.map((a, i) => {
        const where = `atoms[${i}]`
        const props = cleanProps(a, where)
        if (props.x === undefined || props.y === undefined || props.z === undefined) fail(`${where}: needs x, y and z`)
        return { ...props, id: claim((a as Record<string, unknown>).id, where), x: props.x, y: props.y, z: props.z }
      })
      const atomIds = new Set(cleanAtoms.map((a) => a.id))
      spec = {
        type, ...common, steps: [], atoms: cleanAtoms,
        bonds: bonds.map((b, i) => {
          const where = `bonds[${i}]`
          const { a, b: end } = b as Record<string, unknown>
          if (!atomIds.has(a as string) || !atomIds.has(end as string)) fail(`${where}: a and b must be atom ids`)
          return { ...cleanProps(b, where), id: claim((b as Record<string, unknown>).id, where), a: a as string, b: end as string }
        }),
      }
    }

    const steps = input.steps
    if (!Array.isArray(steps) || steps.length === 0 || steps.length > LIMITS.steps) fail(`steps: 1 to ${LIMITS.steps}`)
    spec.steps = steps.map((s, i) => {
      const where = `steps[${i}]`
      const step = s as Record<string, unknown>
      const set: Record<string, Props> = {}
      if (step.set !== undefined) {
        if (typeof step.set !== "object" || step.set === null) fail(`${where}.set: expected an object`)
        for (const [id, props] of Object.entries(step.set)) {
          if (!ids.has(id)) fail(`${where}.set: no shape called "${id}"`)
          set[id] = cleanProps(props, `${where}.set.${id}`)
        }
      }
      return {
        caption: text(step.caption, LIMITS.caption, `${where}.caption`),
        label: typeof step.label === "string" ? step.label.slice(0, 24) : undefined,
        ms: typeof step.ms === "number" ? Math.min(4000, Math.max(200, step.ms)) : undefined,
        set,
      }
    })
    if (spec.control === "slider" && spec.steps.some((s) => !s.label)) fail("slider visuals need a short label on every step")
    if (input.start !== undefined) {
      if (!Number.isInteger(input.start) || (input.start as number) < 0 || (input.start as number) >= spec.steps.length) fail("start: a step number")
      spec.start = input.start as number
    }
    return { ok: true, spec }
  } catch (error) {
    if (error instanceof Invalid) return { ok: false, error: error.message }
    throw error
  }
}

// ---------------------------------------------------------------- animating

// The full state at every step: step 0 is the starting shapes plus step 0's
// changes; each later step keeps everything and applies its own changes.
export function buildStates(spec: VisualSpec): State[] {
  const start: State = {}
  const items: (Props & { id: string })[] =
    spec.type === "scene" ? spec.elements : [...spec.atoms, ...spec.bonds]
  for (const { id, ...props } of items) start[id] = props
  const states: State[] = []
  let current = start
  for (const step of spec.steps) {
    const next: State = { ...current }
    for (const [id, change] of Object.entries(step.set ?? {})) {
      const rest = { ...change }
      delete rest.delay // timing belongs to the step, not to the shape
      next[id] = { ...next[id], ...rest }
    }
    states.push(next)
    current = next
  }
  return states
}

const lerp = (a: number, b: number, t: number) => a + (b - a) * t
const ease = (t: number) => (t < 0.5 ? 4 * t * t * t : 1 - Math.pow(-2 * t + 2, 3) / 2)

function mixColour(a: string, b: string, t: number): string {
  const ca = colourOf(a), cb = colourOf(b)
  if (ca === cb || !ca.startsWith("#") || !cb.startsWith("#")) return t < 0.5 ? ca : cb
  const parts = [1, 3, 5].map((i) => Math.round(lerp(parseInt(ca.slice(i, i + 2), 16), parseInt(cb.slice(i, i + 2), 16), t)))
  return "#" + parts.map((p) => p.toString(16).padStart(2, "0")).join("")
}

function mixProps(a: Props, b: Props, t: number): Props {
  if (t <= 0) return a
  if (t >= 1) return b
  const out: Props = { ...(t < 0.5 ? a : b) } // words, paths and on/off values switch halfway
  for (const key of NUMBER_KEYS) {
    const va = a[key], vb = b[key]
    if (typeof va === "number" && typeof vb === "number") out[key] = lerp(va, vb, t)
  }
  for (const key of COLOUR_KEYS) {
    const va = a[key], vb = b[key]
    if (va && vb) out[key] = mixColour(va, vb, t)
  }
  if (a.points && b.points && a.points.length === b.points.length) {
    out.points = a.points.map(([x, y], i) => [lerp(x, b.points![i][0], t), lerp(y, b.points![i][1], t)] as Point)
  }
  return out
}

// The picture at any position between steps: 1.5 means halfway from step 1
// to step 2. Each shape's own delay holds its change back a little, which
// makes groups of shapes move one after another instead of all at once.
export function stateAt(spec: VisualSpec, states: State[], position: number): State {
  const last = states.length - 1
  const p = Math.min(last, Math.max(0, position))
  const from = Math.floor(p)
  const to = Math.min(last, from + 1)
  const t = p - from
  if (t === 0 || from === to) return states[from]
  const changes = spec.steps[to].set ?? {}
  const out: State = {}
  for (const id of Object.keys(states[to])) {
    const delay = changes[id]?.delay ?? 0
    const local = Math.min(1, Math.max(0, (t - delay) / (1 - delay)))
    out[id] = mixProps(states[from][id] ?? states[to][id], states[to][id], ease(local))
  }
  return out
}
