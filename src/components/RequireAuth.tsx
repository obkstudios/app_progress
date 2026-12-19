import { Navigate, Outlet } from "react-router-dom"
import { useAuth } from "../context/useAuth"
import Loader from "./Loader"

// Route guard: pages nested under this route need a logged-in user.
// Logged-out visitors are sent to /login.
function RequireAuth() {
  const { session, loading } = useAuth()

  if (loading) return <Loader />
  if (!session) return <Navigate to="/login" replace />
  return <Outlet />
}

export default RequireAuth
