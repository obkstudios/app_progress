import { useCallback, useEffect, useRef, useState, type DragEvent } from "react"
import { createPortal } from "react-dom"
import { File as FileIcon, FileImage, FileText, FileUp, HardDrive, Plus, Presentation, Trash, X } from "lucide-react"
import {
  ACCEPTED,
  addMaterials,
  deleteMaterial,
  formatBytes,
  getMaterialFile,
  isQuotaError,
  listMaterials,
  materialsSupported,
  storageUsage,
  type Material,
} from "../lib/materials"

// The "Your materials" section of a course page, its floating + button,
// and the sheet that adds files. Storage is in lib/materials.ts.
export default function Materials({ courseId, courseCode }: { courseId: string; courseCode: string }) {
  const [items, setItems] = useState<Material[] | null>(null)
  const [sheetOpen, setSheetOpen] = useState(false)
  const [error, setError] = useState("")

  const refresh = useCallback(() => {
    listMaterials(courseId)
      .then(setItems)
      .catch((err) => {
        console.log("Could not read materials:", err)
        setItems([])
        setError("We couldn't open the files saved on this device.")
      })
  }, [courseId])

  useEffect(() => {
    if (materialsSupported) refresh()
  }, [refresh])

  if (!materialsSupported) return null

  async function open(m: Material) {
    const blob = await getMaterialFile(m.id)
    if (!blob) return refresh()
    const url = URL.createObjectURL(blob)
    // PDFs and pictures open in a new tab; other files (Word, PowerPoint)
    // can't be shown by the browser, so they download with their real name.
    if (m.type === "application/pdf" || m.type.startsWith("image/") || m.type.startsWith("text/")) {
      window.open(url, "_blank", "noopener")
    } else {
      const a = document.createElement("a")
      a.href = url
      a.download = m.name
      a.click()
    }
    // Give the new tab time to load before the temporary link is released.
    setTimeout(() => URL.revokeObjectURL(url), 60_000)
  }

  async function remove(m: Material) {
    if (!window.confirm(`Remove "${m.name}" from this device?`)) return
    await deleteMaterial(m.id)
    refresh()
  }

  return (
    <section aria-labelledby="materials-heading" className="mt-10 pb-16 md:pb-0">
      <div className="flex items-end justify-between gap-4">
        <div>
          <h2 id="materials-heading" className="text-[0.6875rem] font-semibold tracking-[0.12em] text-primary/45 uppercase">Your materials</h2>
          <p className="mt-1.5 text-sm text-primary/55">Slides, PDFs and past questions for {courseCode}. Only you can see them.</p>
        </div>
        {items && items.length > 0 && (
          <button type="button" onClick={() => setSheetOpen(true)} className="btn btn-outline btn-sm shrink-0">
            <Plus size={16} /> Add
          </button>
        )}
      </div>

      {error && <p className="form-error mt-3" role="alert">{error}</p>}

      {items === null ? (
        <div className="card mt-4 h-20 skeleton" />
      ) : items.length === 0 ? (
        <button
          type="button"
          onClick={() => setSheetOpen(true)}
          className="group mt-4 flex w-full items-center gap-4 rounded-3xl border border-dashed border-primary/15 bg-white/60 px-5 py-5 text-left transition-colors hover:border-accent hover:bg-white"
        >
          <span className="grid h-11 w-11 shrink-0 place-items-center rounded-2xl bg-accent-soft text-amber-700 transition-transform group-hover:scale-105">
            <FileUp size={20} />
          </span>
          <span>
            <span className="block font-semibold">Add your first file</span>
            <span className="mt-0.5 block text-sm text-primary/55">Lecture slides, a PDF textbook chapter, your own notes…</span>
          </span>
        </button>
      ) : (
        <ul className="paper mt-4 divide-y divide-primary/[0.06] overflow-hidden">
          {items.map((m) => (
            <li key={m.id} className="flex items-center gap-3 px-4 py-3 sm:px-5">
              <button
                type="button"
                onClick={() => open(m)}
                className="group flex min-w-0 flex-1 items-center gap-3 text-left"
              >
                <FileBadge material={m} />
                <span className="min-w-0">
                  <span className="block truncate font-semibold group-hover:underline">{m.name}</span>
                  <span className="text-xs text-primary/50">
                    {formatBytes(m.size)} · added {new Date(m.addedAt).toLocaleDateString("en-GB", { day: "numeric", month: "short" })}
                  </span>
                </span>
              </button>
              <button
                type="button"
                onClick={() => remove(m)}
                aria-label={`Remove ${m.name}`}
                title="Remove"
                className="grid h-9 w-9 shrink-0 place-items-center rounded-full text-primary/40 transition-colors hover:bg-danger-soft hover:text-danger"
              >
                <Trash size={16} />
              </button>
            </li>
          ))}
        </ul>
      )}

      {/* The floating + button: always within thumb reach on phones. It sits
          above the tab bar. Bigger screens use the Add button by the heading. */}
      <button
        type="button"
        onClick={() => setSheetOpen(true)}
        aria-label="Add materials"
        title="Add materials"
        className="fixed right-4 bottom-[calc(5.25rem+env(safe-area-inset-bottom))] z-30 grid h-14 w-14 place-items-center rounded-full bg-accent text-primary shadow-[var(--shadow-pop)] transition-transform duration-200 hover:scale-105 active:scale-95 md:hidden"
      >
        <Plus size={26} strokeWidth={2.5} />
      </button>

      {sheetOpen && (
        <AddSheet
          courseId={courseId}
          courseCode={courseCode}
          onClose={() => setSheetOpen(false)}
          onAdded={refresh}
        />
      )}
    </section>
  )
}

