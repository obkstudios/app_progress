import { useId, type ReactNode } from "react"

// A cover for each course, drawn in code: a colour and a pattern picked from
// the course's id. The same course always gets the same cover, on every
// device, without anyone uploading an image.

type Theme = {
  background: string
  ink: string // text colour on the cover
  line: string // pattern colour
  glow: string // the soft light in the corner
  mark: string // the faint course-code watermark
}

// All from the app's palette (navy and orange), plus three deeper tones
// that sit well beside them.
const THEMES: Theme[] = [
  { background: "linear-gradient(140deg, #1e1b4b 0%, #312c7a 100%)", ink: "#ffffff", line: "rgb(255 255 255 / 0.11)", glow: "rgb(245 158 11 / 0.45)", mark: "rgb(255 255 255 / 0.08)" },
  { background: "linear-gradient(140deg, #f59e0b 0%, #f2b33d 100%)", ink: "#1e1b4b", line: "rgb(30 27 75 / 0.13)", glow: "rgb(255 255 255 / 0.55)", mark: "rgb(30 27 75 / 0.06)" },
  { background: "linear-gradient(140deg, #0e5c57 0%, #16807a 100%)", ink: "#ffffff", line: "rgb(255 255 255 / 0.11)", glow: "rgb(253 230 138 / 0.40)", mark: "rgb(255 255 255 / 0.08)" },
  { background: "linear-gradient(140deg, #8f2f12 0%, #b9501f 100%)", ink: "#ffffff", line: "rgb(255 255 255 / 0.12)", glow: "rgb(254 215 170 / 0.45)", mark: "rgb(255 255 255 / 0.08)" },
  { background: "linear-gradient(140deg, #3b2f8f 0%, #5b4fd1 100%)", ink: "#ffffff", line: "rgb(255 255 255 / 0.12)", glow: "rgb(251 191 36 / 0.40)", mark: "rgb(255 255 255 / 0.08)" },
]

type PatternKind = "dots" | "rings" | "lines" | "grid"
const PATTERNS: PatternKind[] = ["rings", "dots", "lines", "grid"]

// A small, stable number from a string (the same input always gives the same number).
function hash(text: string) {
  let h = 0
  for (const ch of text) h = (h * 31 + ch.charCodeAt(0)) >>> 0
  return h
}

function coverTheme(courseId: string) {
  const h = hash(courseId)
  return { theme: THEMES[h % THEMES.length], pattern: PATTERNS[(h >>> 3) % PATTERNS.length] }
}

type Props = {
  courseId: string
  code: string
  className?: string
  // "card": the band on top of a course card. "hero": the big header on a course page.
  size?: "card" | "hero"
  children?: ReactNode
}

export default function CourseCover({ courseId, code, className = "", size = "card", children }: Props) {
  const { theme, pattern } = coverTheme(courseId)
  return (
    <div
      className={`relative isolate overflow-hidden ${className}`}
      style={{ background: theme.background, color: theme.ink }}
    >
      <span
        aria-hidden="true"
        className="pointer-events-none absolute -top-1/2 -right-1/4 -z-10 aspect-square w-3/4 rounded-full blur-3xl"
        style={{ background: theme.glow }}
      />
      <Pattern kind={pattern} color={theme.line} />
      {/* The course code, large and faint, as a watermark. */}
      <span
        aria-hidden="true"
        className={`pointer-events-none absolute -z-10 font-extrabold tracking-tight whitespace-nowrap select-none ${
          size === "hero" ? "-right-2 -bottom-6 text-[6.5rem] sm:text-[8rem]" : "-right-1 -bottom-4 text-[4.5rem]"
        }`}
        style={{ color: theme.mark, lineHeight: 1 }}
      >
        {code}
      </span>
      {children}
    </div>
  )
}

function Pattern({ kind, color }: { kind: PatternKind; color: string }) {
  // useId gives a unique id; characters other than letters and digits are
  // removed because url(#...) references can break on them.
  const id = "p" + useId().replace(/[^a-zA-Z0-9]/g, "")
  return (
    <svg aria-hidden="true" className="pointer-events-none absolute inset-0 -z-10 h-full w-full">
      <defs>
        {kind === "dots" && (
          <pattern id={id} width="16" height="16" patternUnits="userSpaceOnUse">
            <circle cx="2" cy="2" r="1.4" fill={color} />
          </pattern>
        )}
        {kind === "grid" && (
          <pattern id={id} width="22" height="22" patternUnits="userSpaceOnUse">
            <path d="M22 0H0V22" fill="none" stroke={color} strokeWidth="1" />
          </pattern>
        )}
        {kind === "lines" && (
          <pattern id={id} width="12" height="12" patternUnits="userSpaceOnUse" patternTransform="rotate(35)">
            <line x1="0" y1="0" x2="0" y2="12" stroke={color} strokeWidth="1.5" />
          </pattern>
        )}
      </defs>
      {kind === "rings" ? (
        // Rings spreading from the top-right corner, like ripples.
        <g fill="none" stroke={color} strokeWidth="1.25">
          {[40, 80, 120, 160, 200, 240, 280].map((r) => (
            <circle key={r} cx="100%" cy="0" r={r} />
          ))}
        </g>
      ) : (
        // Fades out towards the bottom-left so text there stays easy to read.
        <>
          <mask id={`${id}-fade`}>
            <rect width="100%" height="100%" fill={`url(#${id}-grad)`} />
          </mask>
          <linearGradient id={`${id}-grad`} x1="1" y1="0" x2="0" y2="1">
            <stop offset="0" stopColor="white" />
            <stop offset="0.85" stopColor="white" stopOpacity="0" />
          </linearGradient>
          <rect width="100%" height="100%" fill={`url(#${id})`} mask={`url(#${id}-fade)`} />
        </>
      )}
    </svg>
  )
}
