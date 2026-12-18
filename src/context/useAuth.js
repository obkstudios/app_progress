import { useContext } from "react"
import { AuthContext } from "./authContext"

// Use in any component: const { user, profile, loading, signOut } = useAuth()
export function useAuth() {
  const value = useContext(AuthContext)
  if (!value) throw new Error("useAuth must be used inside <AuthProvider>")
  return value
}
