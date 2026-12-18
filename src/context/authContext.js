import { createContext } from "react"

// The shared "box" that holds the logged-in user. AuthProvider fills it,
// useAuth() reads it. Kept in its own file so each file exports one kind of thing.
export const AuthContext = createContext(null)
