// "Your materials": PDFs, slides and other files a student adds to a course.
//
// They are stored in the browser's IndexedDB, a database built into every
// modern browser that can hold large files (Blobs). Nothing is uploaded:
// the files stay on this device, in this browser, for this student only.
// Clearing the browser's site data deletes them.
//
// Why not localStorage (used for reading progress)? It only holds text and
// is limited to about 5 MB. IndexedDB can hold much more: the browser gives
// each site a share of the free disk space (navigator.storage.estimate()
// below reports the real figure for this device).
//
// Uploading to the cloud, so files follow the student and can be shared,
// would need a Supabase Storage bucket and its access rules: a later decision.

export type Material = {
  id: string
  courseId: string
  name: string
  type: string // MIME type, e.g. "application/pdf"; can be "" for unknown files
  size: number // bytes
  addedAt: number // ms since 1970
}
type Row = Material & { blob: Blob }

const DB_NAME = "lectify-materials"
const STORE = "files"

// The file types the picker suggests. Any file can still be dropped in.
export const ACCEPTED = ".pdf,.ppt,.pptx,.doc,.docx,.txt,.md,.png,.jpg,.jpeg,.webp"

export const materialsSupported = typeof indexedDB !== "undefined"

let dbPromise: Promise<IDBDatabase> | null = null

function openDb(): Promise<IDBDatabase> {
  dbPromise ??= new Promise((resolve, reject) => {
    const request = indexedDB.open(DB_NAME, 1)
    // Runs the first time (and on future version bumps): create the table.
    request.onupgradeneeded = () => {
      const store = request.result.createObjectStore(STORE, { keyPath: "id" })
      store.createIndex("courseId", "courseId")
    }
    request.onsuccess = () => resolve(request.result)
    request.onerror = () => {
      dbPromise = null // let a later call try again
      reject(request.error)
    }
  })
  return dbPromise
}

// IndexedDB reports results through events; this wraps one request in a Promise.
function done<T>(request: IDBRequest<T>): Promise<T> {
  return new Promise((resolve, reject) => {
    request.onsuccess = () => resolve(request.result)
    request.onerror = () => reject(request.error)
  })
}

async function store(mode: IDBTransactionMode) {
  return (await openDb()).transaction(STORE, mode).objectStore(STORE)
}

export async function listMaterials(courseId: string): Promise<Material[]> {
  const rows = await done<Row[]>((await store("readonly")).index("courseId").getAll(courseId))
  // Newest first. The blobs are left out: the list only needs the details.
  return rows
    .map(({ id, courseId: c, name, type, size, addedAt }) => ({ id, courseId: c, name, type, size, addedAt }))
    .sort((a, b) => b.addedAt - a.addedAt)
}

export async function addMaterials(courseId: string, files: File[]): Promise<void> {
  // Ask the browser not to clear these files when the disk gets full. It may
  // say no (it decides by how much the site is used); nothing breaks if so.
  await navigator.storage?.persist?.().catch(() => false)

  const s = await store("readwrite")
  const now = Date.now()
  await Promise.all(
    files.map((file, i) =>
      done(
        s.add({
          id: crypto.randomUUID(),
          courseId,
          name: file.name,
          type: file.type,
          size: file.size,
          addedAt: now + i, // keeps the order the files were picked in
          blob: file,
        } satisfies Row),
      ),
    ),
  )
}

export async function getMaterialFile(id: string): Promise<Blob | undefined> {
  const row = await done<Row | undefined>((await store("readonly")).get(id))
  return row?.blob
}

export async function deleteMaterial(id: string): Promise<void> {
  await done((await store("readwrite")).delete(id))
}

// How much this site is using, and roughly how much the browser allows it.
// Not every browser reports this, so it can be null.
export async function storageUsage(): Promise<{ used: number; quota: number } | null> {
  const estimate = await navigator.storage?.estimate?.().catch(() => null)
  if (!estimate?.quota) return null
  return { used: estimate.usage ?? 0, quota: estimate.quota }
}

// The error a browser throws when its storage share is full.
export function isQuotaError(err: unknown) {
  return err instanceof DOMException && err.name === "QuotaExceededError"
}

// 1234567 -> "1.2 MB"
export function formatBytes(bytes: number): string {
  if (bytes < 1024) return `${bytes} B`
  const units = ["KB", "MB", "GB", "TB"]
  let value = bytes / 1024
  let unit = 0
  while (value >= 1024 && unit < units.length - 1) {
    value /= 1024
    unit++
  }
  return `${value < 10 ? value.toFixed(1) : Math.round(value)} ${units[unit]}`
}
