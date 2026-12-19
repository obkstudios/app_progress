import { Navigate, Outlet } from "react-router-dom"
import { useAuth } from "../context/useAuth"
import { isContributor } from "../lib/roles"
import Loader from "./Loader"

// Route guard: pages nested under this route are for contributors only.
// Students who open a contributor URL are sent back to their feed.
//
// This is UX only. A student could bypass it in their browser, but Supabase
// RLS would still refuse their uploads and edits. RLS is the real security.
function RequireContributor() {
  const { profile, loading } = useAuth()

  if (loading) return <Loader />
  if (!isContributor(profile)) return <Navigate to="/student" replace />
  return <Outlet />
}

export default RequireContributor
