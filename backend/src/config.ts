// Every setting the backend uses, in one place.
// ALL model names live here (and can be overridden from backend/.env).
//
// Facts about OpenAI below were checked on 2026-12-26 in the official docs:
//   models:          https://developers.openai.com/api/docs/models
//   speech-to-text:  https://developers.openai.com/api/docs/guides/speech-to-text
//   PDF input:       https://developers.openai.com/api/docs/guides/pdf-files
// Values the docs do NOT state are marked "UNVERIFIED, check docs".

export const MODELS = {
  // The speech-to-text model the guide recommends. Returns plain text (json),
  // no timestamps, which is why we keep our own chunk start times.
  transcribe: process.env.OPENAI_TRANSCRIBE_MODEL ?? "gpt-transcribe",
  // Text model for the cleaning pass and passes 1-3. The models page lists it
  // as the one "to balance intelligence and cost" ($2 in / $10 out per 1M tokens).
  text: process.env.OPENAI_TEXT_MODEL ?? "gpt-6.2-sol",
}

export const TRANSCRIBE_LANGUAGES = (process.env.TRANSCRIBE_LANGUAGES ?? "en")
  .split(",")
  .map((code) => code.trim())
  .filter(Boolean)

export const LIMITS = {
  // Speech-to-text guide: "Files can be up to 25 MB."
  maxChunkBytes: 25 * 1024 * 1024,
  // The brief: chunks of about 10 minutes, cut at a silence.
  chunkSeconds: 600,
  // How far from the 10-minute mark we look for a silence to cut at.
  cutSearchSeconds: 90,
  // When no silence is found we cut hard and repeat this much audio at the
  // start of the next chunk, so no word is lost in the cut.
  overlapSeconds: 2,
  // PDF guide: "each file must be under 50 MB."
  maxPdfBytes: 50 * 1024 * 1024,
  // How many slide words we pass as transcription keywords.
  // UNVERIFIED, check docs: the docs give no maximum number of keywords.
  maxKeywords: 60,
  // How much of the previous chunk's text we pass as the prompt.
  // UNVERIFIED, check docs: the prompt limit for gpt-transcribe is not stated
  // (whisper-1's was 224 tokens, so we stay well under that).
  promptChars: 600,
  // A token whose probability is below this counts as "the model was unsure".
  // Our own choice, not an OpenAI value.
  unsureProbability: 0.4,
  // Pass 2 sections running at the same time.
  parallelSections: 3,
  // Extra materials (textbook chapters, handouts): how much text each Pass 2
  // section gets, about 6,000 tokens. Our own choice, to keep the cost per
  // section down; the model itself could read far more.
  materialCharsPerSection: 24_000,
  // Materials are cut into pieces of about this size before choosing.
  materialPieceChars: 2_500,
  // Extra attempts when an AI reply fails our checks (bad JSON shape or a quiz rule).
  retries: 2,
}

// Settings that are secrets or differ per machine. Read only when needed, so
// the local test command works with just OPENAI_API_KEY.
export function required(name: string): string {
  const value = process.env[name]
  if (!value) throw new Error(`${name} is missing. Copy backend/.env.example to backend/.env and fill it in.`)
  return value
}

export const FFMPEG = process.env.FFMPEG_PATH ?? "ffmpeg"
export const FFPROBE = process.env.FFPROBE_PATH ?? "ffprobe"

// Supabase Storage bucket names (created in the Phase B migrations).
export const BUCKETS = { audio: "recordings", slides: "slides", materials: "materials" }
