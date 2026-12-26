// A small burst of confetti for "you did it" moments. Pure CSS: each piece
// flies from the centre to its own spot (--x, --y), spinning (--r), and
// fades out (index.css, .confetti). It plays once each time it appears.
//
// The positions come from the piece's number, not Math.random, so the
// burst looks the same every render. The golden angle (137.5°) spreads the
// pieces evenly around the circle.

import type { CSSProperties } from "react"

const COLOURS = ["#f59e0b", "#1e1b4b", "#16a34a", "#fbbf24", "#6366f1"]

function Confetti({ pieces = 18, spread = 90 }: { pieces?: number; spread?: number }) {
  return (
    <span className="confetti" aria-hidden="true">
      {Array.from({ length: pieces }, (_, i) => {
        const angle = (i * 137.5 * Math.PI) / 180
        const distance = spread * (0.55 + ((i * 37) % 45) / 100)
        const style = {
          "--x": `${Math.cos(angle) * distance}px`,
          "--y": `${Math.sin(angle) * distance - spread * 0.25}px`,
          "--r": `${(i * 83) % 360}deg`,
          backgroundColor: COLOURS[i % COLOURS.length],
          animationDelay: `${(i % 4) * 30}ms`,
        } as CSSProperties
        return <span key={i} className="confetti-piece" style={style} />
      })}
    </span>
  )
}

export default Confetti
