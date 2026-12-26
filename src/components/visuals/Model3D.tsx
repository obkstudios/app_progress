import { useEffect, useId, useMemo, useRef, useState } from "react"
import { colourOf, type ModelSpec, type State } from "../../lib/visuals"

// Draws a 3D visual (atoms joined by bonds) without a 3D library: each point
// is turned by two angles, given perspective, and the shapes are drawn from
// the back to the front so nearer atoms cover farther ones. It turns slowly
// by itself; students drag it to turn it their own way.

const WIDTH = 400
const HEIGHT = 260

function shade(hex: string, towards: number, amount: number): string {
  const parts = [1, 3, 5].map((i) => parseInt(hex.slice(i, i + 2), 16))
  return "#" + parts.map((v) => Math.round(v + (towards - v) * amount).toString(16).padStart(2, "0")).join("")
}

function Model3D({ spec, state }: { spec: ModelSpec; state: State }) {
  const gradientPrefix = useId().replace(/:/g, "")
  const [angles, setAngles] = useState({ yaw: 0.7, pitch: 0.35 })
  const dragging = useRef<{ x: number; y: number; yaw: number; pitch: number } | null>(null)
  const [touched, setTouched] = useState(false) // stop turning by itself once the student drags
  const svg = useRef<SVGSVGElement>(null)

  // Centre and size come from the starting atoms, so the model doesn't jump
  // around as atoms move between steps.
  const frameOf = useMemo(() => {
    const n = spec.atoms.length
    const c = spec.atoms.reduce((s, a) => ({ x: s.x + a.x / n, y: s.y + a.y / n, z: s.z + a.z / n }), { x: 0, y: 0, z: 0 })
    const radius = Math.max(0.5, ...spec.atoms.map((a) => Math.hypot(a.x - c.x, a.y - c.y, a.z - c.z) + (a.r ?? 0.3)))
    return { c, radius, scale: (Math.min(WIDTH, HEIGHT) / 2 - 16) / radius }
  }, [spec.atoms])

  // Slow turning, only while on screen and only if motion is welcome.
  useEffect(() => {
    if (touched || window.matchMedia("(prefers-reduced-motion: reduce)").matches) return
    let visible = false
    const observer = new IntersectionObserver(([entry]) => (visible = entry.isIntersecting))
    if (svg.current) observer.observe(svg.current)
    let frame = 0
    let before = performance.now()
    const tick = (now: number) => {
      if (visible && !dragging.current) setAngles((a) => ({ ...a, yaw: a.yaw + ((now - before) / 1000) * 0.35 }))
      before = now
      frame = requestAnimationFrame(tick)
    }
    frame = requestAnimationFrame(tick)
    return () => {
      cancelAnimationFrame(frame)
      observer.disconnect()
    }
  }, [touched])

  const { c, radius, scale } = frameOf
  const cosY = Math.cos(angles.yaw), sinY = Math.sin(angles.yaw)
  const cosP = Math.cos(angles.pitch), sinP = Math.sin(angles.pitch)
  const camera = radius * 4
  function project(x: number, y: number, z: number) {
    const dx = x - c.x, dy = y - c.y, dz = z - c.z
    const x1 = dx * cosY - dz * sinY
    const z1 = dx * sinY + dz * cosY
    const y2 = dy * cosP - z1 * sinP
    const z2 = dy * sinP + z1 * cosP
    const f = camera / (camera - z2) // nearer = bigger
    return { sx: WIDTH / 2 + x1 * scale * f, sy: HEIGHT / 2 - y2 * scale * f, depth: z2, f }
  }

  type Item = { depth: number; node: React.ReactNode }
  const items: Item[] = []
  const colours = new Set<string>()
  const where = new Map<string, ReturnType<typeof project>>()
  for (const atom of spec.atoms) {
    const p = { ...atom, ...state[atom.id] }
    where.set(atom.id, project(p.x ?? 0, p.y ?? 0, p.z ?? 0))
  }
  for (const bond of spec.bonds) {
    const p = { ...bond, ...state[bond.id] }
    const a = where.get(bond.a)!, b = where.get(bond.b)!
    const opacity = p.opacity ?? 1
    if (opacity <= 0.01) continue
    items.push({
      depth: (a.depth + b.depth) / 2 - 0.001,
      node: (
        <line key={bond.id} x1={a.sx} y1={a.sy} x2={b.sx} y2={b.sy} stroke={colourOf(p.color, "#94a3b8")} strokeWidth={(p.width ?? 4) * ((a.f + b.f) / 2)} strokeLinecap="round" opacity={opacity} />
      ),
    })
  }
  for (const atom of spec.atoms) {
    const p = { ...atom, ...state[atom.id] }
    const opacity = p.opacity ?? 1
    if (opacity <= 0.01) continue
    const at = where.get(atom.id)!
    const picked = colourOf(p.color)
    const colour = picked.startsWith("#") ? picked : "#1e1b4b"
    colours.add(colour)
    const r = Math.max(0, (p.r ?? 0.3) * scale * at.f)
    items.push({
      depth: at.depth,
      node: (
        <g key={atom.id} opacity={opacity}>
          <circle cx={at.sx} cy={at.sy} r={r} fill={`url(#${gradientPrefix}${colour.slice(1)})`} />
          {p.label && (
            <text x={at.sx} y={at.sy} dy="0.35em" textAnchor="middle" fontSize={Math.max(8, r * 0.9)} fontWeight={700} fill="#ffffff">
              {p.label}
            </text>
          )}
        </g>
      ),
    })
  }
  items.sort((a, b) => a.depth - b.depth)

  function onPointerDown(e: React.PointerEvent) {
    dragging.current = { x: e.clientX, y: e.clientY, ...angles }
    setTouched(true)
    ;(e.currentTarget as Element).setPointerCapture(e.pointerId)
  }
  function onPointerMove(e: React.PointerEvent) {
    const d = dragging.current
    if (!d) return
    setAngles({
      yaw: d.yaw + (e.clientX - d.x) * 0.012,
      pitch: Math.max(-1.4, Math.min(1.4, d.pitch + (e.clientY - d.y) * 0.012)),
    })
  }

  return (
    <div className="relative">
      <svg
        ref={svg}
        viewBox={`0 0 ${WIDTH} ${HEIGHT}`}
        role="img"
        aria-label={spec.alt}
        className="block h-auto w-full cursor-grab select-none active:cursor-grabbing"
        // pan-y: an up-and-down swipe still scrolls the page on phones;
        // a sideways drag turns the model.
        style={{ touchAction: "pan-y" }}
        onPointerDown={onPointerDown}
        onPointerMove={onPointerMove}
        onPointerUp={() => (dragging.current = null)}
        onPointerCancel={() => (dragging.current = null)}
      >
        <defs>
          {[...colours].map((colour) => (
            <radialGradient key={colour} id={`${gradientPrefix}${colour.slice(1)}`} cx="35%" cy="32%" r="70%">
              <stop offset="0%" stopColor={shade(colour, 255, 0.6)} />
              <stop offset="55%" stopColor={colour} />
              <stop offset="100%" stopColor={shade(colour, 0, 0.35)} />
            </radialGradient>
          ))}
        </defs>
        {items.map((item) => item.node)}
      </svg>
      {!touched && (
        <p className="pointer-events-none absolute bottom-2 right-3 rounded-full bg-white/80 px-2 py-0.5 text-[11px] font-semibold text-primary/60">
          Drag to turn it
        </p>
      )}
    </div>
  )
}

export default Model3D
