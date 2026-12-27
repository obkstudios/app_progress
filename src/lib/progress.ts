// Remembers how far a student got through each topic, so the feed can show
// a progress ring and "Continue" can open the step they left off at.
//
// Stored in the browser's localStorage: it stays on this device only and is
// not sent anywhere. Clearing the browser's data resets it. Saving it in the
// database (so it follows the student between devices) is a later decision.

export type TopicProgress = {
  last: number // the step they were on most recently (counting from 0)
  furthest: number // the furthest step they have reached
  total: number // how many steps the topic had at that time
  at?: number // when it was last opened (ms since 1970), for "Pick up where you left off"
}

const KEY = "lectify:progress"

function readAll(): Record<string, TopicProgress> {
  try {
    const parsed: unknown = JSON.parse(localStorage.getItem(KEY) ?? "{}")
    return parsed && typeof parsed === "object" ? (parsed as Record<string, TopicProgress>) : {}
  } catch {
    // Private browsing, a full disk or a damaged value: act as if nothing is saved.
    return {}
  }
}

export function readProgress(topicId: string): TopicProgress | null {
  return readAll()[topicId] ?? null
}

export function saveProgress(topicId: string, step: number, total: number) {
  const all = readAll()
  const before = all[topicId]
  all[topicId] = { last: step, furthest: Math.max(step, before?.furthest ?? 0), total, at: Date.now() }
  try {
    localStorage.setItem(KEY, JSON.stringify(all))
  } catch {
    // Not being able to save progress must never break reading.
  }
}

// 0 to 1. Reaching the last step ("Test yourself") counts as finished.
export function fractionDone(p: TopicProgress): number {
  return p.total > 1 ? Math.min(1, p.furthest / (p.total - 1)) : 1
}

export function isDone(p: TopicProgress | null | undefined) {
  return !!p && fractionDone(p) >= 1
}
// Only opening a topic (still on step 1) doesn't count as started.
export function isStarted(p: TopicProgress | null | undefined): p is TopicProgress {
  return !!p && p.furthest > 0 && !isDone(p)
}
