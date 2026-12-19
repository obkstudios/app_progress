import { useEffect, useState } from "react"
import { Link } from "react-router-dom"
import { Mic } from "lucide-react"
import { supabase } from "../lib/supabase"
import { useSignedInUser } from "../context/useAuth"
import { isTestModeContributor } from "../lib/roles"
import { formatDate } from "../lib/notes"
import { STAGE_LABELS, formatDuration, latestNote, recordingStage } from "../lib/recordings"
import Loader from "../components/Loader"
import type { Course, Note, Recording } from "../types/database"

// Exactly the columns the query below asks for.
type RecordingRow = Pick<Recording, "id" | "lecturer_name" | "status" | "created_at" | "duration_seconds"> & {
  courses: Pick<Course, "code" | "name">
  notes: Pick<Note, "id" | "title" | "published_at" | "created_at">[]
}

// Contributor home: a big "Record" button and the history of everything
// this contributor has recorded, with its processing status.
function Contributor() {
  const { user, profile } = useSignedInUser()
  const [recordings, setRecordings] = useState<RecordingRow[]>([])
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState("")

  useEffect(() => {
    async function load() {
      const { data, error } = await supabase
        .from("recordings")
        .select("id, lecturer_name, status, created_at, duration_seconds, courses(code, name), notes(id, title, published_at, created_at)")
        .eq("contributor_id", user.id)
        .order("created_at", { ascending: false })
      if (error) setError("Couldn't load your recordings. Please refresh and try again.")
      else setRecordings(data)
      setLoading(false)
    }
    load()
  }, [user.id])

  return (
    <div className="space-y-8">
      {isTestModeContributor(profile) && <TestModeNotice />}

      <div className="rounded-3xl bg-primary p-8 text-center text-white">
        <h1 className="text-2xl font-extrabold sm:text-3xl">Ready to record a lecture?</h1>
        <p className="mt-2 text-sm text-white/70">Record it here and Lectify drafts the notes for you to review.</p>
        <Link
          to="/contributor/record"
          className="mt-6 inline-flex items-center gap-2 rounded-full bg-accent px-6 py-3 font-semibold text-primary hover:bg-accent-hover"
        >
          <Mic size={18} /> Record a lecture
        </Link>
      </div>

      <section>
        <h2 className="text-lg font-bold">My recordings</h2>
        {loading ? (
          <Loader />
        ) : error ? (
          <p className="mt-3 rounded-2xl bg-red-50 p-3 text-sm text-red-700">{error}</p>
        ) : recordings.length === 0 ? (
          <p className="mt-3 text-sm text-primary/60">You haven't recorded anything yet.</p>
        ) : (
          <div className="mt-3 grid gap-3">
            {recordings.map((rec) => {
              const stage = recordingStage(rec)
              const label = STAGE_LABELS[stage]
              const note = latestNote(rec)
              return (
                <div
                  key={rec.id}
                  className="flex flex-col gap-3 rounded-3xl border border-primary/10 bg-white p-4 sm:flex-row sm:items-center sm:justify-between"
                >
                  <div>
                    <p className="text-xs font-bold uppercase tracking-wider text-accent">{rec.courses?.code}</p>
                    <p className="font-semibold">{note?.title || rec.courses?.name}</p>
                    <p className="mt-1 text-xs text-primary/60">
                      {rec.lecturer_name} · {formatDate(rec.created_at)}
                      {rec.duration_seconds ? ` · ${formatDuration(rec.duration_seconds)}` : ""}
                    </p>
                  </div>
                  <div className="flex items-center gap-2">
                    <span className={`rounded-full px-3 py-1 text-xs font-semibold ${label.className}`}>{label.text}</span>
                    {stage === "review" && (
                      <Link to={`/contributor/review/${rec.id}`} className="rounded-full bg-primary px-4 py-1.5 text-sm font-semibold text-white hover:bg-primary-hover">
                        Review & publish
                      </Link>
                    )}
                    {stage === "published" && note && (
                      <Link to={`/notes/${note.id}`} className="rounded-full border border-primary/20 px-4 py-1.5 text-sm font-semibold hover:border-primary">
                        View
                      </Link>
                    )}
                  </div>
                </div>
              )
            })}
          </div>
        )}
      </section>
    </div>
  )
}

function TestModeNotice() {
  return (
    <p className="rounded-2xl border border-accent bg-accent-soft p-4 text-sm">
      <strong>Test mode:</strong> you can see contributor screens because VITE_DEV_FORCE_CONTRIBUTOR is on, but the
      database hasn't approved this account. Uploads will be refused until you run supabase/dev/make_contributor.sql
      for your email.
    </p>
  )
}

export default Contributor
