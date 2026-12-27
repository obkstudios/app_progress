// The background job runner.
//
// The web request only puts a recording id in this queue and answers at
// once. The queue then runs the jobs one at a time (a laptop doesn't need
// more, and it keeps OpenAI rate limits and memory use low).
//
// The queue lives in memory, so it is lost if the server stops. That's fine
// because the real record of the job is recordings.status in the database:
// on start-up, resumeUnfinished() puts every recording that is still
// "transcribing" or "generating" back in the queue, and the
// pipeline skips the steps it already finished.
import { unfinishedRecordings } from "./db.ts"
import { markFailed, message, processRecording } from "./pipeline.ts"

const queue: string[] = []
const active = new Set<string>() // queued or running
let running = false

export function isQueued(recordingId: string) {
  return active.has(recordingId)
}

// Returns false if the recording is already waiting or running.
export function enqueue(recordingId: string): boolean {
  if (active.has(recordingId)) return false
  active.add(recordingId)
  queue.push(recordingId)
  void runNext()
  return true
}

async function runNext() {
  if (running) return
  running = true
  while (queue.length) {
    const id = queue.shift()!
    const log = (text: string) => console.log(`${new Date().toISOString()} [${id.slice(0, 8)}] ${text}`)
    try {
      await processRecording(id, log)
    } catch (error) {
      log(`failed: ${message(error)}`)
      await markFailed(id, error).catch((e) => log(`could not save the failure: ${message(e)}`))
    } finally {
      active.delete(id)
    }
  }
  running = false
}

export async function resumeUnfinished() {
  const ids = await unfinishedRecordings()
  for (const id of ids) enqueue(id)
  if (ids.length) console.log(`Resuming ${ids.length} unfinished recording(s).`)
}
