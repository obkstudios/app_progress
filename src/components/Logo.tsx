import { appName } from "../config"

// The Lectify mark: a navy tile with a white "L" and an orange dot (the
// same drawing as public/favicon.svg, so the tab icon and the app match).
export function LogoMark({ size = 28, inverted = false }: { size?: number; inverted?: boolean }) {
  return (
    <svg width={size} height={size} viewBox="0 0 32 32" aria-hidden="true" className="shrink-0">
      <rect width="32" height="32" rx="9" fill={inverted ? "#ffffff" : "var(--color-primary)"} />
      <path
        d="M11 8.5v15h10.5"
        fill="none"
        stroke={inverted ? "var(--color-primary)" : "#ffffff"}
        strokeWidth="3.2"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
      <circle cx="21.5" cy="11" r="3.2" fill="var(--color-accent)" />
    </svg>
  )
}

// The mark with the app's name next to it.
function Logo({ size = 28, inverted = false }: { size?: number; inverted?: boolean }) {
  return (
    <span className={`inline-flex items-center gap-2 text-lg font-extrabold tracking-tight ${inverted ? "text-white" : "text-primary"}`}>
      <LogoMark size={size} inverted={inverted} />
      {appName}
    </span>
  )
}

export default Logo
