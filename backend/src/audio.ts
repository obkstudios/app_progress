// Step 1 of Pass 0: turn any upload into small chunks the speech model accepts.
//
//   any audio or video  -> prepared.mp3 (mono, 16 kHz, even volume)
//   prepared.mp3        -> chunk-000.mp3, chunk-001.mp3 ... about 10 min each,
//                          cut in a silence so no sentence is split
//
// ffmpeg does the real work; this file only builds its commands and reads
// its output.
import { execFile } from "node:child_process"
import { stat } from "node:fs/promises"
import { join } from "node:path"
import { promisify } from "node:util"
import { FFMPEG, FFPROBE, LIMITS } from "./config.ts"

const run = promisify(execFile)
// ffmpeg prints a lot (silencedetect writes a line per silence), so allow 64 MB.
const BIG = { maxBuffer: 64 * 1024 * 1024 }

export type Chunk = { index: number; start: number; end: number; path: string }
export type Silence = { start: number; end: number }

// Length of a media file in seconds.
export async function durationOf(file: string): Promise<number> {
  const { stdout } = await run(FFPROBE, ["-v", "error", "-show_entries", "format=duration", "-of", "csv=p=0", file])
  const seconds = Number.parseFloat(stdout.trim())
  if (!Number.isFinite(seconds) || seconds <= 0) throw new Error(`Could not read the length of ${file}. Is it an audio file?`)
  return seconds
}

// Whatever came in (iPhone m4a, mp3, wav, a phone video), make one standard file:
//   -vn            drop any video
//   -ac 1          mono: a lecture is one voice, stereo only doubles the size
//   -ar 16000      16 kHz, the usual rate for speech recognition
//   dynaudnorm     even out quiet and loud passages (lecturer walks away from the phone).
//                  ffmpeg's "loudnorm" does this too but took 2 min for 25 min of
//                  audio on this laptop; dynaudnorm took 13 s.
//   48 kbit/s mp3  about 3.6 MB per 10 minutes, far under the 25 MB limit
export async function prepareAudio(input: string, workDir: string): Promise<string> {
  const output = join(workDir, "prepared.mp3")
  await run(
    FFMPEG,
    ["-hide_banner", "-y", "-i", input, "-vn", "-ac", "1", "-ar", "16000", "-af", "dynaudnorm=f=250:g=15", "-c:a", "libmp3lame", "-b:a", "48k", output],
    BIG,
  )
  return output
}

// Every pause of at least 0.6 s that is quieter than -35 dB.
// ffmpeg's silencedetect filter writes lines like:
//   [silencedetect @ 0x..] silence_start: 598.31
//   [silencedetect @ 0x..] silence_end: 599.72 | silence_duration: 1.41
export async function findSilences(file: string): Promise<Silence[]> {
  const { stderr } = await run(
    FFMPEG,
    ["-hide_banner", "-nostats", "-i", file, "-af", "silencedetect=noise=-35dB:d=0.6", "-f", "null", "-"],
    BIG,
  )
  return parseSilences(stderr)
}

export function parseSilences(log: string): Silence[] {
  const silences: Silence[] = []
  let start: number | null = null
  for (const line of log.split("\n")) {
    const opened = line.match(/silence_start: (-?[\d.]+)/)
    if (opened) start = Math.max(0, Number(opened[1]))
    const closed = line.match(/silence_end: ([\d.]+)/)
    if (closed && start !== null) {
      silences.push({ start, end: Number(closed[1]) })
      start = null
    }
  }
  return silences
}

// Decide where each chunk starts and ends. A pure function (no ffmpeg), so
// it has unit tests.
//
// Near every 10-minute mark we pick the silence closest to the mark, within
// LIMITS.cutSearchSeconds, and cut in the middle of it. If there is none
// (the lecturer never pauses), we cut at the mark and let the next chunk
// start LIMITS.overlapSeconds earlier, so a word cut in half appears whole
// in one of the two chunks.
export function planChunks(duration: number, silences: Silence[], target = LIMITS.chunkSeconds): { start: number; end: number }[] {
  const chunks: { start: number; end: number }[] = []
  let start = 0
  // A last piece shorter than a third of a chunk is merged into the one before.
  while (duration - start > target * 1.33) {
    const mark = start + target
    const near = silences
      .map((s) => (s.start + s.end) / 2)
      .filter((middle) => middle > start + target / 2 && Math.abs(middle - mark) <= LIMITS.cutSearchSeconds)
      .sort((a, b) => Math.abs(a - mark) - Math.abs(b - mark))[0]
    if (near !== undefined) {
      chunks.push({ start, end: near })
      start = near
    } else {
      chunks.push({ start, end: mark })
      start = mark - LIMITS.overlapSeconds
    }
  }
  chunks.push({ start, end: duration })
  return chunks.map((c) => ({ start: round(c.start), end: round(c.end) }))
}

function round(seconds: number) {
  return Math.round(seconds * 100) / 100
}

// Cut the prepared file into the planned chunks. "-c copy" copies the mp3
// frames without re-encoding, so it is fast and loses no quality.
// "-ss" before "-i" jumps straight to the start; "-t" is the chunk's length.
// (Not "-to": after a jump ffmpeg counts time from the jump, so "-to" would
// silently mean a length too, which is confusing.)
export async function cutChunks(file: string, plan: { start: number; end: number }[], workDir: string): Promise<Chunk[]> {
  const chunks: Chunk[] = []
  for (const [index, { start, end }] of plan.entries()) {
    const path = join(workDir, `chunk-${String(index).padStart(3, "0")}.mp3`)
    await run(FFMPEG, ["-hide_banner", "-y", "-ss", String(start), "-i", file, "-t", String(round(end - start)), "-c", "copy", path], BIG)
    const { size } = await stat(path)
    if (size > LIMITS.maxChunkBytes) throw new Error(`Chunk ${index + 1} is ${Math.round(size / 1e6)} MB, over the 25 MB limit.`)
    chunks.push({ index, start, end, path })
  }
  return chunks
}

// All of the above in one call.
export async function splitAudio(input: string, workDir: string): Promise<{ duration: number; chunks: Chunk[] }> {
  const prepared = await prepareAudio(input, workDir)
  const duration = await durationOf(prepared)
  // Pauses are found in the ORIGINAL file: evening out the volume also makes
  // the room noise in a pause louder, which could hide the pause.
  const silences = await findSilences(input)
  const chunks = await cutChunks(prepared, planChunks(duration, silences), workDir)
  return { duration, chunks }
}
