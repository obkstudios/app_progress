import { useState, type ReactNode } from "react"
import type { ExtraProps } from "react-markdown"
import { BookOpen, Brain, Calculator, ChevronDown, Eye, Lightbulb, TriangleAlert, type LucideIcon } from "lucide-react"

// Turns a markdown blockquote that starts with a bold label into a styled
// box. The label decides the look (see docs/output-spec.md, section 2):
//
//   > **Pause and think.** A question…        tap-to-reveal question
//   >
//   > **Answer.** The answer…                  (hidden until tapped)
//
//   > **Try it yourself.** A calculation…      same, for practice sums
//   > **Picture it.** An everyday comparison…  analogy
//   > **Watch out.** A common mistake…         warning
//   > **Additional explanation.** …            material not from the lecture
//   > **Anything else.** …                     key idea
//
// A blockquote with no bold label stays an ordinary quote.

type Kind = "think" | "try" | "picture" | "warning" | "extra" | "key"
type HastNode = NonNullable<ExtraProps["node"]>
type HastChild = HastNode["children"][number]

const KINDS: { match: RegExp; kind: Kind; icon: LucideIcon; reveal?: string }[] = [
  { match: /^pause and think/i, kind: "think", icon: Brain, reveal: "Reveal the answer" },
  { match: /^try it/i, kind: "try", icon: Calculator, reveal: "Show the working" },
  { match: /^picture it/i, kind: "picture", icon: Eye },
  { match: /^(watch out|common mix-up)/i, kind: "warning", icon: TriangleAlert },
  { match: /^additional explanation/i, kind: "extra", icon: BookOpen },
]

function textOf(node: HastChild): string {
  if (node.type === "text") return node.value
  if (node.type === "element") return node.children.map(textOf).join("")
  return ""
}

// The bold text a paragraph starts with, e.g. "Pause and think.", or null.
function leadingLabel(node: HastChild): string | null {
  if (node.type !== "element" || node.tagName !== "p") return null
  const first = node.children[0]
  return first?.type === "element" && first.tagName === "strong" ? textOf(first).trim() : null
}

function Callout({ node, children }: { node?: HastNode; children?: ReactNode }) {
  const [open, setOpen] = useState(false)

  const blocks = node?.children ?? []
  const firstBlock = blocks.find((b) => b.type === "element")
  const label = firstBlock ? leadingLabel(firstBlock) : null
  if (!label) return <blockquote>{children}</blockquote>

  const found = KINDS.find((k) => k.match.test(label))
  const kind: Kind = found?.kind ?? "key"
  const Icon = found?.icon ?? Lightbulb

  // For reveal boxes, split at the paragraph that starts with "Answer.".
  // react-markdown gives one React child per markdown child, in order, so
  // the same position splits both lists. If that ever stops being true we
  // show everything instead of hiding the wrong part.
  const items = Array.isArray(children) ? children : [children]
  const answerAt = blocks.findIndex((b) => /^answer/i.test(leadingLabel(b) ?? ""))
  const canReveal = found?.reveal !== undefined && answerAt > 0 && items.length === blocks.length
  const question = canReveal ? items.slice(0, answerAt) : items
  const answer = canReveal ? items.slice(answerAt) : null

  return (
    <aside className={`callout callout-${kind}`}>
      <p className="callout-label">
        <Icon size={16} aria-hidden="true" /> {label.replace(/[.:]$/, "")}
      </p>
      <div className="callout-body">{question}</div>
      {answer && (
        <>
          <button
            type="button"
            onClick={() => setOpen(!open)}
            aria-expanded={open}
            className="callout-toggle"
          >
            {open ? "Hide it again" : found?.reveal}
            <ChevronDown size={16} className={`transition-transform duration-300 ${open ? "rotate-180" : ""}`} aria-hidden="true" />
          </button>
          {/* The answer slides open (index.css). inert: while closed, it can't be tabbed to or read out. */}
          <div className="callout-answer" data-open={open} inert={!open}>
            <div className="min-h-0 overflow-hidden">
              <div className="callout-answer-inner">{answer}</div>
            </div>
          </div>
        </>
      )}
    </aside>
  )
}

export default Callout
