// Cut the raw transcript into small numbered pieces ("segments") with times.
//
// The speech model gives one block of text per chunk and no timestamps, so
// times inside a chunk are estimated: a sentence a third of the way through
// the chunk's text is placed a third of the way through the chunk's audio.
// Segments are about 40 seconds, so the estimate is close enough to find the
// passage in the recording. Pass 1 maps sections to these segment ids.
import type { RawTranscript, Unsure } from "./transcribe.ts"

export type Segment = { id: string; chunk: number; start: number; end: number; text: string }

const TARGET_SECONDS = 40

export function segmentTranscript(transcript: RawTranscript): Segment[] {
  const segments: Segment[] = []
  for (const chunk of transcript.chunks) {
    const sentences = chunk.text.match(/[^.!?]+[.!?]+["')\]]*\s*|[^.!?]+$/g) ?? []
    const length = chunk.text.length || 1
    const secondsPerChar = (chunk.end - chunk.start) / length
    let position = 0
    let current: string[] = []
    let currentStart = chunk.start
    for (const sentence of sentences) {
      current.push(sentence.trim())
      position += sentence.length
      const at = chunk.start + position * secondsPerChar
      if (at - currentStart >= TARGET_SECONDS) {
        segments.push({ id: `s${segments.length + 1}`, chunk: chunk.index, start: round(currentStart), end: round(at), text: current.join(" ") })
        current = []
        currentStart = at
      }
    }
    if (current.length) {
      segments.push({ id: `s${segments.length + 1}`, chunk: chunk.index, start: round(currentStart), end: chunk.end, text: current.join(" ") })
    }
  }
  return segments
}

function round(seconds: number) {
  return Math.round(seconds)
}

// The segment a moment in the recording falls in.
export function segmentAt(segments: Segment[], seconds: number): Segment | undefined {
  return segments.find((s) => seconds >= s.start && seconds < s.end) ?? segments.at(-1)
}

// The speech model's unsure words, as items for the contributor's verify list.
export function unsureAsVerify(unsure: Unsure[], clock: (s: number) => string) {
  return unsure.map((u) => ({
    kind: "unclear_audio" as const,
    where: `about ${clock(u.approx_seconds)}`,
    note: `The speech model was unsure about "${u.text}". Listen to this part and check the notes.`,
  }))
}
