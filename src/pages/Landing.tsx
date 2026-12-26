import { useEffect, useState, type ReactNode } from "react"
import { Link } from "react-router-dom"
import { ArrowRight, BookOpen, Brain, Check, ChevronRight, CircleCheck, Home, ListChecks, Sparkles, Upload } from "lucide-react"
import { appName } from "../config"
import Logo from "../components/Logo"
import { useDocumentTitle } from "../hooks/useDocumentTitle"

function Landing() {
  useDocumentTitle(null)

  // The top bar gets a line and a background only once you scroll.
  const [scrolled, setScrolled] = useState(false)
  useEffect(() => {
    const onScroll = () => setScrolled(window.scrollY > 8)
    onScroll()
    window.addEventListener("scroll", onScroll, { passive: true })
    return () => window.removeEventListener("scroll", onScroll)
  }, [])

  return (
    <div className="min-h-dvh overflow-x-clip bg-cream text-primary">
      {/* Navbar */}
      <header
        className={`sticky top-0 z-30 border-b backdrop-blur-md transition-colors duration-200 ${
          scrolled ? "border-primary/8 bg-cream/85" : "border-transparent"
        }`}
      >
        <nav className="mx-auto flex h-16 max-w-6xl items-center justify-between px-5">
          <Link to="/" aria-label={`${appName} home`} className="rounded-lg"><Logo size={28} /></Link>
          <div className="flex items-center gap-1.5">
            <Link to="/login" className="btn btn-ghost btn-sm">Log in</Link>
            <Link to="/signup" className="btn btn-primary btn-sm">Sign up</Link>
          </div>
        </nav>
      </header>

      {/* Hero */}
      <section className="relative px-5 pt-12 pb-8 md:pt-20">
        <div aria-hidden="true" className="pointer-events-none absolute -top-32 left-1/2 h-96 w-[42rem] max-w-[120vw] -translate-x-1/2 rounded-full bg-accent/20 blur-3xl" />
        <div className="relative mx-auto max-w-2xl text-center">
          <p className="mx-auto inline-flex items-center gap-2 rounded-full bg-white px-3 py-1 text-xs font-semibold text-primary/70 shadow-[var(--shadow-card)] ring-1 ring-primary/8">
            <span className="h-1.5 w-1.5 rounded-full bg-success" aria-hidden="true" />
            Built for students
          </p>
          <h1 className="mt-6 text-[2.6rem] leading-[1.04] font-extrabold tracking-[-0.03em] sm:text-6xl md:text-7xl">
            Missed class?<br />
            <span className="relative inline-block">
              Missed nothing.
              <svg aria-hidden="true" viewBox="0 0 300 16" preserveAspectRatio="none" className="absolute inset-x-0 -bottom-1.5 -z-10 h-3 w-full text-accent md:h-4">
                <path d="M3 11c60-7 140-9 294-3" fill="none" stroke="currentColor" strokeWidth="7" strokeLinecap="round" />
              </svg>
            </span>
          </h1>
          <p className="mx-auto mt-6 max-w-md text-[1.0625rem] leading-relaxed text-primary/65">
            {appName} turns recorded lectures into clear notes you can actually follow, with quick checks between parts and quizzes that explain every answer.
          </p>
          <div className="mt-8 flex flex-col items-center justify-center gap-3 sm:flex-row">
            <Link to="/signup" className="btn btn-lg btn-primary group w-full sm:w-auto">
              Get started, it's free
              <ArrowRight size={18} className="transition-transform group-hover:translate-x-0.5" />
            </Link>
            <Link to="/login" className="btn btn-lg btn-outline w-full sm:w-auto">I have an account</Link>
          </div>
        </div>
      </section>

      {/* The product, not a sketch of it */}
      <section className="px-5 pt-6 pb-20" aria-label="What the app looks like">
        <PhonePreview />
      </section>

      {/* How it works */}
      <section className="px-5 py-16 md:py-24">
        <div className="mx-auto max-w-5xl">
          <p className="eyebrow text-center text-amber-700">How it works</p>
          <h2 className="mt-2 text-center text-3xl font-extrabold tracking-tight md:text-4xl">From lecture hall to study notes</h2>
          <ol className="mt-12 grid gap-4 md:grid-cols-3">
            <Step n={1} icon={<Upload size={20} />} title="Record">
              A classmate records the lecture and uploads the audio, plus the slides if there are any.
            </Step>
            <Step n={2} icon={<Sparkles size={20} />} title="Process">
              AI turns the recording into clear, structured notes, split into topics.
            </Step>
            <Step n={3} icon={<ListChecks size={20} />} title="Learn">
              Read topic by topic, answer quick checks as you go, and test yourself at the end.
            </Step>
          </ol>
        </div>
      </section>

      {/* Plans */}
      <section className="px-5 pb-20">
        <div className="mx-auto grid max-w-4xl gap-5 md:grid-cols-2 md:items-stretch">
          <Plan
            name="For listeners"
            note="Everything you need to study"
            items={[
              "All your courses in one place",
              "Notes organised by topic, lecture by lecture",
              "Quick checks and quizzes after every topic",
              "Assignments and deadlines pulled out for you",
              "Share notes to your WhatsApp group",
            ]}
            cta={<Link to="/signup" className="btn btn-lg btn-outline btn-block">Sign up free</Link>}
          />
          <Plan
            featured
            name="For contributors"
            note="Everything for listeners, plus"
            tag="Approved after sign-up"
            items={[
              "Upload lecture audio and slides",
              "Review and edit notes before they're published",
              "No extra writing: the notes are drafted for you",
            ]}
            cta={<Link to="/signup" className="btn btn-lg btn-accent btn-block">Sign up free</Link>}
          />
        </div>
      </section>

      {/* Final call to action */}
      <section className="px-5 pb-20">
        <div className="relative mx-auto max-w-4xl overflow-hidden rounded-[2rem] bg-primary px-6 py-14 text-center text-white md:py-20">
          <div aria-hidden="true" className="pointer-events-none absolute -top-20 left-1/2 h-60 w-96 -translate-x-1/2 rounded-full bg-accent/25 blur-3xl" />
          <h2 className="relative mx-auto max-w-md text-3xl font-extrabold tracking-tight md:text-4xl">Ready to never miss a lecture again?</h2>
          <p className="relative mx-auto mt-3 max-w-sm text-white/65">Create your account and start reading. It's free.</p>
          <Link to="/signup" className="btn btn-lg btn-accent group relative mt-8">
            Get started <ArrowRight size={18} className="transition-transform group-hover:translate-x-0.5" />
          </Link>
        </div>
      </section>

      <footer className="border-t border-primary/8 px-5 py-6">
        <div className="mx-auto flex max-w-6xl flex-col items-center justify-between gap-3 text-xs text-primary/50 sm:flex-row">
          <Logo size={20} />
          <p>© {new Date().getFullYear()} {appName}</p>
        </div>
      </footer>
    </div>
  )
}

