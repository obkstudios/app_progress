import { useState, type SubmitEvent } from "react"
import { Link } from "react-router-dom"
import { CircleCheck } from "lucide-react"
import { supabase } from "../lib/supabase"
import { useAuth } from "../context/useAuth"
import Loader from "../components/Loader"
import AuthShell from "../components/AuthShell"
import { FormError, PasswordField, SubmitButton } from "../components/Field"
import { useDocumentTitle } from "../hooks/useDocumentTitle"

// Step 2 of resetting a password: the page the emailed link opens.
//
// The link itself logs the user in (the Supabase client reads a token from the
// address). So a session means the link worked; no session means it's expired,
// already used, or the page was opened without a link.
function ResetPassword() {
  const { user, loading } = useAuth()
  const [password, setPassword] = useState("")
  const [confirmation, setConfirmation] = useState("")
  const [saving, setSaving] = useState(false)
  const [done, setDone] = useState(false)
  const [errorMessage, setErrorMessage] = useState("")
  useDocumentTitle("New password")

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

  if (!user) {
    return (
      <AuthShell
        title="This link doesn't work"
        subtitle="It may have expired or already been used. Request a new one, then open the newest email."
      >
        <Link to="/forgot-password" className="btn btn-lg btn-block btn-accent">Get a new link</Link>
      </AuthShell>
    )
  }

  if (done) {
    return (
      <AuthShell title="Password changed" subtitle="Use your new password next time you log in. Any other devices have been logged out.">
        <span className="mb-6 grid h-14 w-14 place-items-center rounded-2xl bg-success-soft text-success ring-1 ring-green-600/15">
          <CircleCheck size={28} />
        </span>
        <Link to="/home" replace className="btn btn-lg btn-block btn-accent">Continue</Link>
      </AuthShell>
    )
  }

  // Shown under the second box once something is typed in it.
  const matchHint = confirmation === ""
    ? undefined
    : confirmation === password
      ? <span className="font-semibold text-success">Passwords match</span>
      : "Keep typing: the two passwords don't match yet."

  return (
    <AuthShell title="Choose a new password" subtitle={<>For <span className="font-semibold break-all text-primary">{user.email}</span></>}>
      <form onSubmit={handleSubmit} className="space-y-5">
        <PasswordField
          label="New password"
          name="new-password"
          autoComplete="new-password"
          value={password}
          onChange={(e) => setPassword(e.target.value)}
          required
        />
        <PasswordField
          label="Type it again"
          name="confirm-password"
          autoComplete="new-password"
          value={confirmation}
          onChange={(e) => setConfirmation(e.target.value)}
          hint={matchHint}
          required
        />
        {errorMessage && <FormError>{errorMessage}</FormError>}
        <SubmitButton busy={saving} busyLabel="Saving…">Change password</SubmitButton>
      </form>
    </AuthShell>
  )
}

export default ResetPassword
