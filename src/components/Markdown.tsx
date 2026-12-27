import ReactMarkdown, { type Components, type ExtraProps } from "react-markdown"
import rehypeKatex from "rehype-katex"
import remarkGfm from "remark-gfm"
import remarkMath from "remark-math"
import "katex/dist/katex.min.css"
import Callout from "./Callout"
import Visual from "./visuals/Visual"
import { headingId } from "../lib/sections"

// Turns markdown text into formatted notes: **bold**, lists, | tables |,
// and LaTeX maths ($inline$ or $on its own line$). A ~~~visual block
// becomes an animation (components/visuals, lib/visuals.ts).
//
// Safe for text we didn't write: react-markdown never runs HTML found in the
// text, and it removes dangerous links such as javascript:...
// The look of the notes is set by .notes in index.css.

type HastNode = NonNullable<ExtraProps["node"]>
function textOf(node: HastNode | HastNode["children"][number]): string {
  if (node.type === "text") return node.value
  if ("children" in node) return node.children.map(textOf).join("")
  return ""
}

const components: Components = {
  // Open links in a new tab, so students don't lose their place.
  a: ({ href, children }) => <a href={href} target="_blank" rel="noopener noreferrer">{children}</a>,
  // Subheadings get an id, so "In this part" on the topic page can jump to them.
  h3: ({ node, children }) => <h3 id={node ? headingId(textOf(node)) : undefined}>{children}</h3>,
  // Wide tables scroll sideways by themselves instead of stretching the page.
  table: ({ children }) => <div className="overflow-x-auto"><table>{children}</table></div>,
  // "> **Pause and think.** …" and other labelled quotes become styled boxes.
  blockquote: ({ node, children }) => <Callout node={node}>{children}</Callout>,
  // A code block marked "visual" holds an animation's JSON: draw it instead.
  pre: ({ node, children }) => {
    const code = node?.children[0]
    const classes = code?.type === "element" ? code.properties.className : undefined
    if (code?.type === "element" && Array.isArray(classes) && classes.includes("language-visual")) {
      const source = code.children.map((child) => (child.type === "text" ? child.value : "")).join("")
      return <Visual source={source} />
    }
    return <pre>{children}</pre>
  },
}
// For one-line text inside buttons and lists, where a paragraph isn't allowed.
const inlineComponents: Components = { ...components, p: ({ children }) => <>{children}</> }

function Markdown({ children, inline = false }: { children: string; inline?: boolean }) {
  const content = (
    <ReactMarkdown
      remarkPlugins={[remarkGfm, remarkMath]}
      rehypePlugins={[rehypeKatex]}
      components={inline ? inlineComponents : components}
    >
      {children}
    </ReactMarkdown>
  )
  return inline ? <span className="min-w-0 break-words">{content}</span> : <div className="notes">{content}</div>
}

export default Markdown
