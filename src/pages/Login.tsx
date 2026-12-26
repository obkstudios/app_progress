import { Link, useNavigate } from "react-router-dom"
import { useState, useEffect, type SubmitEvent } from "react"
import { supabase } from "../lib/supabase"
import AuthShell from "../components/AuthShell"
import { Field, FormError, PasswordField, SubmitButton } from "../components/Field"
import { useDocumentTitle } from "../hooks/useDocumentTitle"

function Login() {
  const navigate = useNavigate()
  const [email, setEmail] = useState("")
  const [loginError, setLoginError] = useState("")
  const [password, setPassword] = useState("")
  const [loading, setLoading] = useState(false)
  useDocumentTitle("Log in")

  useEffect(() => {
    async function checkSession() {
      const { data, error } = await supabase.auth.getSession()

      if (error) {
        console.log(error.message)
        return
      }
      if (data.session) {
        navigate("/home")
      }
    }
    checkSession()
  }, [navigate])

  async function handleSubmit(e: SubmitEvent<HTMLFormElement>) {
    e.preventDefault()
    setLoginError("")
    try {
      setLoading(true)

      const { error } = await supabase.auth.signInWithPassword({
        email,
        password
      })
      if (error) {
        console.log("Login error: ", error)
        setLoginError("Invalid email or password. Please try again.")
        return
      }
      navigate("/home")
    }
    catch (err) {
      console.log("Something went wrong.")
      console.log(err)
      setLoginError("Unable to connect. Please check your internet connection and try again.")
    }
    finally {
      setLoading(false)
    }
  }

  return (
    <AuthShell
      title="Welcome back"
      subtitle="Log in to pick up your notes where you left off."
      footer={
        <>
          Don't have an account?{" "}
          <Link to="/signup" className="font-semibold text-primary underline-offset-4 hover:underline">Create one</Link>
        </>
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
          aria-invalid={loginError ? true : undefined}
          required
        />

        <PasswordField
          label="Password"
          name="password"
          autoComplete="current-password"
          value={password}
          onChange={(e) => setPassword(e.target.value)}
          aria-invalid={loginError ? true : undefined}
          required
          aside={
            // The email typed so far is passed along, so it's already filled in there.
            <Link
              to="/forgot-password"
              state={{ email }}
              className="text-[0.8125rem] font-semibold text-primary/60 underline-offset-4 hover:text-primary hover:underline"
            >
              Forgot password?
            </Link>
          }
        />

        {loginError && <FormError>{loginError}</FormError>}

        <div className="pt-1">
          <SubmitButton busy={loading} busyLabel="Logging in…">Log in</SubmitButton>
        </div>
      </form>
    </AuthShell>
  )
}

export default Login
