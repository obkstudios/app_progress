// Test command: transcribe a lecture on your laptop, without Supabase.
//
//   npm run transcribe-local -- --audio ../samples/lecture.m4a --slides ../samples/slides.pdf \
//       --course "CSM 251" --name "Introductory Electronics I" --lecturer "Dr. ..."
//
// Add --dry-run to do everything except call OpenAI (no key needed, no cost):
// it shows the chunks and the keywords that would be sent.
//
// Writes into backend/output/<audio file name>/:
//   transcript.txt   readable, one paragraph per chunk with times
//   transcript.json  the same data the pipeline uses
//   keywords.txt     the slide words given to the speech model
import { mkdir, mkdtemp, readFile, rm, writeFile } from "node:fs/promises"
import { tmpdir } from "node:os"
import { basename, extname, join, resolve } from "node:path"
import { parseArgs } from "node:util"
import OpenAI from "openai"
import { splitAudio } from "../audio.ts"
import { MODELS, required } from "../config.ts"
import { pickKeywords, readPdfPages } from "../slides.ts"
import { clock, transcribeChunks, transcriptAsText } from "../transcribe.ts"

const { values } = parseArgs({
  options: {
    audio: { type: "string" },
    slides: { type: "string" },
    course: { type: "string" },
    name: { type: "string" },
    lecturer: { type: "string" },
    out: { type: "string" },
    "dry-run": { type: "boolean", default: false },
  },
})

if (!values.audio) {
  console.error('Give the recording: npm run transcribe-local -- --audio path/to/lecture.m4a [--slides slides.pdf] [--dry-run]')
  process.exit(1)
}

const audio = resolve(values.audio)
const outDir = resolve(values.out ?? join("output", basename(audio, extname(audio))))
const workDir = await mkdtemp(join(tmpdir(), "lectify-"))

try {
  console.log(`Preparing and cutting ${basename(audio)} ...`)
  const { duration, chunks } = await splitAudio(audio, workDir)
  console.log(`Length ${clock(duration)}, ${chunks.length} chunk(s):`)
  for (const c of chunks) console.log(`  ${c.index + 1}. ${clock(c.start)} - ${clock(c.end)}`)

  const lectureWords = [values.course, values.name, values.lecturer].filter((w): w is string => Boolean(w))
  let keywords = lectureWords
  if (values.slides) {
    const pages = await readPdfPages(new Uint8Array(await readFile(resolve(values.slides))))
    keywords = pickKeywords(pages, lectureWords)
    console.log(`Slides: ${pages.length} pages, ${keywords.length} keywords.`)
  }
  await mkdir(outDir, { recursive: true })
  await writeFile(join(outDir, "keywords.txt"), keywords.join("\n") + "\n")

  if (values["dry-run"]) {
    console.log(`Dry run: OpenAI was not called. Keywords are in ${join(outDir, "keywords.txt")}`)
  } else {
    required("OPENAI_API_KEY")
    console.log(`Transcribing with ${MODELS.transcribe} ...`)
    const transcript = await transcribeChunks(
      new OpenAI(),
      chunks,
      duration,
      keywords,
      { courseCode: values.course, courseName: values.name, lecturer: values.lecturer },
      (done, total) => console.log(`  chunk ${done} of ${total} done`),
    )
    await writeFile(join(outDir, "transcript.json"), JSON.stringify(transcript, null, 2))
    await writeFile(join(outDir, "transcript.txt"), transcriptAsText(transcript) + "\n")
    const unsure = transcript.chunks.reduce((n, c) => n + c.unsure.length, 0)
    console.log(`Done. ${unsure} unsure passage(s). Read ${join(outDir, "transcript.txt")}`)
  }
} finally {
  // The chunks are copies of a real lecture: don't leave them in the temp folder.
  await rm(workDir, { recursive: true, force: true })
}