function FileBadge({ material }: { material: Material }) {
  const ext = material.name.split(".").pop()?.toLowerCase() ?? ""
  const kind =
    material.type === "application/pdf" || ext === "pdf"
      ? { icon: FileText, tone: "bg-danger-soft text-danger", label: "PDF" }
      : ["ppt", "pptx"].includes(ext)
        ? { icon: Presentation, tone: "bg-accent-soft text-amber-700", label: "Slides" }
        : material.type.startsWith("image/")
          ? { icon: FileImage, tone: "bg-success-soft text-success", label: "Image" }
          : ["doc", "docx"].includes(ext)
            ? { icon: FileText, tone: "bg-primary/8 text-primary", label: "Word" }
            : { icon: FileIcon, tone: "bg-primary/6 text-primary/70", label: "File" }
  const Icon = kind.icon
  return (
    <span className={`grid h-10 w-10 shrink-0 place-items-center rounded-xl ${kind.tone}`} title={kind.label}>
      <Icon size={18} />
    </span>
  )
}

// The panel that slides up from the bottom (a centred dialog on wider screens).
function AddSheet({ courseId, courseCode, onClose, onAdded }: { courseId: string; courseCode: string; onClose: () => void; onAdded: () => void }) {
  const [dragging, setDragging] = useState(false)
  const [busy, setBusy] = useState(false)
  const [message, setMessage] = useState<{ tone: "ok" | "error"; text: string } | null>(null)
  const [usage, setUsage] = useState<{ used: number; quota: number } | null>(null)
  const inputRef = useRef<HTMLInputElement>(null)
  const closeRef = useRef<HTMLButtonElement>(null)

  useEffect(() => {
    storageUsage().then(setUsage)
  }, [])

  // While open: Escape closes it, focus starts on the close button, and the
  // page behind can't scroll.
  useEffect(() => {
    closeRef.current?.focus()
    const before = document.body.style.overflow
    document.body.style.overflow = "hidden"
    const onKey = (e: KeyboardEvent) => e.key === "Escape" && onClose()
    window.addEventListener("keydown", onKey)
    return () => {
      document.body.style.overflow = before
      window.removeEventListener("keydown", onKey)
    }
  }, [onClose])

  async function save(files: File[]) {
    if (files.length === 0) return
    setBusy(true)
    setMessage(null)
    try {
      await addMaterials(courseId, files)
      onAdded()
      setUsage(await storageUsage())
      setMessage({ tone: "ok", text: files.length === 1 ? `Added "${files[0].name}".` : `Added ${files.length} files.` })
    } catch (err) {
      console.log("Could not save materials:", err)
      setMessage({
        tone: "error",
        text: isQuotaError(err)
          ? "This device is out of space for Lectify. Remove some files and try again."
          : "We couldn't save that file. Please try again.",
      })
    } finally {
      setBusy(false)
      if (inputRef.current) inputRef.current.value = ""
    }
  }

  function onDrop(e: DragEvent) {
    e.preventDefault()
    setDragging(false)
    save([...e.dataTransfer.files])
  }

  return createPortal(
    <div className="fixed inset-0 z-50 flex items-end justify-center sm:items-center sm:p-6">
      <div aria-hidden="true" onClick={onClose} className="sheet-backdrop absolute inset-0 bg-primary/40 backdrop-blur-[2px]" />
      <div
        role="dialog"
        aria-modal="true"
        aria-labelledby="add-sheet-title"
        className="sheet-panel relative w-full max-w-lg rounded-t-[1.75rem] bg-white p-5 pb-[calc(1.25rem+env(safe-area-inset-bottom))] shadow-[var(--shadow-pop)] sm:rounded-[1.75rem] sm:p-6"
      >
        {/* The little handle bar phones show on sheets. */}
        <span aria-hidden="true" className="mx-auto -mt-1 mb-4 block h-1 w-10 rounded-full bg-primary/15 sm:hidden" />
        <div className="flex items-start justify-between gap-4">
          <div>
            <p className="eyebrow text-amber-700">{courseCode}</p>
            <h2 id="add-sheet-title" className="mt-0.5 text-xl font-extrabold">Add materials</h2>
          </div>
          <button ref={closeRef} type="button" onClick={onClose} aria-label="Close" className="grid h-9 w-9 place-items-center rounded-full text-primary/50 hover:bg-primary/5 hover:text-primary">
            <X size={18} />
          </button>
        </div>

        <label
          onDragOver={(e) => {
            e.preventDefault()
            setDragging(true)
          }}
          onDragLeave={() => setDragging(false)}
          onDrop={onDrop}
          className={`mt-5 flex cursor-pointer flex-col items-center rounded-2xl border-2 border-dashed px-6 py-9 text-center transition-colors ${
            dragging ? "border-accent bg-accent-soft/60" : "border-primary/15 bg-cream hover:border-primary/30"
          }`}
        >
          <span className={`grid h-12 w-12 place-items-center rounded-2xl bg-white text-primary shadow-[var(--shadow-card)] transition-transform ${dragging ? "scale-110" : ""}`}>
            {busy ? <span className="spinner" /> : <FileUp size={22} />}
          </span>
          <span className="mt-3 font-semibold">{busy ? "Saving…" : "Choose files or drop them here"}</span>
          <span className="mt-1 text-sm text-primary/55">PDF, PowerPoint, Word, text or images</span>
          <input
            ref={inputRef}
            type="file"
            multiple
            accept={ACCEPTED}
            disabled={busy}
            onChange={(e) => save([...(e.target.files ?? [])])}
            className="sr-only"
          />
        </label>

        {message && (
          <p role="status" className={`mt-3 text-sm font-medium ${message.tone === "ok" ? "text-success" : "text-danger"}`}>
            {message.text}
          </p>
        )}

        <div className="mt-5 flex items-start gap-3 rounded-2xl bg-sand/70 p-4 text-sm">
          <HardDrive size={18} className="mt-0.5 shrink-0 text-primary/60" />
          <div className="min-w-0 flex-1">
            <p className="font-semibold">Saved on this device only</p>
            <p className="mt-0.5 text-primary/60">
              Files stay in this browser. They don't sync to your other devices, and clearing site data removes them.
            </p>
            {usage && (
              <div className="mt-3">
                <span className="block h-1.5 overflow-hidden rounded-full bg-primary/10">
                  <span className="block h-full rounded-full bg-primary" style={{ width: `${Math.max(1, Math.min(100, (usage.used / usage.quota) * 100))}%` }} />
                </span>
                <p className="mt-1.5 text-xs text-primary/55 tabular-nums">
                  {formatBytes(usage.used)} used · about {formatBytes(usage.quota)} available to Lectify
                </p>
              </div>
            )}
          </div>
        </div>
      </div>
    </div>,
    document.body,
  )
}
