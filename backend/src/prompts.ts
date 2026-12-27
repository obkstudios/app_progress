// Loads a pass's prompt from backend/prompts/ and fills in {{placeholders}}.
//
// The prompt text is NOT in the code: you paste it into the .md files.
// Until a file has real text (anything outside <!-- comments -->), using it
// stops the pipeline with a clear message instead of sending an empty prompt.
import { readFile } from "node:fs/promises"
import { fileURLToPath } from "node:url"

export type PassName = "pass0-clean" | "pass1-outline" | "pass2-section" | "pass3-assessments"

export const PLACEHOLDERS = [
  "course_code",
  "course_name",
  "lecturer_name",
  "textbook_reference",
  "section_order",
  "section_title",
] as const
export type PromptValues = Partial<Record<(typeof PLACEHOLDERS)[number], string | number | null>>

export class PromptNotWritten extends Error {}

const folder = new URL("../prompts/", import.meta.url)

async function readPrompt(name: string): Promise<string> {
  return readFile(fileURLToPath(new URL(`${name}.md`, folder)), "utf8")
}

// house-rules.md + the pass's file, with the placeholders filled.
export async function loadPrompt(pass: PassName, values: PromptValues): Promise<string> {
  const [rules, body] = await Promise.all([readPrompt("house-rules"), readPrompt(pass)])
  for (const [name, text] of [["house-rules", rules], [pass, body]] as const) {
    if (!withoutComments(text)) {
      throw new PromptNotWritten(`backend/prompts/${name}.md has no prompt text yet. Paste the final prompt into it, then retry.`)
    }
  }
  return fillPlaceholders(`${withoutComments(rules)}\n\n${withoutComments(body)}`, values)
}

export function withoutComments(text: string): string {
  return text.replace(/<!--[\s\S]*?-->/g, "").trim()
}

// {{course_code}} -> "CSM 251". An unknown name, or a known one with no
// value, is an error: a prompt saying "{{lecturer_name}}" to the model is a bug.
export function fillPlaceholders(text: string, values: PromptValues): string {
  return text.replace(/\{\{\s*(\w+)\s*\}\}/g, (_match, name: string) => {
    if (!(PLACEHOLDERS as readonly string[]).includes(name)) throw new Error(`Unknown placeholder {{${name}}} in a prompt file.`)
    const value = values[name as keyof PromptValues]
    if (value === undefined || value === null || value === "") {
      // Optional facts (no textbook given) become a plain "not given".
      if (name === "textbook_reference" || name === "lecturer_name") return "not given"
      throw new Error(`The prompt uses {{${name}}} but no value was given for it.`)
    }
    return String(value)
  })
}
