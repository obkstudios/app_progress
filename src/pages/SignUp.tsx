import { Link, useNavigate } from "react-router-dom"
import { useState, useEffect, useId, type KeyboardEvent, type SubmitEvent } from "react"
import { programs } from "./programs"
import { appName } from "../config"
import { supabase } from "../lib/supabase"
import { Check, MailCheck } from "lucide-react"
import AuthShell from "../components/AuthShell"
import { Field, FormError, PasswordField, SubmitButton } from "../components/Field"
import { useDocumentTitle } from "../hooks/useDocumentTitle"
import type { University } from "../types/database"

type SignUpData = {
  fullName: string
  email: string
  password: string
  university: string // the university id, not its name
  year: number
  program: string
}

function SignUpForm() {

  const [fullName, setFullName] = useState("")
  const [email, setEmail] = useState("")
  const [password, setPassword] = useState("")
  const [university, setUniversity] = useState("")
  const [uniList, setUniList] = useState<University[]>([])
  const [year, setYear] = useState("")
  const [program, setProgram] = useState("")
  const [signUpMessage, setSignUpMessage] = useState("")
  const [formError, setFormError] = useState("")
  const [submitting, setSubmitting] = useState(false)
  useDocumentTitle(signUpMessage ? "Check your email" : "Create account")

  useEffect(() => {
    async function fetchUni() {
      const { data, error } = await supabase.from("universities").select("id, name")
      console.log("Universities:", data)

      if (error) {
        console.log(error)
        return
      }
      setUniList(data)
      // For now KNUST is the only university, so pick it automatically.
      if (data.length === 1) setUniversity(data[0].id)

    }
    fetchUni();
  }, [])

  const navigate = useNavigate();

  function handleSubmit(e: SubmitEvent<HTMLFormElement>) {
    e.preventDefault()
    setFormError("")
    // The Courses page matches this name against the programme course lists,
    // so it must be one of the names in programs.ts, not free text.
    if (!programs.includes(program)) {
      setFormError("Please pick your programme from the list under the Programme of study box.")
      return
    }
    const formData = {
      fullName: fullName,
      email: email,
      password: password,
      university: university,
      year: Number(year),
      program: program,
    }
    supabaseSignUp(formData)
  }

  async function supabaseSignUp(formData: SignUpData) {
    setSubmitting(true)
    const { data, error } = await supabase.auth.signUp({
      email: formData.email,
      password: formData.password,
      options: {
        data: {
          full_name: formData.fullName,
          university_id: formData.university,
          year_group: formData.year,
          program: formData.program
        },
        emailRedirectTo: "http://localhost:5173/login"
      }
    })
    setSubmitting(false)
    if (error) {
      console.log(error.message)
      setFormError(error.message)
      return
    }
    if (!data.session) {
      setSignUpMessage("Account created! Please check your email to confirm your account")
    } else {
      navigate("/login")
    }
  }

  if (signUpMessage) {
    return (
      <AuthShell
        title="Check your email"
        subtitle={
          <>
            We've sent a confirmation link to <span className="font-semibold break-all text-primary">{email}</span>.
            Open it to verify your account and start using {appName}.
          </>
        }
        footer="Nothing there after a minute? Check your spam or junk folder."
      >
        <span className="mb-6 grid h-14 w-14 place-items-center rounded-2xl bg-success-soft text-success ring-1 ring-green-600/15">
          <MailCheck size={28} />
        </span>
        <Link to="/login" className="btn btn-lg btn-block btn-accent">Go to log in</Link>
      </AuthShell>
    )
  }

  // With only one university there's nothing to choose, so the box is
  // shown as plain text instead of a one-option dropdown.
  const onlyUniversity = uniList.length === 1 ? uniList[0] : null

  return (
    <AuthShell
      wide
      title={`Create your ${appName} account`}
      subtitle="A few details so we can show you the right courses."
      footer={
        <>
          Already have an account?{" "}
          <Link to="/login" className="font-semibold text-primary underline-offset-4 hover:underline">Log in</Link>
        </>
      }
    >
      <form onSubmit={handleSubmit} className="space-y-5">
        <Field
          label="Full name"
          name="name"
          autoComplete="name"
          autoCapitalize="words"
          value={fullName}
          onChange={(e) => setFullName(e.target.value)}
          placeholder="Ama Mensah"
          required
        />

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
          hint="We'll send a link to confirm it's you."
          required
        />

        <PasswordField
          label="Password"
          name="new-password"
          autoComplete="new-password"
          value={password}
          onChange={(e) => setPassword(e.target.value)}
          required
        />

        <div className="h-px bg-primary/8" />

        <div className="grid gap-5 sm:grid-cols-[1fr_9rem]">
          <div>
            <label className="field-label" htmlFor="university">University</label>
            {onlyUniversity ? (
              <p id="university" className="field-input flex items-center gap-2 bg-sand/50 text-primary/80">
                <Check size={16} className="shrink-0 text-success" />
                <span className="truncate">{onlyUniversity.name}</span>
              </p>
            ) : (
              <select
                id="university"
                className="field-input"
                value={university}
                onChange={(e) => setUniversity(e.target.value)} required
              >
                <option value="" disabled>Select your university</option>
                {uniList.map((uni) =>
                  <option key={uni.id} value={uni.id}>{uni.name}</option>
                )}
              </select>
            )}
          </div>

          <div>
            <label className="field-label" htmlFor="year">Year</label>
            <select
              id="year"
              className="field-input"
              value={year}
              onChange={(e) => setYear(e.target.value)}
              required
            >
              <option value="" disabled>Select</option>
              {[1, 2, 3, 4, 5, 6].map((n) => <option key={n} value={n}>Year {n}</option>)}
            </select>
          </div>
        </div>

        <ProgramPicker value={program} onChange={setProgram} />

        {formError && <FormError>{formError}</FormError>}

        <div className="pt-1">
          <SubmitButton busy={submitting} busyLabel="Creating account…">Create account</SubmitButton>
        </div>
      </form>
    </AuthShell>
  )
}

