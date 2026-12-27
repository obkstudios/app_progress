import { useEffect, useRef, useState } from "react"
import { Link, NavLink, Outlet, useLocation, useNavigate } from "react-router-dom"
import { BookOpen, Home, ListMusic, LogOut, Mic, type LucideIcon } from "lucide-react"
import { useAuth } from "../context/useAuth"
import { isContributor, isTestModeContributor } from "../lib/roles"
import Logo, { LogoMark } from "./Logo"

// end: true means "highlight only on this exact address, not on pages below it".
type NavItem = { to: string; label: string; icon: LucideIcon; end?: boolean }

// Everyone gets the student links. Contributors get two extra links.
const studentLinks: NavItem[] = [
  { to: "/student", label: "Home", icon: Home },
  { to: "/courses", label: "Courses", icon: BookOpen },
]
const contributorLinks: NavItem[] = [
  { to: "/contributor/record", label: "Record", icon: Mic },
  { to: "/contributor", label: "Recordings", icon: ListMusic, end: true },
]

// The frame around every logged-in page.
//   tablets and computers (md, 768px+): a permanent rail down the left side
//     with the logo, the main links and your account, always one click away
//   phones: a slim top header and a bottom tab bar instead (no room for a rail)
// The page itself is <Outlet />.
function DashboardLayout() {
  const { profile } = useAuth()
  const contributor = isContributor(profile)
  const links = contributor ? [...studentLinks, ...contributorLinks] : studentLinks
  const { pathname } = useLocation()
  // Topic pages get a wider page: on big screens they show the contents on
  // the left and a study column on the right, next to the notes.
  const width = pathname.startsWith("/topics/") ? "max-w-5xl xl:max-w-[90rem] 2xl:max-w-[100rem]" : "max-w-5xl"

  // The header's bottom line only appears once the page has scrolled, so at
  // the top the header blends into the page instead of cutting it in two.
  const [scrolled, setScrolled] = useState(false)
  useEffect(() => {
    const onScroll = () => setScrolled(window.scrollY > 4)
    onScroll()
    window.addEventListener("scroll", onScroll, { passive: true })
    return () => window.removeEventListener("scroll", onScroll)
  }, [])

  return (
    <div className="flex min-h-dvh flex-col md:pl-[4.75rem]">
      <Rail links={links} contributor={contributor} />

      {/* Keyboard users can jump straight past the header. Invisible until focused. */}
      <a href="#main" className="btn btn-primary btn-sm fixed left-3 top-3 z-[60] -translate-y-20 focus:translate-y-0">
        Skip to content
      </a>

      {/* Phones only: on bigger screens the rail has the logo and account. */}
      <header
        className={`sticky top-0 z-40 h-14 border-b backdrop-blur-md md:hidden transition-[background-color,border-color] duration-200 ${
          scrolled ? "border-primary/8 bg-cream/85" : "border-transparent bg-cream/0"
        }`}
      >
        <div className={`mx-auto flex h-full ${width} items-center gap-3 px-4`}>
          <Link to="/student" aria-label="Lectify, go to your courses" className="rounded-lg">
            <Logo size={26} />
          </Link>

          {contributor && (
            <span className="hidden rounded-full bg-accent-soft px-2 py-0.5 text-[11px] font-bold text-amber-800 ring-1 ring-accent/30 ring-inset sm:inline">
              Contributor{isTestModeContributor(profile) && " · test"}
            </span>
          )}

          <div className="ml-auto">
            {/* key: the menu closes itself whenever the page changes. */}
            <AccountMenu key={pathname} />
          </div>
        </div>
      </header>

      <main id="main" tabIndex={-1} className={`mx-auto w-full ${width} flex-1 px-4 pt-4 pb-[calc(6rem+env(safe-area-inset-bottom))] outline-none md:pb-12`}>
        <Outlet />
      </main>

      {/* Bottom tab bar (phones only). The extra bottom padding keeps it
          clear of the iPhone's home bar. */}
      <nav
        aria-label="Main"
        className="fixed inset-x-0 bottom-0 z-50 border-t border-primary/8 bg-white/90 pb-[env(safe-area-inset-bottom)] backdrop-blur-md md:hidden"
      >
        <div className={`mx-auto grid max-w-md ${contributor ? "grid-cols-4" : "grid-cols-2"}`}>
          {links.map((link) => {
            const Icon = link.icon
            return (
              <NavLink
                key={link.to}
                to={link.to}
                end={link.end}
                className={({ isActive }) =>
                  `group flex flex-col items-center gap-1 pt-2 pb-2.5 text-[11px] font-semibold transition-colors ${
                    isActive ? "text-primary" : "text-primary/45"
                  }`
                }
              >
                {({ isActive }) => (
                  <>
                    {/* The active tab's icon sits on a soft pill. */}
                    <span
                      className={`grid h-7 w-14 place-items-center rounded-full transition-colors duration-200 ${
                        isActive ? "bg-accent-soft" : "group-active:bg-primary/5"
                      }`}
                    >
                      <Icon size={20} strokeWidth={isActive ? 2.4 : 2} />
                    </span>
                    {link.label}
                  </>
                )}
              </NavLink>
            )
          })}
        </div>
      </nav>
    </div>
  )
}

