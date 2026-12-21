import { useState, type SubmitEvent } from "react"
import { Link, useLocation } from "react-router-dom"
import { MailCheck } from "lucide-react"
import { supabase } from "../lib/supabase"

// Step 1 of resetting a password: ask for the email and send a reset link.
// The link opens /reset-password (ResetPassword.tsx), which is step 2.
function ForgotPassword() {
  // The login page passes along whatever email was already typed there.
  const location = useLocation()
  const [email, setEmail] = useState<string>(location.state?.email ?? "")
  const [sending, setSending] = useState(false)
  const [sent, setSent] = useState(false)
  const [errorMessage, setErrorMessage] = useState("")

  async function handleSubmit(e: SubmitEvent<HTMLFormElement>) {
    e.preventDefault()
    setErrorMessage("")
    setSending(true)
    const { error } = await supabase.auth.resetPasswordForEmail(email, {
      // This address must be in Supabase's Redirect URLs list
      // (Authentication > URL Configuration).
      redirectTo: `${window.location.origin}/reset-password`,
    })
    setSending(false)

    if (error) {
      console.log("Reset email error:", error.code, error.message)
      setErrorMessage(
        error.status === 429
          ? "Too many reset emails have been requested. Please wait a while and try again."
          : "We couldn't send the email. Check your connection and try again.",
      )
      return
    }
    setSent(true)
  }

  return (
    <div className="flex min-h-screen items-center justify-center bg-cream px-4">
      <div className="w-full max-w-md rounded-3xl border border-primary/10 bg-white p-8 shadow-sm">
        {sent ? (
          <div className="text-center">
            <div className="mx-auto mb-6 grid h-20 w-20 place-items-center rounded-full bg-green-50">
              <MailCheck size={40} className="text-green-600" />
            </div>
            <h1 className="text-2xl font-bold">Check your email</h1>
            {/* "If an account exists": we never reveal who has an account. */}
            <p className="mt-3 text-gray-600">
              If an account exists for <span className="font-semibold break-all text-primary">{email}</span>, a reset link is on
              its way. Check your spam folder too.
            </p>
            <button onClick={() => setSent(false)} className="mt-6 text-sm font-semibold underline underline-offset-4 hover:text-accent">
              Use a different email
            </button>
          </div>
        ) : (
          <form onSubmit={handleSubmit}>
            <h1 className="text-2xl font-bold">Reset your password</h1>
            <p className="mt-1 text-gray-600">We'll send a reset link to your email.</p>

            <label className="mt-6 block text-lg font-semibold" htmlFor="email">Email</label>
            <input
              type="email"
              id="email"
              autoComplete="email"
              className="w-full rounded-3xl border-2 border-primary/50 px-4 py-2"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              placeholder="example@gmail.com"
              required
            />
            {errorMessage && <p role="alert" className="mt-3 text-sm text-red-600">{errorMessage}</p>}

            <button
              type="submit"
              disabled={sending}
              className="mt-6 w-full rounded-3xl bg-accent px-4 py-2 text-lg font-semibold text-primary hover:bg-accent-hover disabled:opacity-60"
            >
              {sending ? "Sending…" : "Send reset link"}
            </button>
          </form>
        )}

        <p className="mt-6 text-center text-sm">
          <Link to="/login" className="font-semibold underline-offset-4 hover:text-accent hover:underline">Back to log in</Link>
        </p>
      </div>
    </div>
  )
}

export default ForgotPassword
