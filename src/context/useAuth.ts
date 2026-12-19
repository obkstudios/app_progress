import { useContext } from "react"
import { AuthContext } from "./authContext"

// Use in any component: const { user, profile, loading, signOut } = useAuth()
// user is null when nobody is logged in.
export function useAuth() {
  const value = useContext(AuthContext)
  if (!value) throw new Error("useAuth must be used inside <AuthProvider>")
  return value
}

// For pages behind <RequireAuth>, where someone is always logged in.
// Same as useAuth(), but user is never null, so pages don't have to check.
export function useSignedInUser() {
  const { user, profile } = useAuth()
  if (!user) throw new Error("useSignedInUser must be used on a page inside <RequireAuth>")
  return { user, profile }
}
