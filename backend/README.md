# Lectify backend

Turns an uploaded lecture recording (plus optional slides) into draft topics,
notes and quizzes. Runs on your laptop for now.

## Setup

1. Install Node 24 or later and ffmpeg (`ffmpeg -version` must work).
2. `cd backend` then `npm install`.
3. Copy `.env.example` to `.env` and fill it in. `.env` is never committed.

## Commands

| Command | What it does |
|---|---|
| `npm start` | Starts the server on `http://localhost:8787`. |
| `npm run transcribe-local -- --audio ../samples/x.m4a --slides ../samples/x.pdf --course "CSM 251" --name "Introductory Electronics I"` | Transcribes one file on your laptop, without Supabase. Writes `output/<name>/transcript.txt`. Needs only `OPENAI_API_KEY`. Add `--dry-run` to skip OpenAI: no key needed, no cost. |
| `npm test` | Unit tests (no keys needed). |
| `npm run typecheck` | Type-checks the code. |

## How a recording is processed

```
browser uploads audio (and slides) to Supabase Storage
  -> POST /recordings/:id/process   (answers 202 at once)
  -> jobs.ts queue, one job at a time
  -> pipeline.ts:
       transcribing  ffmpeg: any format -> mono mp3 -> ~10 min chunks cut at silences
                     gpt-transcribe per chunk, with slide keywords + previous chunk as prompt
       generating    pass 0 clean (per chunk)  -> pass 1 outline
                     -> pass 2, one topic per section, 3 at a time
                     -> pass 3, cumulative and final quizzes
       ready_for_review   (or failed, with error_message)
```

Running the job again (the same POST) continues where it stopped. Saved
in-between results are reused, and only failed sections are redone.

## Where things are

- `src/config.ts`: every model name and limit.
- `prompts/`: one file per pass, plus `house-rules.md`. **These are still TODO.**
  Until real text is pasted, the pipeline stops at the first AI pass with a
  clear message. Transcription itself needs no prompt file.
- `src/schemas.ts`: the JSON each pass must return.
- `src/quizChecks.ts`: quiz rules from `docs/output-spec.md`.
