// Splits a topic's markdown into sections, one per "## " heading, so each
// section can be shown as its own card.
//
// Lines inside code blocks (``` or ~~~, which visuals use) are skipped, so a
// "## " that is really code never starts a new section. Any text before the first heading becomes a
// section with no title.

export type NoteSection = { title: string | null; markdown: string }

export function splitSections(markdown: string): NoteSection[] {
  const sections: NoteSection[] = []
  let current: string[] = []
  let title: string | null = null
  let inCode = false

  function finish() {
    const text = current.join("\n").trim()
    if (text) sections.push({ title, markdown: text })
  }

  for (const line of markdown.split("\n")) {
    const trimmed = line.trimStart()
    if (trimmed.startsWith("```") || trimmed.startsWith("~~~")) inCode = !inCode
    if (!inCode && line.startsWith("## ")) {
      finish()
      current = []
      title = line.slice(3).trim()
    }
    current.push(line)
  }
  finish()
  return sections
}

// Rough reading time for one part: about 200 words a minute, at least 1.
// Formulas are counted as words too, which is fair: they take time to read.
// A visual's JSON isn't read, so it counts as a flat 60 words (about 20 s).
export function readMinutes(markdown: string): number {
  const visuals = markdown.match(/^~~~visual[\s\S]*?^~~~\s*$/gm) ?? []
  const prose = markdown.replace(/^~~~visual[\s\S]*?^~~~\s*$/gm, "")
  const words = prose.split(/\s+/).filter(Boolean).length + visuals.length * 60
  return Math.max(1, Math.round(words / 200))
}