// The programme box: type part of a name, then pick it from the list.
//
// It follows the standard "combobox" pattern, so it works by keyboard and
// with screen readers: ↑ and ↓ move through the list, Enter picks, Escape
// closes it.
function ProgramPicker({ value, onChange }: { value: string; onChange: (value: string) => void }) {
  const [open, setOpen] = useState(false)
  const [active, setActive] = useState(0) // which suggestion the arrow keys are on
  const listId = useId()

  const query = value.trim().toLowerCase()
  const matches = query ? programs.filter((name) => name.toLowerCase().includes(query)).slice(0, 8) : []
  const picked = programs.includes(value)
  const showList = open && query !== "" && !picked

  function pick(name: string) {
    onChange(name)
    setOpen(false)
  }

  function onKeyDown(e: KeyboardEvent<HTMLInputElement>) {
    if (!showList) return
    if (e.key === "ArrowDown") {
      e.preventDefault()
      setActive((i) => Math.min(i + 1, matches.length - 1))
    } else if (e.key === "ArrowUp") {
      e.preventDefault()
      setActive((i) => Math.max(i - 1, 0))
    } else if (e.key === "Enter" && matches[active]) {
      e.preventDefault() // pick, don't submit the form
      pick(matches[active])
    } else if (e.key === "Escape") {
      setOpen(false)
    }
  }

  return (
    <div className="relative">
      <label className="field-label" htmlFor="program">Programme of study</label>
      <div className="relative">
        <input
          id="program"
          role="combobox"
          aria-expanded={showList}
          aria-controls={listId}
          aria-autocomplete="list"
          aria-activedescendant={showList && matches[active] ? `${listId}-${active}` : undefined}
          autoComplete="off"
          className={`field-input ${picked ? "pr-10" : ""}`}
          value={value}
          placeholder="Start typing, e.g. Computer Science"
          onChange={(e) => { onChange(e.target.value); setOpen(true); setActive(0) }}
          onFocus={() => setOpen(true)}
          // A short wait, so a tap on a suggestion lands before the list closes.
          onBlur={() => setTimeout(() => setOpen(false), 120)}
          onKeyDown={onKeyDown}
          required
        />
        {picked && <Check size={18} className="pointer-events-none absolute top-1/2 right-3.5 -translate-y-1/2 text-success" aria-hidden="true" />}
      </div>

      {showList && (
        <ul
          id={listId}
          role="listbox"
          className="menu-in card absolute inset-x-0 top-full z-20 mt-1.5 max-h-64 overflow-y-auto p-1.5 shadow-[var(--shadow-pop)]"
          style={{ transformOrigin: "top center" }}
        >
          {matches.length > 0 ? (
            matches.map((name, i) => (
              <li
                key={name}
                id={`${listId}-${i}`}
                role="option"
                aria-selected={i === active}
                // onMouseDown, not onClick: it fires before the box loses focus.
                onMouseDown={(e) => { e.preventDefault(); pick(name) }}
                onMouseEnter={() => setActive(i)}
                className={`cursor-pointer rounded-lg px-3 py-2.5 text-sm ${i === active ? "bg-primary/[0.06]" : ""}`}
              >
                <Highlight text={name} query={query} />
              </li>
            ))
          ) : (
            <li className="px-3 py-2.5 text-sm text-primary/55">No programme matches “{value.trim()}”.</li>
          )}
        </ul>
      )}
    </div>
  )
}

// Shows the typed part of a suggestion in bold.
function Highlight({ text, query }: { text: string; query: string }) {
  const start = text.toLowerCase().indexOf(query)
  if (start < 0 || !query) return <>{text}</>
  return (
    <>
      {text.slice(0, start)}
      <strong className="font-bold">{text.slice(start, start + query.length)}</strong>
      {text.slice(start + query.length)}
    </>
  )
}

export default SignUpForm