function Step({ n, icon, title, children }: { n: number; icon: ReactNode; title: string; children: ReactNode }) {
  return (
    <li className="card relative p-6">
      <div className="flex items-center justify-between">
        <span className="grid h-11 w-11 place-items-center rounded-xl bg-primary text-accent">{icon}</span>
        <span className="text-4xl font-extrabold text-primary/[0.07] tabular-nums" aria-hidden="true">0{n}</span>
      </div>
      <h3 className="mt-5 text-lg font-bold">{title}</h3>
      <p className="mt-1.5 text-sm leading-relaxed text-primary/60">{children}</p>
    </li>
  )
}

function Plan({ name, note, tag, items, cta, featured = false }: {
  name: string
  note: string
  tag?: string
  items: string[]
  cta: ReactNode
  featured?: boolean
}) {
  return (
    <div className={`card flex flex-col p-7 ${featured ? "ring-2 ring-accent shadow-[var(--shadow-lift)]" : ""}`}>
      <div className="flex items-center justify-between gap-3">
        <h3 className="font-bold">{name}</h3>
        {tag && <span className="rounded-full bg-accent-soft px-2.5 py-0.5 text-[11px] font-bold text-amber-800">{tag}</span>}
      </div>
      <p className="mt-3 text-4xl font-extrabold tracking-tight">Free</p>
      <p className="mt-1 text-sm text-primary/55">{note}</p>
      <ul className="mt-6 flex flex-1 flex-col gap-3 text-sm">
        {items.map((item) => (
          <li key={item} className="flex gap-3 text-primary/80">
            <span className="mt-px grid h-5 w-5 shrink-0 place-items-center rounded-full bg-success-soft text-success">
              <Check size={12} strokeWidth={3} />
            </span>
            {item}
          </li>
        ))}
      </ul>
      <div className="mt-8">{cta}</div>
    </div>
  )
}

