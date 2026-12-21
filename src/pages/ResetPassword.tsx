import { useState, type SubmitEvent } from "react"
import { Link } from "react-router-dom"
import { CheckCircle2, Eye, EyeOff } from "lucide-react"
import { supabase } from "../lib/supabase"
import { useAuth } from "../context/useAuth"
import Loader from "../components/Loader"

// Step 2 of resetting a password: the page the emailed link opens.
//
// The link itself logs the user in (the Supabase client reads a token from the
// address). So a session means the link worked; no session means it's expired,
// already used, or the page was opened without a link.
function ResetPassword() {
  const { user, loading } = useAuth()
  const [password, setPassword] = useState("")
  const [confirmation, setConfirmation] = useState("")
  const [showPassword, setShowPassword] = useState(false)
  const [saving, setSaving] = useState(false)
  const [done, setDone] = useState(false)
  const [errorMessage, setErrorMessage] = useState("")

  async function handleSubmit(e: SubmitEvent<HTMLFormElement>) {
    e.preventDefault()
    setErrorMessage("")
    if (password !== confirmation) {
      setErrorMessage("The two passwords don't match.")
      return
    }
    setSaving(true)
    const { error } = await supabase.auth.updateUser({ password })
    if (error) {
      console.log("Password update error:", error.code, error.message)
      setSaving(false)
      if (error.code === "same_password") setErrorMessage("That's already your password. Choose a new one.")
      // Supabase's message says which rule was broken, e.g. the minimum length.
      else if (error.code === "weak_password") setErrorMessage(error.message)
      else setErrorMessage("We couldn't change your password. Request a new reset link and try again.")
      return
    }
    // Log out every other device, in case someone else knew the old password.
    await supabase.auth.signOut({ scope: "others" })
    setSaving(false)
    setDone(true)
  }

  if (loading) return <Loader />

  const inputClass = "w-full rounded-3xl border-2 border-primary/50 px-4 py-2 pr-12"

  return (
    <div className="flex min-h-screen items-center justify-center bg-cream px-4">
      <div className="w-full max-w-md rounded-3xl border border-primary/10 bg-white p-8 shadow-sm">
        {!user ? (
          <div className="text-center">
            <h1 className="text-2xl font-bold">This link doesn't work</h1>
            <p className="mt-3 text-gray-600">It may have expired or already been used. Request a new one and open the newest email.</p>
            <Link to="/forgot-password" className="mt-6 block rounded-3xl bg-accent px-4 py-2 text-lg font-semibold hover:bg-accent-hover">
              Get a new link
            </Link>
          </div>
        ) : done ? (
          <div className="text-center">
            <CheckCircle2 size={48} className="mx-auto text-green-600" />
            <h1 className="mt-4 text-2xl font-bold">Password changed</h1>
            <p className="mt-3 text-gray-600">Use your new password next time you log in.</p>
            <Link to="/home" replace className="mt-6 block rounded-3xl bg-accent px-4 py-2 text-lg font-semibold hover:bg-accent-hover">
              Continue
            </Link>
          </div>
        ) : (
          <form onSubmit={handleSubmit}>
            <h1 className="text-2xl font-bold">Choose a new password</h1>
            <p className="mt-1 break-words text-gray-600">For {user.email}</p>

            <label className="mt-6 block text-lg font-semibold" htmlFor="new-password">New password</label>
            <div className="relative">
              <input
                type={showPassword ? "text" : "password"}
                id="new-password"
                autoComplete="new-password"
                className={inputClass}
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                required
              />
              <button
                type="button"
                aria-label={showPassword ? "Hide passwords" : "Show passwords"}
                className="absolute right-4 top-1/2 -translate-y-1/2"
                onClick={() => setShowPassword(!showPassword)}
              >
                {showPassword ? <EyeOff size={20} /> : <Eye size={20} />}
              </button>
            </div>

            <label className="mt-4 block text-lg font-semibold" htmlFor="confirm-password">Type it again</label>
            <input
              type={showPassword ? "text" : "password"}
              id="confirm-password"
              autoComplete="new-password"
              className={inputClass}
              value={confirmation}
              onChange={(e) => setConfirmation(e.target.value)}
              required
            />
            {errorMessage && <p role="alert" className="mt-3 text-sm text-red-600">{errorMessage}</p>}

            <button
              type="submit"
              disabled={saving}
              className="mt-6 w-full rounded-3xl bg-accent px-4 py-2 text-lg font-semibold text-primary hover:bg-accent-hover disabled:opacity-60"
            >
              {saving ? "Saving…" : "Change password"}
            </button>
          </form>
        )}
      </div>
    </div>
  )
}

export default ResetPassword
