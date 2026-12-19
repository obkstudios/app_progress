import { createContext } from "react"
import type { Session, User } from "@supabase/supabase-js"
import type { Profile } from "../types/database"

export type AuthValue = {
  session: Session | null
  user: User | null
  profile: Profile | null
  loading: boolean
  signOut: () => Promise<void>
}

// The shared "box" that holds the logged-in user. AuthProvider fills it,
// useAuth() reads it. Kept in its own file so each file exports one kind of thing.
export const AuthContext = createContext<AuthValue | null>(null)
