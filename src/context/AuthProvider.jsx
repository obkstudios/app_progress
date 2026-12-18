import { useEffect, useState } from "react"
import { supabase } from "../lib/supabase"
import { AuthContext } from "./authContext"

// Wraps the whole app (see main.jsx). It keeps track of:
//   session: the Supabase login session (null when logged out)
//   profile: the user's row in public.profiles (name, university, is_contributor...)
//   loading: true until we know whether someone is logged in
function AuthProvider({ children }) {
  const [session, setSession] = useState(null)
  const [profile, setProfile] = useState(null)
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    let active = true

    async function loadProfile(newSession) {
      let newProfile = null
      if (newSession) {
        const { data, error } = await supabase
          .from("profiles")
          .select("id, full_name, university_id, program, year_group, is_contributor")
          .eq("id", newSession.user.id)
          .maybeSingle()
        if (error) console.log("Could not load profile:", error.message)
        newProfile = data
      }
      if (!active) return
      setSession(newSession)
      setProfile(newProfile)
      setLoading(false)
    }

    // Supabase calls this on page load (INITIAL_SESSION), on login, logout and
    // token refresh. We load the profile in a setTimeout because Supabase warns
    // against awaiting other Supabase calls directly inside this callback.
    const { data } = supabase.auth.onAuthStateChange((_event, newSession) => {
      setTimeout(() => loadProfile(newSession), 0)
    })

    return () => {
      active = false
      data.subscription.unsubscribe()
    }
  }, [])

  async function signOut() {
    await supabase.auth.signOut()
  }

  const value = { session, user: session?.user ?? null, profile, loading, signOut }
  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>
}

export default AuthProvider
