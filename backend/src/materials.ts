// Extra materials: textbook chapters, handouts, past questions.
//
// A textbook can be hundreds of pages. Sending all of it with every section
// would cost a lot and bury the lecture under the book. So, like a search
// engine, we cut every file into numbered pieces and give each Pass 2
// section only the pieces that share the most rare words with that section
// (its transcript and slides). This is done in code: no AI call, no cost.
//
// Supported: PDF, plain text, markdown (the same list as the migration).
// Word and PowerPoint files would need another library to read.
import { LIMITS } from "./config.ts"
import { COMMON, readPdfPages } from "./slides.ts"

export type MaterialFile = { file_name: string; mime_type: string; bytes: Uint8Array }
// One piece of a file. "page" is the PDF page, or the piece number for text files.
export type Piece = { file: string; page: number; text: string }

export async function piecesOf(material: MaterialFile): Promise<Piece[]> {
  const pages =
    material.mime_type === "application/pdf"
      ? await readPdfPages(material.bytes)
      : splitText(new TextDecoder().decode(material.bytes), LIMITS.materialPieceChars)
  const pieces: Piece[] = []
  pages.forEach((text, i) => {
    // A very full PDF page is split too, but keeps its page number.
    for (const part of splitText(text, LIMITS.materialPieceChars)) {
      if (part.trim()) pieces.push({ file: material.file_name, page: i + 1, text: part.trim() })
    }
  })
  return pieces
}

// Cut text into pieces of at most `size` characters, at a paragraph or
// sentence end where possible.
export function splitText(text: string, size: number): string[] {
  const pieces: string[] = []
  let rest = text.replace(/\r\n/g, "\n")
  while (rest.length > size) {
    const window = rest.slice(0, size)
    const cut = Math.max(window.lastIndexOf("\n\n"), window.lastIndexOf(". ") + 1)
    const at = cut > size / 2 ? cut : size
    pieces.push(rest.slice(0, at))
    rest = rest.slice(at)
  }
  if (rest.trim()) pieces.push(rest)
  return pieces
}

// Lower-case words worth matching on: 4+ letters, not common English.
export function terms(text: string): string[] {
  return (text.toLowerCase().match(/[a-z][a-z-]{3,}/g) ?? []).filter((word) => !COMMON.has(word))
}

// Choose the pieces most related to `about`, up to `budget` characters.
//
// Score = for every word of the section that appears in the piece:
//   how often it appears there (capped, so one repeated word can't win alone)
//   x how rare it is across all pieces (a word on every page says nothing).
// This is the idea behind "TF-IDF", the classic search-engine ranking.
export function choosePieces(pieces: Piece[], about: string, budget = LIMITS.materialCharsPerSection): Piece[] {
  if (!pieces.length) return []
  const wanted = new Set(terms(about))
  const counted = pieces.map((piece) => {
    const counts = new Map<string, number>()
    for (const word of terms(piece.text)) if (wanted.has(word)) counts.set(word, (counts.get(word) ?? 0) + 1)
    return counts
  })
  const piecesWith = new Map<string, number>()
  for (const counts of counted) for (const word of counts.keys()) piecesWith.set(word, (piecesWith.get(word) ?? 0) + 1)

  const scored = pieces.map((piece, i) => {
    let score = 0
    for (const [word, count] of counted[i]) score += Math.min(count, 5) * Math.log(1 + pieces.length / piecesWith.get(word)!)
    return { piece, i, score }
  })

  const chosen: typeof scored = []
  let used = 0
  for (const item of [...scored].sort((a, b) => b.score - a.score)) {
    if (item.score <= 0) break
    if (used + item.piece.text.length > budget) continue
    chosen.push(item)
    used += item.piece.text.length
  }
  // Back in reading order, so the model reads the book's pages in sequence.
  return chosen.sort((a, b) => a.i - b.i).map(({ piece }) => piece)
}
