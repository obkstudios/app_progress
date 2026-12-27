// The web server. Start it with: npm start (from backend/).
//
//   GET  /health                   "is the server up?"
//   POST /recordings/:id/process   start (or retry) the pipeline for a recording
//
// The browser uploads the audio straight to Supabase Storage first, then
// calls POST /recordings/:id/process with the user's login token. We answer
// "202 Accepted" at once and do the work in the background (jobs.ts): the
// job takes many minutes and a request held open that long would time out.
// The app follows progress by reading recordings.status.
import express, { type NextFunction, type Request, type Response } from "express"
import { required } from "./config.ts"
import { db, getRecording, isContributor } from "./db.ts"
import { enqueue, isQueued, resumeUnfinished } from "./jobs.ts"

// Fail at start-up, not halfway through a job, if a setting is missing.
for (const name of ["OPENAI_API_KEY", "SUPABASE_URL", "SUPABASE_SERVICE_ROLE_KEY", "CORS_ORIGIN"]) required(name)

const app = express()
const allowedOrigin = required("CORS_ORIGIN")

// CORS: browsers only let the Lectify frontend's address call this server.
app.use((req, res, next) => {
  if (req.headers.origin === allowedOrigin) {
    res.setHeader("Access-Control-Allow-Origin", allowedOrigin)
    res.setHeader("Vary", "Origin")
    res.setHeader("Access-Control-Allow-Headers", "Authorization, Content-Type")
    res.setHeader("Access-Control-Allow-Methods", "GET, POST, OPTIONS")
  }
  if (req.method === "OPTIONS") return void res.sendStatus(204)
  next()
})

app.get("/health", (_req, res) => {
  res.json({ ok: true })
})

app.post("/recordings/:id/process", async (req: Request<{ id: string }>, res: Response) => {
  // 1. Who is asking? The token is the user's Supabase login (the frontend
  //    sends supabase.auth.getSession()'s access_token). Supabase checks it.
  const token = req.headers.authorization?.match(/^Bearer (.+)$/)?.[1]
  if (!token) return void res.status(401).json({ error: "Not logged in." })
  const { data, error } = await db().auth.getUser(token)
  if (error || !data.user) return void res.status(401).json({ error: "Your login has expired. Log in again." })

  // 2. May they? Only a contributor, and only for their own recording.
  //    This check matters: the steps after it use the service role key,
  //    which ignores RLS.
  if (!/^[0-9a-f-]{36}$/i.test(req.params.id)) return void res.status(404).json({ error: "Recording not found." })
  const recording = await getRecording(req.params.id)
  if (!recording || recording.contributor_id !== data.user.id) return void res.status(404).json({ error: "Recording not found." })
  if (!(await isContributor(data.user.id))) return void res.status(403).json({ error: "Only contributors can process recordings." })

  // 3. Is there anything to do?
  if (recording.status === "published" || recording.status === "ready_for_review") {
    return void res.status(409).json({ error: `This recording is already ${recording.status.replaceAll("_", " ")}.` })
  }
  if (!recording.audio_path) return void res.status(400).json({ error: "Upload the audio file first." })

  // 4. Queue it and answer straight away.
  const queued = isQueued(recording.id) ? false : enqueue(recording.id)
  res.status(202).json({ id: recording.id, status: recording.status, queued, message: queued ? "Started." : "Already running." })
})

// Any unexpected error: log it here, send the browser a plain message
// (never the details, which could include internal paths).
// Express knows this is the error handler because it takes FOUR arguments,
// so _next must stay even though it isn't used.
// eslint-disable-next-line @typescript-eslint/no-unused-vars
app.use((error: unknown, _req: Request, res: Response, _next: NextFunction) => {
  console.error(error)
  res.status(500).json({ error: "Something went wrong on the server." })
})

const port = Number(process.env.PORT ?? 8787)
app.listen(port, () => {
  console.log(`Lectify backend on http://localhost:${port} (accepting requests from ${allowedOrigin})`)
  resumeUnfinished().catch((error) => console.error("Could not check for unfinished recordings:", error))
})
