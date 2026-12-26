import { useId, useState, type InputHTMLAttributes, type ReactNode } from "react"
import { CircleAlert, Eye, EyeOff } from "lucide-react"

// A labelled text box with an optional hint underneath, used on every form.
//
// The label is tied to the box (htmlFor/id), so tapping the label focuses
// the box and screen readers read the label out. The hint is tied to the
// box too (aria-describedby), so it is read after the label.
type FieldProps = InputHTMLAttributes<HTMLInputElement> & {
  label: string
  hint?: ReactNode
  aside?: ReactNode // something on the label's line, on the right (e.g. "Forgot password?")
}

export function Field({ label, hint, aside, id, className = "", ...input }: FieldProps) {
  const autoId = useId()
  const inputId = id ?? autoId
  const hintId = `${inputId}-hint`
  return (
    <div className={className}>
      <div className="flex items-baseline justify-between gap-3">
        <label htmlFor={inputId} className="field-label">{label}</label>
        {aside}
      </div>
      <input id={inputId} className="field-input" aria-describedby={hint ? hintId : undefined} {...input} />
      {hint && <p id={hintId} className="field-hint">{hint}</p>}
    </div>
  )
}

// A password box with an eye button that shows or hides what was typed.
export function PasswordField(props: Omit<FieldProps, "type">) {
  const [visible, setVisible] = useState(false)
  const autoId = useId()
  const inputId = props.id ?? autoId
  const { label, hint, aside, className = "", ...input } = props
  const hintId = `${inputId}-hint`
  return (
    <div className={className}>
      <div className="flex items-baseline justify-between gap-3">
        <label htmlFor={inputId} className="field-label">{label}</label>
        {aside}
      </div>
      <div className="relative">
        <input
          {...input}
          id={inputId}
          type={visible ? "text" : "password"}
          className="field-input pr-12"
          aria-describedby={hint ? hintId : undefined}
          // Phones shouldn't "correct" or capitalise passwords.
          autoCapitalize="none"
          autoCorrect="off"
          spellCheck={false}
        />
        <button
          type="button"
          onClick={() => setVisible(!visible)}
          aria-label={visible ? "Hide password" : "Show password"}
          aria-pressed={visible}
          className="absolute top-1/2 right-1.5 grid h-9 w-9 -translate-y-1/2 place-items-center rounded-lg text-primary/45 transition-colors hover:bg-primary/5 hover:text-primary"
        >
          {visible ? <EyeOff size={18} /> : <Eye size={18} />}
        </button>
      </div>
      {hint && <p id={hintId} className="field-hint">{hint}</p>}
    </div>
  )
}

// The red box with a form's error message. role="alert" makes screen
// readers announce it the moment it appears.
export function FormError({ children }: { children: ReactNode }) {
  return (
    <p role="alert" className="form-error fade-in">
      <CircleAlert size={17} className="mt-px shrink-0" />
      <span>{children}</span>
    </p>
  )
}

// A full-width button that shows a spinner and a "…ing" label while busy.
export function SubmitButton({ busy, busyLabel, children, tone = "accent" }: {
  busy: boolean
  busyLabel: string
  children: ReactNode
  tone?: "accent" | "primary"
}) {
  return (
    <button type="submit" disabled={busy} aria-busy={busy} className={`btn btn-lg btn-block ${tone === "accent" ? "btn-accent" : "btn-primary"}`}>
      {busy ? <><span className="spinner" aria-hidden="true" /> {busyLabel}</> : children}
    </button>
  )
}
