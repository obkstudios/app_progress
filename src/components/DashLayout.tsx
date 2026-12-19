import { NavLink, Outlet, useNavigate } from "react-router-dom"
import { Home, BookOpen, Mic, ListMusic, LogOut, type LucideIcon } from "lucide-react"
import { appName } from "../config"
import { useAuth } from "../context/useAuth"
import { isContributor, isTestModeContributor } from "../lib/roles"

// end: true means "highlight only on this exact address, not on pages below it".
type NavItem = { to: string; label: string; icon: LucideIcon; end?: boolean }

// Everyone gets the student links. Contributors get two extra links.
const studentLinks: NavItem[] = [
  { to: "/student", label: "Feed", icon: Home },
  { to: "/courses", label: "Courses", icon: BookOpen },
]
const contributorLinks: NavItem[] = [
  { to: "/contributor/record", label: "Record", icon: Mic },
  { to: "/contributor", label: "Recordings", icon: ListMusic, end: true },
]

// The frame around every logged-in page: top header, the page itself
// (<Outlet />), and a bottom tab bar on phones.
function DashboardLayout() {
  const { profile, signOut } = useAuth()
  const navigate = useNavigate()
  const contributor = isContributor(profile)
  const links = contributor ? [...studentLinks, ...contributorLinks] : studentLinks

  async function handleSignOut() {
    await signOut()
    navigate("/")
  }

  return (
    <div className="flex min-h-screen flex-col">
      <header className="sticky top-0 z-40 border-b border-primary/10 bg-cream/90 backdrop-blur">
        <div className="mx-auto flex max-w-5xl items-center gap-3 px-4 py-3">
          <NavLink to="/student" className="flex items-center gap-2 text-xl font-extrabold tracking-tight">
            <span className="h-2.5 w-2.5 rounded-full bg-accent" aria-hidden="true"></span>
            {appName}
          </NavLink>

          {contributor && (
            <span className="rounded-full bg-accent-soft px-2.5 py-0.5 text-xs font-semibold text-primary">
              Contributor{isTestModeContributor(profile) && " · test mode"}
            </span>
          )}

          {/* Desktop links */}
          <nav className="ml-6 hidden items-center gap-1 md:flex">
            {links.map((link) => (
              <NavLink
                key={link.to}
                to={link.to}
                end={link.end}
                className={({ isActive }) =>
                  `rounded-full px-3 py-1.5 text-sm font-medium transition-colors ${
                    isActive ? "bg-primary text-white" : "text-primary/70 hover:bg-primary/5"
                  }`
                }
              >
                {link.label}
              </NavLink>
            ))}
          </nav>

          <button
            onClick={handleSignOut}
            className="ml-auto flex items-center gap-1.5 rounded-full px-3 py-1.5 text-sm font-medium text-primary/70 hover:bg-primary/5"
          >
            <LogOut size={16} /> <span className="hidden sm:inline">Sign out</span>
          </button>
        </div>
      </header>

      <main className="mx-auto w-full max-w-5xl flex-1 px-4 pt-6 pb-24 md:pb-10">
        <Outlet />
      </main>

      {/* Bottom tab bar (phones only) */}
      <nav className="fixed inset-x-0 bottom-0 z-50 border-t border-primary/10 bg-white md:hidden">
        <div className={`mx-auto grid max-w-md ${contributor ? "grid-cols-4" : "grid-cols-2"}`}>
          {links.map((link) => {
            const Icon = link.icon
            return (
              <NavLink
                key={link.to}
                to={link.to}
                end={link.end}
                className={({ isActive }) =>
                  `flex flex-col items-center gap-1 py-2.5 text-xs font-medium ${
                    isActive ? "text-primary" : "text-primary/45"
                  }`
                }
              >
                <Icon size={20} />
                {link.label}
              </NavLink>
            )
          })}
        </div>
      </nav>
    </div>
  )
}

export default DashboardLayout
