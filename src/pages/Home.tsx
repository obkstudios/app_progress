import { useEffect, useState } from "react"
import { Navigate } from "react-router-dom"
import { supabase } from "../lib/supabase"
import { useSignedInUser } from "../context/useAuth"
import Loader from "../components/Loader"

// Login sends everyone here. This page shows nothing itself: it checks
// whether the user has picked any courses yet and forwards them:
//   no courses yet -> /courses?welcome=1 (pick your courses)
//   has courses    -> /student (the course feed)
function Home() {
  const { user, profile } = useSignedInUser()
  const [destination, setDestination] = useState<string | null>(null)

  useEffect(() => {
    async function decide() {
      const { count, error } = await supabase
        .from("enrollments")
        .select("id", { count: "exact", head: true })
        .eq("profile_id", user.id)
      if (error) console.log("Could not count enrollments:", error.message)
      setDestination((count ?? 0) > 0 ? "/student" : "/courses?welcome=1")
    }
    decide()
  }, [user.id])

  // The profile row is created by a database trigger at signup. If it's
  // missing, nothing else will work, so say so clearly.
  if (!profile) {
    return (
      <div className="mx-auto max-w-md px-4 py-20 text-center">
        <h1 className="text-xl font-bold">We couldn't find your profile</h1>
        <p className="mt-2 text-sm text-primary/70">
          Your account exists but has no profile yet. Please contact the Lectify team.
        </p>
      </div>
    )
  }

  if (!destination) return <Loader />
  return <Navigate to={destination} replace />
}

export default Home
