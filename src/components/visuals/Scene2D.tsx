import { useEffect, useRef, useState, type ReactNode } from "react"
import { colourOf, type Props, type SceneSpec, type Shape, type State } from "../../lib/visuals"

// Draws a 2D visual: every shape, in the order listed (later ones on top),
// with the values the player worked out for this moment.

// "E_C", "n_{i}", "10^{16}" -> text with small raised or lowered parts.
// (dy is used rather than baseline-shift, which Firefox ignores in SVG.)
function richText(text: string): ReactNode[] {
  const out: ReactNode[] = []
  const pattern = /([_^])(\{([^}]*)\}|(.))/g
  let last = 0
  let shift = 0
  let match: RegExpExecArray | null
  let key = 0
  while ((match = pattern.exec(text))) {
    if (match.index > last) {
      out.push(<tspan key={key++} dy={`${-shift}em`}>{text.slice(last, match.index)}</tspan>)
      shift = 0
    }
    const move = match[1] === "_" ? 0.3 : -0.45
    out.push(
      <tspan key={key++} dy={`${move - shift}em`} fontSize="72%">
        {match[3] ?? match[4]}
      </tspan>,
    )
    shift = move
    last = match.index + match[0].length
  }
  if (last < text.length || shift !== 0) out.push(<tspan key={key} dy={`${-shift}em`}>{text.slice(last)}</tspan>)
  return out
}

function Label({ x, y, p, size }: { x: number; y: number; p: Props; size: number }) {
  if (!p.label) return null
  return (
    <text x={x} y={y} dy="0.35em" textAnchor="middle" fontSize={size} fontWeight={700} fill={colourOf(p.color, "#ffffff")}>
      {richText(p.label)}
    </text>
  )
}

// Text never shows smaller than this many screen pixels, however small the
// phone: the drawing shrinks to fit, but its words stay readable.
const MIN_TEXT_PX = 10.5

function ShapeView({ kind, p, minText }: { kind: Shape; p: Props; minText: number }) {
  const opacity = p.opacity ?? 1
  if (opacity <= 0.01) return null
  const stroke = p.stroke ? colourOf(p.stroke) : undefined
  const line = {
    stroke: colourOf(p.stroke),
    strokeWidth: p.width ?? 2,
    strokeDasharray: p.dash ? "5 4" : undefined,
    strokeLinecap: "round" as const,
    strokeLinejoin: "round" as const,
  }

  switch (kind) {
    case "circle": {
      const r = Math.max(0, p.r ?? 6)
      return (
        <g opacity={opacity}>
          <circle cx={p.x ?? 0} cy={p.y ?? 0} r={r} fill={colourOf(p.fill)} stroke={stroke} strokeWidth={p.width ?? 1.5} strokeDasharray={p.dash ? "3 3" : undefined} />
          <Label x={p.x ?? 0} y={p.y ?? 0} p={p} size={p.size ?? r * 1.3} />
        </g>
      )
    }
    case "rect": {
      const w = Math.max(0, p.w ?? 10), h = Math.max(0, p.h ?? 10)
      return (
        <g opacity={opacity}>
          <rect x={p.x ?? 0} y={p.y ?? 0} width={w} height={h} rx={p.rx ?? 0} fill={p.fill ? colourOf(p.fill) : "none"} stroke={stroke} strokeWidth={p.width ?? 1.5} strokeDasharray={p.dash ? "5 4" : undefined} />
          <Label x={(p.x ?? 0) + w / 2} y={(p.y ?? 0) + h / 2} p={p} size={p.size ?? Math.min(w, h) * 0.6} />
        </g>
      )
    }
    case "line":
      return <line x1={p.x1 ?? 0} y1={p.y1 ?? 0} x2={p.x2 ?? 0} y2={p.y2 ?? 0} opacity={opacity} {...line} />
    case "arrow": {
      const x1 = p.x1 ?? 0, y1 = p.y1 ?? 0, x2 = p.x2 ?? 0, y2 = p.y2 ?? 0
      const angle = Math.atan2(y2 - y1, x2 - x1)
      const head = 5 + (p.width ?? 2) * 2.5
      const wing = (side: number) =>
        `${x2 - head * Math.cos(angle + side * 0.45)},${y2 - head * Math.sin(angle + side * 0.45)}`
      // The shaft stops at the base of the head, so the tip stays sharp.
      const sx = x2 - head * 0.7 * Math.cos(angle), sy = y2 - head * 0.7 * Math.sin(angle)
      return (
        <g opacity={opacity}>
          <line x1={x1} y1={y1} x2={sx} y2={sy} {...line} />
          <polygon points={`${x2},${y2} ${wing(1)} ${wing(-1)}`} fill={colourOf(p.stroke)} />
        </g>
      )
    }
    case "text":
      return (
        <text
          x={p.x ?? 0}
          y={p.y ?? 0}
          opacity={opacity}
          fontSize={Math.max(p.size ?? 12, minText)}
          fontWeight={p.weight === "bold" ? 700 : 500}
          textAnchor={p.anchor ?? "start"}
          fill={colourOf(p.fill)}
        >
          {richText(p.text ?? "")}
        </text>
      )
    case "path":
      return <path d={p.d} opacity={opacity} fill={p.fill ? colourOf(p.fill) : "none"} {...line} />
    case "curve":
      return (
        <polyline
          points={(p.points ?? []).map(([x, y]) => `${x},${y}`).join(" ")}
          opacity={opacity}
          fill={p.fill ? colourOf(p.fill) : "none"}
          {...line}
        />
      )
  }
}

function Scene2D({ spec, state }: { spec: SceneSpec; state: State }) {
  const width = spec.width ?? 400
  const svg = useRef<SVGSVGElement>(null)
  const [pixelsPerUnit, setPixelsPerUnit] = useState(1)
  // Watch the drawing's real width, to keep text at a readable size.
  useEffect(() => {
    const node = svg.current
    if (!node) return
    const observer = new ResizeObserver(([entry]) => setPixelsPerUnit(entry.contentRect.width / width))
    observer.observe(node)
    return () => observer.disconnect()
  }, [width])
  const minText = MIN_TEXT_PX / pixelsPerUnit

  return (
    <svg ref={svg} viewBox={`0 0 ${width} ${spec.height ?? 240}`} role="img" aria-label={spec.alt} className="block h-auto w-full select-none">
      {spec.elements.map((el) => (
        <ShapeView key={el.id} kind={el.kind} p={state[el.id] ?? el} minText={minText} />
      ))}
    </svg>
  )
}

export default Scene2D
