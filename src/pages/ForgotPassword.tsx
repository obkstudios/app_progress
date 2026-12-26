import { useState, type SubmitEvent } from "react"
import { Link, useLocation } from "react-router-dom"
import { ArrowLeft, MailCheck } from "lucide-react"
import { supabase } from "../lib/supabase"
import AuthShell from "../components/AuthShell"
import { Field, FormError, SubmitButton } from "../components/Field"
import { useDocumentTitle } from "../hooks/useDocumentTitle"

// Step 1 of resetting a password: ask for the email and send a reset link.
// The link opens /reset-password (ResetPassword.tsx), which is step 2.
function ForgotPassword() {
  // The login page passes along whatever email was already typed there.
  const location = useLocation()
  const [email, setEmail] = useState<string>(location.state?.email ?? "")
  const [sending, setSending] = useState(false)
  const [sent, setSent] = useState(false)
  const [errorMessage, setErrorMessage] = useState("")
  useDocumentTitle("Reset password")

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

  if (sent) {
    return (
      <AuthShell
        title="Check your email"
        subtitle={
          // "If an account exists": we never reveal who has an account.
          <>
            If an account exists for <span className="font-semibold break-all text-primary">{email}</span>, a reset link is on
            its way. It can take a minute, and sometimes lands in spam.
          </>
        }
        footer={<Link to="/login" className="font-semibold text-primary underline-offset-4 hover:underline">Back to log in</Link>}
      >
        <span className="mb-6 grid h-14 w-14 place-items-center rounded-2xl bg-success-soft text-success ring-1 ring-green-600/15">
          <MailCheck size={28} />
        </span>
        <button onClick={() => setSent(false)} className="btn btn-outline btn-block">Use a different email</button>
      </AuthShell>
    )
  }

  return (
    <AuthShell
      title="Reset your password"
      subtitle="Enter the email you signed up with and we'll send you a link to choose a new password."
      footer={
        <Link to="/login" className="inline-flex items-center gap-1.5 font-semibold text-primary underline-offset-4 hover:underline">
          <ArrowLeft size={15} /> Back to log in
        </Link>
      }
    >
      <form onSubmit={handleSubmit} className="space-y-5">
        <Field
          label="Email"
          type="email"
          name="email"
          autoComplete="email"
          inputMode="email"
          autoCapitalize="none"
          spellCheck={false}
          value={email}
          onChange={(e) => setEmail(e.target.value)}
          placeholder="you@st.knust.edu.gh"
          aria-invalid={errorMessage ? true : undefined}
          required
        />
        {errorMessage && <FormError>{errorMessage}</FormError>}
        <SubmitButton busy={sending} busyLabel="Sending…">Send reset link</SubmitButton>
      </form>
    </AuthShell>
  )
}

export default ForgotPassword
