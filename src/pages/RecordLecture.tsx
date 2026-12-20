import { useEffect, useRef, useState, type ReactNode } from "react"
import { Link } from "react-router-dom"
import { ArrowLeft, CheckCircle2, Mic, Square } from "lucide-react"
import { supabase } from "../lib/supabase"
import { useSignedInUser } from "../context/useAuth"
import Loader from "../components/Loader"
import type { Course } from "../types/database"

type Phase = "setup" | "recording" | "uploading" | "done" | "error"

// The browser objects used while recording; all null when not recording.
type Media = {
  recorder: MediaRecorder | null
  stream: MediaStream | null
  audioCtx: AudioContext | null
  timer: number | null
  raf: number | null
}

// Record a lecture in the browser, then upload it.
//
// Steps the page goes through (the `phase` state):
//   "setup"     -> fill in course + lecturer, press the mic
//   "recording" -> timer runs, level meter moves; press End recording
//   "uploading" -> audio goes to Supabase Storage, then a recordings row is added
//   "done"      -> success; the AI pipeline (not built yet) takes it from here
//   "error"     -> something failed; the audio is kept so you can retry
//
// Not built yet (planned): uploading chunks DURING the recording. Today the
// whole file uploads after you stop, so keep this tab open until it's done.
function RecordLecture() {
  const { user, profile } = useSignedInUser()

  const [courses, setCourses] = useState<Pick<Course, "id" | "code" | "name" | "lecturer">[]>([])
  const [loadingCourses, setLoadingCourses] = useState(true)
  const [courseId, setCourseId] = useState("")
  const [lecturer, setLecturer] = useState("")
  const [reference, setReference] = useState("")

  const [phase, setPhase] = useState<Phase>("setup")
  const [elapsed, setElapsed] = useState(0) // seconds
  const [level, setLevel] = useState(0)     // microphone loudness, 0 to 1
  const [errorMessage, setErrorMessage] = useState("")

  // Browser objects that must survive re-renders but don't affect what's drawn.
  const media = useRef<Media>({ recorder: null, stream: null, audioCtx: null, timer: null, raf: null })
  const chunks = useRef<Blob[]>([])
  const audioBlob = useRef<Blob | null>(null)
  const duration = useRef(0)

  // Load only the courses this user is enrolled in: contributors can only
  // record their own courses (the database enforces this too).
  useEffect(() => {
    async function load() {
      const { data, error } = await supabase
        .from("enrollments")
        .select("courses(id, code, name, lecturer)")
        .eq("profile_id", user.id)
      if (error) console.log("Could not load courses:", error.message)
      setCourses((data ?? []).map((row) => row.courses).filter(Boolean))
      setLoadingCourses(false)
    }
    load()
  }, [user.id])

  // Free the microphone if the user leaves the page mid-recording.
  useEffect(() => {
    const current = media.current
    return () => releaseMedia(current)
  }, [])

  // Warn before closing the tab while recording or uploading.
  useEffect(() => {
    if (phase !== "recording" && phase !== "uploading") return
    function warn(e: BeforeUnloadEvent) {
      e.preventDefault()
      e.returnValue = ""
    }
    window.addEventListener("beforeunload", warn)
    return () => window.removeEventListener("beforeunload", warn)
  }, [phase])

  function handleCourseChange(id: string) {
    setCourseId(id)
    const course = courses.find((c) => c.id === id)
    if (course?.lecturer && !lecturer) setLecturer(course.lecturer)
  }

  async function startRecording() {
    setErrorMessage("")
    if (!courseId || !lecturer.trim()) {
      setErrorMessage("Pick a course and enter the lecturer's name first.")
      return
    }
    try {
      const stream = await navigator.mediaDevices.getUserMedia({ audio: true })
      const recorder = new MediaRecorder(stream)
      chunks.current = []
      recorder.ondataavailable = (e) => {
        if (e.data.size > 0) chunks.current.push(e.data)
      }
      recorder.start()

      // Level meter: an AnalyserNode measures how loud the mic input is.
      const audioCtx = new AudioContext()
      const analyser = audioCtx.createAnalyser()
      analyser.fftSize = 256
      audioCtx.createMediaStreamSource(stream).connect(analyser)
      const samples = new Uint8Array(analyser.fftSize)
      const tick = () => {
        analyser.getByteTimeDomainData(samples)
        let sum = 0
        for (const s of samples) sum += ((s - 128) / 128) ** 2
        setLevel(Math.min(1, Math.sqrt(sum / samples.length) * 4))
        media.current.raf = requestAnimationFrame(tick)
      }
      tick()

      // Timer: compare against the start time so it never drifts.
      const startedAt = Date.now()
      media.current.timer = window.setInterval(() => {
        setElapsed(Math.floor((Date.now() - startedAt) / 1000))
      }, 500)

      media.current.recorder = recorder
      media.current.stream = stream
      media.current.audioCtx = audioCtx
      setElapsed(0)
      setPhase("recording")
    } catch (err) {
      console.log(err)
      setErrorMessage("We couldn't use your microphone. Allow microphone access in your browser and try again.")
    }
  }

  function endRecording() {
    const recorder = media.current.recorder
    if (!recorder) return
    if (!window.confirm("End this recording and upload it?")) return
    duration.current = elapsed
    // onstop fires after the last chunk of audio has been delivered.
    recorder.onstop = () => {
      audioBlob.current = new Blob(chunks.current, { type: recorder.mimeType || "audio/webm" })
      releaseMedia(media.current)
      setLevel(0)
      upload()
    }
    recorder.stop()
  }

  async function upload() {
    const blob = audioBlob.current
    if (!blob) return
    if (!profile) {
      setErrorMessage("We couldn't find your profile, so the recording can't be uploaded yet.")
      setPhase("error")
      return
    }
    setPhase("uploading")
    setErrorMessage("")
    const extension = blob.type.includes("mp4") ? "m4a" : blob.type.includes("ogg") ? "ogg" : "webm"
    // Files go in a folder named after the user: the storage policy only lets
    // you write inside your own folder.
    const path = `${user.id}/${crypto.randomUUID()}.${extension}`

    const { error: uploadError } = await supabase.storage
      .from("recordings")
      .upload(path, blob, { contentType: blob.type })
    if (uploadError) {
      console.log("Upload error:", uploadError)
      setErrorMessage(friendlyError(uploadError))
      setPhase("error")
      return
    }

    const { error: insertError } = await supabase.from("recordings").insert({
      university_id: profile.university_id,
      course_id: courseId,
      contributor_id: user.id,
      lecturer_name: lecturer.trim(),
      textbook_reference: reference.trim() || null,
      audio_path: path,
      duration_seconds: duration.current,
      source: "browser_recording",
      // The whole file is uploaded and waiting for the AI pipeline. The
      // database refuses any other starting status.
      status: "uploaded",
    })
    if (insertError) {
      console.log("Insert error:", insertError)
      // Don't leave an orphan audio file behind if the row wasn't saved.
      await supabase.storage.from("recordings").remove([path])
      setErrorMessage(friendlyError(insertError))
      setPhase("error")
      return
    }

    audioBlob.current = null
    setPhase("done")
  }

  function reset() {
    setPhase("setup")
    setElapsed(0)
    setReference("")
    setErrorMessage("")
  }

  if (loadingCourses) return <Loader label="Loading your courses…" />

  if (phase === "done") {
    return (
      <div className="mx-auto max-w-md py-10 text-center">
        <CheckCircle2 size={48} className="mx-auto text-green-600" />
        <h1 className="mt-4 text-2xl font-extrabold">Recording uploaded</h1>
        <p className="mt-2 text-sm text-primary/70">
          Lectify is processing it now. You'll find it under My recordings, where you can review and publish the notes once they're ready.
        </p>
        <div className="mt-6 flex justify-center gap-3">
          <Link to="/contributor" className="rounded-full bg-primary px-5 py-2.5 text-sm font-semibold text-white hover:bg-primary-hover">
            My recordings
          </Link>
          <button onClick={reset} className="rounded-full border border-primary/20 px-5 py-2.5 text-sm font-semibold hover:border-primary">
            Record another
          </button>
        </div>
      </div>
    )
  }

  const busy = phase !== "setup"

  return (
    <div className="pb-10">
      <Link to="/contributor" className="inline-flex items-center gap-1 text-sm text-primary/60 hover:text-primary">
        <ArrowLeft size={16} /> My recordings
      </Link>
      <h1 className="mt-3 text-2xl font-extrabold sm:text-3xl">Record a lecture</h1>

      {courses.length === 0 ? (
        <div className="mt-6 rounded-3xl border-2 border-dashed border-primary/15 bg-white/60 p-8 text-center">
          <p className="text-sm text-primary/70">You can only record courses you're enrolled in, and you haven't picked any yet.</p>
          <Link to="/courses" className="mt-4 inline-block rounded-full bg-primary px-5 py-2 text-sm font-semibold text-white">
            Pick courses
          </Link>
        </div>
      ) : (
        <>
          {/* Lecture details */}
          <div className="mt-6 grid gap-4 rounded-3xl border border-primary/10 bg-white p-6 sm:grid-cols-2">
            <Field label="Course" htmlFor="course">
              <select
                id="course"
                value={courseId}
                disabled={busy}
                onChange={(e) => handleCourseChange(e.target.value)}
                className="w-full rounded-3xl border-2 border-primary/30 bg-white px-4 py-2 disabled:opacity-60"
              >
                <option value="" disabled>Select a course</option>
                {courses.map((c) => (
                  <option key={c.id} value={c.id}>{c.code}: {c.name}</option>
                ))}
              </select>
            </Field>
            <Field label="Lecturer name" htmlFor="lecturer">
              <input
                id="lecturer"
                value={lecturer}
                disabled={busy}
                onChange={(e) => setLecturer(e.target.value)}
                className="w-full rounded-3xl border-2 border-primary/30 px-4 py-2 disabled:opacity-60"
              />
            </Field>
            <Field label="Textbook reference (optional)" htmlFor="reference" className="sm:col-span-2">
              <input
                id="reference"
                value={reference}
                disabled={busy}
                placeholder="e.g. Stroud, Engineering Mathematics Ch. 2"
                onChange={(e) => setReference(e.target.value)}
                className="w-full rounded-3xl border-2 border-primary/30 px-4 py-2 disabled:opacity-60"
              />
            </Field>
          </div>

          {/* Recorder */}
          <div className="mt-6 rounded-3xl border border-primary/10 bg-white p-8 text-center">
            <span
              className={`inline-flex items-center gap-2 rounded-full px-3 py-1 text-xs font-bold ${
                phase === "recording" ? "bg-red-50 text-red-600" : "bg-primary/5 text-primary/60"
              }`}
            >
              <span className={`h-2 w-2 rounded-full ${phase === "recording" ? "animate-pulse bg-red-600" : "bg-primary/40"}`}></span>
              {phase === "recording" ? "Recording" : phase === "uploading" ? "Uploading…" : "Ready"}
            </span>

            <p className="mt-6 font-mono text-5xl font-bold tabular-nums sm:text-6xl">{formatClock(elapsed)}</p>

            {/* Level meter */}
            <div className="mx-auto mt-6 h-3 max-w-xs overflow-hidden rounded-full bg-primary/10">
              <div className="h-full rounded-full bg-accent transition-[width] duration-75" style={{ width: `${level * 100}%` }}></div>
            </div>

            <div className="mt-8">
              {phase === "setup" && (
                <button
                  onClick={startRecording}
                  aria-label="Start recording"
                  className="mx-auto grid h-24 w-24 place-items-center rounded-full bg-red-600 text-white shadow-lg transition-transform hover:scale-105"
                >
                  <Mic size={40} />
                </button>
              )}
              {phase === "recording" && (
                <button
                  onClick={endRecording}
                  className="inline-flex items-center gap-2 rounded-full border-2 border-primary px-6 py-3 font-semibold hover:bg-primary hover:text-white"
                >
                  <Square size={16} /> End recording
                </button>
              )}
              {phase === "uploading" && <Loader label="Uploading your recording. Keep this tab open." />}
              {phase === "error" && (
                <button onClick={upload} className="rounded-full bg-primary px-6 py-3 font-semibold text-white hover:bg-primary-hover">
                  Try uploading again
                </button>
              )}
            </div>

            {errorMessage && <p className="mt-4 text-sm text-red-600">{errorMessage}</p>}
            {phase === "setup" && !errorMessage && (
              <p className="mt-3 text-sm text-primary/60">Tap the mic to start. Keep your phone close to the lecturer.</p>
            )}
          </div>
        </>
      )}
    </div>
  )
}

