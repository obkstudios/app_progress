// Reads slide PDFs and picks words to help the speech model.
//
// Riverside's transcript wrote "the water" where the lecturer said "the wafer".
// If we pass "wafer" as a keyword, the speech model is primed to hear it.
// This is done in code (count the words on the slides), not by an AI call,
// so there is no prompt to write and it costs nothing.
import { extractText, getDocumentProxy } from "unpdf"
import { LIMITS } from "./config.ts"

// Text of each page: pages[0] is slide 1.
export async function readPdfPages(pdf: Uint8Array): Promise<string[]> {
  const document = await getDocumentProxy(pdf)
  const { text } = await extractText(document, { mergePages: false })
  return text
}

// Common English words that never need help being heard.
export const COMMON = new Set(
  `about above after again against also among another anyone around because been before being below between both
  cannot could does doing down during each either else even every example first from further give given good great
  have having here however into just know known last least less like little made make many more most much must
  need never next note only other others over part people place point possible rather really right same second
  should show since some something such take than that their them then there therefore these they thing things
  think third this those though three through thus time today together under until upon used uses using very want
  well were what when where whether which while whom whose will with within without would year years your yours
  also slide slides lecture lectures page chapter week course student students question questions answer answers
  following called means define definition introduction overview summary conclusion important different number
  case cases form forms level levels type types term terms main based include includes including often usually`
    .split(/\s+/)
    .filter(Boolean),
)

// Words that look like terms: acronyms (DPIA), numbered names (Act 843),
// and any longer word that is not common English. Ranked by how often the
// slides use them, because the lecturer is likely to say those most.
export function pickKeywords(pages: string[], always: string[] = [], max = LIMITS.maxKeywords): string[] {
  const counts = new Map<string, { word: string; count: number }>()
  const add = (word: string, weight = 1) => {
    const key = word.toLowerCase()
    const entry = counts.get(key) ?? { word, count: 0 }
    entry.count += weight
    // Keep the most "proper" spelling seen: capitals usually mean a name.
    if (/[A-Z]/.test(word) && !/[A-Z]/.test(entry.word)) entry.word = word
    counts.set(key, entry)
  }

  for (const page of pages) {
    for (const match of page.matchAll(/\b(?:Act|Article|Section|Law|Chapter)\s+\d+[A-Za-z()\d]*/g)) add(match[0], 2)
    for (const match of page.matchAll(/\b[A-Z]{2,8}s?\b/g)) add(match[0], 2)
    for (const match of page.matchAll(/\b[A-Za-z][a-z]+(?:-[a-z]+)*\b/g)) {
      const word = match[0]
      if (word.length >= 5 && !COMMON.has(word.toLowerCase())) add(word)
    }
  }

  const ranked = [...counts.values()]
    .filter(({ word, count }) => count >= 2 || /[A-Z]/.test(word))
    .sort((a, b) => b.count - a.count)
    .map(({ word }) => word)

  return unique([...always, ...ranked].map(cleanKeyword).filter(Boolean)).slice(0, max)
}

// The docs say keywords are "hints, not required output". Keep each one a
// single short line: no line breaks or angle brackets.
export function cleanKeyword(word: string): string {
  return word.replace(/[<>\r\n]/g, " ").replace(/\s+/g, " ").trim().slice(0, 60)
}

function unique(words: string[]) {
  const seen = new Set<string>()
  return words.filter((word) => {
    const key = word.toLowerCase()
    if (seen.has(key)) return false
    seen.add(key)
    return true
  })
}
