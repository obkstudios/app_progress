// Step 2 of Pass 0: send each chunk to the speech model, with context.
//
// Context comes from three places (all documented options of gpt-transcribe,
// checked in the openai SDK's own types and the speech-to-text guide):
//   keywords  words from the slides, so "wafer" isn't heard as "water"
//   prompt    the end of the previous chunk, so a chunk starting mid-topic
//             knows what was being discussed (the guide's "carrying context
//             from a previous chunk")
//   logprobs  how sure the model was of each token, so we can flag the
//             words a contributor should check
import { createReadStream } from "node:fs"
import type OpenAI from "openai"
import type { Chunk } from "./audio.ts"
import { LIMITS, MODELS, TRANSCRIBE_LANGUAGES } from "./config.ts"

export type Unsure = { text: string; approx_seconds: number }
export type ChunkTranscript = { index: number; start: number; end: number; text: string; unsure: Unsure[] }
export type RawTranscript = {
  model: string
  keywords: string[]
  duration_seconds: number
  chunks: ChunkTranscript[]
}

// What the speech model needs to know about the lecture before it listens.
export type LectureContext = { courseCode?: string; courseName?: string; lecturer?: string }

export async function transcribeChunks(
  openai: OpenAI,
  chunks: Chunk[],
  duration: number,
  keywords: string[],
  lecture: LectureContext,
  onProgress: (done: number, total: number) => void = () => {},
): Promise<RawTranscript> {
  const results: ChunkTranscript[] = []
  // One after the other, not in parallel: each chunk's prompt is the end of
  // the chunk before it.
  for (const chunk of chunks) {
    const previous = results.at(-1)?.text
    const response = await openai.audio.transcriptions.create({
      file: createReadStream(chunk.path),
      model: MODELS.transcribe,
      response_format: "json",
      languages: TRANSCRIBE_LANGUAGES,
      keywords: keywords.length ? keywords : undefined,
      prompt: promptFor(previous, lecture),
      include: ["logprobs"],
      // "auto": the server evens the volume and cuts at pauses inside our chunk.
      chunking_strategy: "auto",
    })
    results.push({
      index: chunk.index,
      start: chunk.start,
      end: chunk.end,
      text: response.text.trim(),
      unsure: unsureSpans(response.logprobs ?? [], chunk.start, chunk.end),
    })
    onProgress(results.length, chunks.length)
  }
  return { model: MODELS.transcribe, keywords, duration_seconds: duration, chunks: results }
}

// The first chunk gets the course and lecturer (names are easy to mishear);
// later chunks get the last words of the previous chunk, cut at a word.
export function promptFor(previous: string | undefined, lecture: LectureContext): string | undefined {
  if (previous) {
    const tail = previous.slice(-LIMITS.promptChars)
    return tail.slice(tail.indexOf(" ") + 1)
  }
  const course = [lecture.courseCode, lecture.courseName].filter(Boolean).join(" ")
  const parts = [course && `${course} lecture`, lecture.lecturer && `by ${lecture.lecturer}`].filter(Boolean)
  return parts.length ? `${parts.join(" ")}.` : undefined
}

// Join neighbouring low-probability tokens into short spans ("the alphabetic
// track"). The time is a guess: the model gives no timestamps, so we place
// the span by how far into the chunk's text it is. Good enough to find it
// in the recording, so it is labelled "about" wherever it is shown.
export function unsureSpans(
  logprobs: { token?: string; logprob?: number }[],
  start: number,
  end: number,
): Unsure[] {
  const cutoff = Math.log(LIMITS.unsureProbability)
  const total = logprobs.reduce((sum, t) => sum + (t.token?.length ?? 0), 0) || 1
  const spans: Unsure[] = []
  let position = 0
  let current: { text: string; at: number } | null = null
  for (const { token = "", logprob = 0 } of logprobs) {
    if (logprob < cutoff && token.trim()) {
      current ??= { text: "", at: position }
      current.text += token
    } else if (current) {
      spans.push(finish(current))
      current = null
    }
    position += token.length
  }
  if (current) spans.push(finish(current))
  return spans

  function finish(span: { text: string; at: number }): Unsure {
    return { text: span.text.trim(), approx_seconds: Math.round(start + (span.at / total) * (end - start)) }
  }
}

// [00:41:07] style time, for files people read.
export function clock(seconds: number): string {
  const s = Math.max(0, Math.floor(seconds))
  const pad = (n: number) => String(n).padStart(2, "0")
  return `${pad(Math.floor(s / 3600))}:${pad(Math.floor((s % 3600) / 60))}:${pad(s % 60)}`
}

// Plain-text version: one paragraph per chunk with its start time, and the
// unsure words listed under it.
export function transcriptAsText(transcript: RawTranscript): string {
  return transcript.chunks
    .map((chunk) => {
      const unsure = chunk.unsure.length
        ? `\n\n  Unsure: ${chunk.unsure.map((u) => `"${u.text}" (about ${clock(u.approx_seconds)})`).join(", ")}`
        : ""
      return `[${clock(chunk.start)} - ${clock(chunk.end)}]\n${chunk.text}${unsure}`
    })
    .join("\n\n")
}