type FieldProps = { label: string; htmlFor: string; className?: string; children: ReactNode }

function Field({ label, htmlFor, className = "", children }: FieldProps) {
  return (
    <div className={className}>
      <label htmlFor={htmlFor} className="mb-1 block text-sm font-semibold">{label}</label>
      {children}
    </div>
  )
}

// Stop the timer, the level meter, the recorder and the microphone.
function releaseMedia(m: Media) {
  if (m.timer) clearInterval(m.timer)
  if (m.raf) cancelAnimationFrame(m.raf)
  if (m.recorder && m.recorder.state !== "inactive") m.recorder.stop()
  m.stream?.getTracks().forEach((track) => track.stop())
  m.audioCtx?.close().catch(() => {})
  Object.assign(m, { recorder: null, stream: null, audioCtx: null, timer: null, raf: null })
}

// 3725 -> "01:02:05"
function formatClock(totalSeconds: number) {
  const h = String(Math.floor(totalSeconds / 3600)).padStart(2, "0")
  const m = String(Math.floor((totalSeconds % 3600) / 60)).padStart(2, "0")
  const s = String(totalSeconds % 60).padStart(2, "0")
  return `${h}:${m}:${s}`
}

// Turn Supabase errors into something a student understands. A
// "row-level security" error means the database refused the action.
function friendlyError(error: { message?: string; code?: string; statusCode?: string }) {
  const text = `${error.message ?? ""} ${error.code ?? ""}`
  if (text.includes("row-level security") || text.includes("42501") || error.statusCode === "403") {
    return "Upload refused: your account isn't approved as a contributor yet, or you're not enrolled in this course."
  }
  return "Upload failed. Check your internet connection and try again. Your recording is still here."
}

export default RecordLecture
