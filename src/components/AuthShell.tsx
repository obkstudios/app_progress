import type { ReactNode } from "react"
import { Link } from "react-router-dom"
import { Brain, Check, Sparkles } from "lucide-react"
import Logo from "./Logo"

// The frame for the log in, sign up and password pages.
//
// Phones: the logo, then the form on the cream page.
// Computers: a navy panel on the left that says what Lectify is, and the
// form on the right. The panel is decoration, so phones skip it.
function AuthShell({ title, subtitle, children, footer, wide = false }: {
  title: string
  subtitle?: ReactNode
  children: ReactNode
  footer?: ReactNode // e.g. "Don't have an account? Create one", under the form
  wide?: boolean // a wider form, for sign up
}) {
  return (
    <div className="flex min-h-dvh bg-cream">
      <BrandPanel />

      <main className="flex flex-1 flex-col px-5 py-6 sm:px-8">
        <Link to="/" aria-label="Lectify home" className="self-start rounded-lg lg:hidden">
          <Logo size={28} />
        </Link>

        <div className="flex flex-1 items-center justify-center py-8">
          <div className={`page-in w-full ${wide ? "max-w-lg" : "max-w-sm"}`}>
            <h1 className="text-[1.75rem] leading-tight font-extrabold">{title}</h1>
            {subtitle && <p className="mt-2 text-[0.9375rem] leading-relaxed text-primary/60">{subtitle}</p>}
            <div className="mt-8">{children}</div>
            {footer && <div className="mt-8 text-center text-sm text-primary/60">{footer}</div>}
          </div>
        </div>
      </main>
    </div>
  )
}

function BrandPanel() {
  return (
    <aside className="relative hidden w-[44%] max-w-xl shrink-0 flex-col justify-between overflow-hidden bg-primary p-10 text-white lg:flex">
      {/* Background: a faint dot grid and two soft glows. Decoration only. */}
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-0 opacity-[0.07]"
        style={{ backgroundImage: "radial-gradient(white 1px, transparent 1px)", backgroundSize: "22px 22px" }}
      />
      <div aria-hidden="true" className="pointer-events-none absolute -top-24 -right-24 h-80 w-80 rounded-full bg-accent/25 blur-3xl" />
      <div aria-hidden="true" className="pointer-events-none absolute -bottom-32 -left-20 h-80 w-80 rounded-full bg-indigo-400/20 blur-3xl" />

      <Link to="/" aria-label="Lectify home" className="relative self-start rounded-lg">
        <Logo size={30} inverted />
      </Link>

      <div className="relative">
        <p className="text-[2.1rem] leading-[1.15] font-extrabold tracking-tight">
          Missed class?<br />
          <span className="text-accent">Missed nothing.</span>
        </p>
        <ul className="mt-8 space-y-3.5 text-[0.9375rem] text-white/75">
          {[
            "Every lecture turned into clear notes, topic by topic",
            "Quick checks between parts, so it actually sticks",
            "Exam-style quizzes that explain every answer",
          ].map((line) => (
            <li key={line} className="flex items-start gap-3">
              <span className="mt-0.5 grid h-5 w-5 shrink-0 place-items-center rounded-full bg-accent/15 text-accent">
                <Check size={12} strokeWidth={3} />
              </span>
              {line}
            </li>
          ))}
        </ul>

        {/* A small preview card, so the panel shows the product, not just words. */}
        <div className="mt-10 max-w-sm rounded-2xl bg-white/[0.06] p-4 ring-1 ring-white/10 backdrop-blur-sm">
          <p className="flex items-center gap-1.5 text-[11px] font-extrabold tracking-[0.08em] text-accent uppercase">
            <Brain size={13} /> Pause and think
          </p>
          <p className="mt-2 text-sm leading-relaxed text-white/85">
            Why does adding a few phosphorus atoms make silicon conduct so much better?
          </p>
          <span className="mt-3 inline-flex items-center gap-1.5 rounded-full bg-accent px-3 py-1 text-xs font-bold text-primary">
            <Sparkles size={12} /> Reveal the answer
          </span>
        </div>
      </div>

      <blockquote className="relative border-l-2 border-accent/60 pl-4 text-sm text-white/60">
        <p className="italic">“Tell me and I forget, teach me and I may remember, involve me and I learn.”</p>
        <footer className="mt-1.5 text-xs font-semibold text-white/45">Benjamin Franklin</footer>
      </blockquote>
    </aside>
  )
}

export default AuthShell