// A phone showing a miniature of the real feed and a real note card, with
// two cards floating beside it on wide screens. All of it is a picture:
// aria-hidden, so screen readers skip it.
function PhonePreview() {
  return (
    <div className="relative mx-auto flex max-w-4xl justify-center" aria-hidden="true">
      {/* Floating card: a quick check, left */}
      <div className="absolute top-24 left-0 hidden w-60 rotate-[-4deg] rounded-2xl bg-white p-4 shadow-[var(--shadow-pop)] ring-1 ring-primary/8 lg:block">
        <p className="eyebrow text-amber-700">Quick check · 3 of 5</p>
        <p className="mt-2 text-sm leading-snug font-semibold">Which carrier is in the majority in n-type silicon?</p>
        <div className="mt-3 space-y-1.5 text-xs">
          <p className="rounded-lg border border-primary/10 px-2.5 py-1.5 opacity-50">A. Holes</p>
          <p className="flex items-center justify-between rounded-lg border border-green-600 bg-green-50 px-2.5 py-1.5 font-semibold text-green-700">
            B. Electrons <CircleCheck size={14} />
          </p>
        </div>
      </div>
      {/* Floating card: a finished topic, right */}
      <div className="absolute right-0 bottom-28 hidden w-56 rotate-[3deg] rounded-2xl bg-primary p-4 text-white shadow-[var(--shadow-pop)] lg:block">
        <p className="flex items-center gap-2 text-sm font-bold"><CircleCheck size={16} className="text-accent" /> Topic done</p>
        <p className="mt-1 text-xs text-white/60">Doping: n-type and p-type</p>
        <p className="mt-3 text-2xl font-extrabold">5/5</p>
        <p className="text-xs text-white/60">on the quick check</p>
      </div>

      {/* The phone */}
      <div className="relative w-[17.5rem] rounded-[2.9rem] bg-primary p-2.5 shadow-[0_40px_80px_-24px_rgb(30_27_75/0.45),0_0_0_1px_rgb(30_27_75/0.9)] sm:w-[19rem]">
        {/* Side buttons */}
        <span className="absolute top-28 -left-[3px] h-10 w-[3px] rounded-l bg-primary" />
        <span className="absolute top-40 -left-[3px] h-14 w-[3px] rounded-l bg-primary" />
        <span className="absolute top-36 -right-[3px] h-16 w-[3px] rounded-r bg-primary" />

        <div className="relative overflow-hidden rounded-[2.3rem] bg-cream">
          {/* Dynamic island */}
          <span className="absolute top-2.5 left-1/2 z-10 h-6 w-24 -translate-x-1/2 rounded-full bg-primary" />
          {/* Status bar */}
          <div className="flex items-center justify-between px-7 pt-3.5 pb-2 text-[10px] font-bold">
            <span>9:41</span>
            <span className="flex items-center gap-1">
              <span className="h-2 w-3 rounded-sm bg-primary/80" />
              <span className="h-2 w-5 rounded-[3px] border border-primary/60 p-px"><span className="block h-full w-3/4 rounded-[1px] bg-primary/80" /></span>
            </span>
          </div>

          <div className="px-4 pt-4 pb-5">
            <p className="text-[9px] font-bold tracking-[0.08em] text-primary/40 uppercase">Saturday, 26 December</p>
            <p className="mt-0.5 text-lg font-extrabold">Good evening, Ama</p>

            {/* Resume card */}
            <div className="relative mt-3 overflow-hidden rounded-2xl bg-primary p-3.5 text-white">
              <span className="absolute -top-8 -right-6 h-20 w-20 rounded-full bg-accent/30 blur-2xl" />
              <p className="text-[8.5px] font-bold tracking-[0.08em] text-accent uppercase">Pick up where you left off</p>
              <p className="mt-1 text-[13px] leading-snug font-bold">The PN junction under external bias</p>
              <div className="mt-2.5 flex items-center gap-2">
                <span className="h-1 flex-1 rounded-full bg-white/15"><span className="block h-full w-3/5 rounded-full bg-accent" /></span>
                <span className="grid h-6 w-6 place-items-center rounded-full bg-accent text-primary"><ArrowRight size={12} /></span>
              </div>
            </div>

            {/* Course tabs */}
            <div className="mt-3.5 flex gap-1.5 text-[10px] font-semibold">
              <span className="rounded-full bg-primary px-2.5 py-1 text-white">Electronics</span>
              <span className="rounded-full bg-white px-2.5 py-1 text-primary/60 ring-1 ring-primary/10">Computing</span>
              <span className="rounded-full bg-white px-2.5 py-1 text-primary/60 ring-1 ring-primary/10">Calculus</span>
            </div>

            {/* Topic rows */}
            <div className="mt-3 divide-y divide-primary/[0.06] rounded-2xl bg-white shadow-[var(--shadow-card)] ring-1 ring-primary/8">
              {[
                { n: 1, title: "Semiconductor materials", state: "done" },
                { n: 2, title: "Intrinsic semiconductors", state: "done" },
                { n: 3, title: "Doping: n-type and p-type", state: "half" },
                { n: 4, title: "PN-junction formation", state: "new" },
              ].map((row) => (
                <div key={row.n} className="flex items-center gap-2.5 px-3 py-2.5">
                  {row.state === "done" ? (
                    <span className="grid h-6 w-6 place-items-center rounded-full bg-success-soft text-success ring-1 ring-green-600/20"><Check size={11} strokeWidth={3} /></span>
                  ) : (
                    <span className={`grid h-6 w-6 place-items-center rounded-full text-[10px] font-bold ring-2 ${row.state === "half" ? "ring-accent" : "ring-primary/10"}`}>{row.n}</span>
                  )}
                  <span className="min-w-0 flex-1 truncate text-[11px] font-semibold">{row.title}</span>
                  <ChevronRight size={12} className="text-primary/25" />
                </div>
              ))}
            </div>

            {/* A note card */}
            <div className="mt-3 rounded-2xl bg-primary p-3 text-white">
              <p className="flex items-center gap-1 text-[8.5px] font-extrabold tracking-[0.08em] text-accent uppercase"><Brain size={10} /> Pause and think</p>
              <p className="mt-1 text-[10.5px] leading-snug text-white/85">Why does a little phosphorus make silicon conduct so much better?</p>
            </div>
          </div>

          {/* Tab bar */}
          <div className="flex justify-around border-t border-primary/8 bg-white/90 px-6 pt-2 pb-4 text-[9px] font-semibold">
            <span className="flex flex-col items-center gap-0.5"><span className="grid h-5 w-10 place-items-center rounded-full bg-accent-soft"><Home size={12} /></span>Feed</span>
            <span className="flex flex-col items-center gap-0.5 text-primary/40"><span className="grid h-5 w-10 place-items-center"><BookOpen size={12} /></span>Courses</span>
          </div>
        </div>
      </div>
    </div>
  )
}

export default Landing