// The rail on the left (tablets and computers). It is "fixed": it stays put
// while the page scrolls, so the main links are always one click away.
function Rail({ links, contributor }: { links: NavItem[]; contributor: boolean }) {
  const { pathname } = useLocation()
  return (
    <aside className="fixed inset-y-0 left-0 z-40 hidden w-[4.75rem] flex-col items-center border-r border-primary/[0.06] bg-white/55 py-4 backdrop-blur-xl md:flex">
      <Link to="/student" aria-label="Lectify, go to your courses" className="rounded-xl transition-transform hover:scale-105">
        <LogoMark size={34} />
      </Link>

      <nav aria-label="Main" className="mt-8 flex flex-col items-center gap-1.5">
        {links.map((link) => {
          const Icon = link.icon
          return (
            <NavLink key={link.to} to={link.to} end={link.end} className="group flex w-16 flex-col items-center gap-1 py-1">
              {({ isActive }) => (
                <>
                  <span
                    className={`grid h-10 w-10 place-items-center rounded-xl transition-all duration-200 ${
                      isActive
                        ? "bg-primary text-white shadow-[0_6px_16px_-8px_rgb(30_27_75/0.7)]"
                        : "text-primary/45 group-hover:bg-primary/[0.06] group-hover:text-primary"
                    }`}
                  >
                    <Icon size={19} strokeWidth={isActive ? 2.2 : 1.9} />
                  </span>
                  <span className={`text-[0.625rem] font-semibold tracking-wide ${isActive ? "text-primary" : "text-primary/45 group-hover:text-primary/70"}`}>
                    {link.label}
                  </span>
                </>
              )}
            </NavLink>
          )
        })}
      </nav>

      <div className="mt-auto flex flex-col items-center gap-2">
        {contributor && (
          <span title="You are a contributor" className="rounded-full bg-accent-soft px-1.5 py-0.5 text-[0.5625rem] font-bold tracking-wide text-amber-800 uppercase">
            Contrib.
          </span>
        )}
        {/* key: the menu closes itself whenever the page changes. */}
        <AccountMenu key={pathname} placement="rail" />
      </div>
    </aside>
  )
}

// The round button with your initials, and the small menu it opens.
// Closes on Escape, on a click anywhere else, and when the page changes.
// placement: in the phone header it opens below the button; in the rail it
// opens to the right of it, upwards.
function AccountMenu({ placement = "header" }: { placement?: "header" | "rail" }) {
  const { user, profile, signOut } = useAuth()
  const navigate = useNavigate()
  const [open, setOpen] = useState(false)
  const [signingOut, setSigningOut] = useState(false)
  const boxRef = useRef<HTMLDivElement>(null)
  const buttonRef = useRef<HTMLButtonElement>(null)

  useEffect(() => {
    if (!open) return
    function onPointer(e: PointerEvent) {
      if (!boxRef.current?.contains(e.target as Node)) setOpen(false)
    }
    function onKey(e: KeyboardEvent) {
      if (e.key === "Escape") {
        setOpen(false)
        buttonRef.current?.focus() // put the keyboard back where it was
      }
    }
    document.addEventListener("pointerdown", onPointer)
    document.addEventListener("keydown", onKey)
    return () => {
      document.removeEventListener("pointerdown", onPointer)
      document.removeEventListener("keydown", onKey)
    }
  }, [open])

  async function handleSignOut() {
    setSigningOut(true)
    await signOut()
    navigate("/")
  }

  const name = profile?.full_name?.trim() || user?.email || "Your account"
  const initials = name
    .split(/[\s@.]+/)
    .filter(Boolean)
    .slice(0, 2)
    .map((word) => word[0]!.toUpperCase())
    .join("")
  const detail = [profile?.program, profile?.year_group ? `Year ${profile.year_group}` : null].filter(Boolean).join(" · ")

  return (
    <div ref={boxRef} className="relative">
      <button
        ref={buttonRef}
        type="button"
        onClick={() => setOpen(!open)}
        aria-haspopup="menu"
        aria-expanded={open}
        aria-label="Account menu"
        className={`grid h-9 w-9 place-items-center rounded-full bg-primary text-xs font-bold text-white ring-offset-2 ring-offset-cream transition-shadow ${
          open ? "ring-2 ring-accent" : "hover:ring-2 hover:ring-primary/15"
        }`}
      >
        {initials || "?"}
      </button>

      {open && (
        <div
          role="menu"
          className={`menu-in card absolute z-50 w-64 overflow-hidden p-1.5 shadow-[var(--shadow-pop)] ${
            placement === "rail" ? "bottom-0 left-12" : "right-0 top-11"
          }`}
        >
          <div className="px-3 pt-2 pb-3">
            <p className="truncate text-sm font-bold">{name}</p>
            {user?.email && name !== user.email && <p className="truncate text-xs text-primary/55">{user.email}</p>}
            {detail && <p className="mt-1 truncate text-xs text-primary/55">{detail}</p>}
          </div>
          <div className="mx-1.5 h-px bg-primary/8" />
          <Link
            role="menuitem"
            to="/courses"
            className="mt-1 flex items-center gap-2.5 rounded-xl px-3 py-2.5 text-sm font-medium hover:bg-primary/5"
          >
            <BookOpen size={16} className="text-primary/50" /> My courses
          </Link>
          <button
            role="menuitem"
            type="button"
            onClick={handleSignOut}
            disabled={signingOut}
            className="flex w-full items-center gap-2.5 rounded-xl px-3 py-2.5 text-left text-sm font-medium text-danger hover:bg-danger-soft disabled:opacity-60"
          >
            {signingOut ? <span className="spinner" /> : <LogOut size={16} />} Sign out
          </button>
        </div>
      )}
    </div>
  )
}

export default DashboardLayout
