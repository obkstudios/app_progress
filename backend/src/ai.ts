// One AI call that must come back as JSON in a fixed shape.
//
// Request shape from the structured-outputs guide (checked 2026-12-26):
//   responses.create({ model, instructions, input,
//     text: { format: { type: "json_schema", name, schema, strict: true } } })
// PDF slides go in as an "input_file" part (pdf-files guide): the API reads
// both the text and a picture of each page.
import { Ajv } from "ajv"
import OpenAI from "openai"
import type { ResponseInputContent } from "openai/resources/responses/responses"
import { LIMITS, MODELS } from "./config.ts"

let client: OpenAI | null = null
// Reads OPENAI_API_KEY from the environment. Created on first use only.
export function openai(): OpenAI {
  client ??= new OpenAI()
  return client
}

const ajv = new Ajv({ allErrors: true, strict: false })

export type Attachment = { filename: string; pdf: Uint8Array }

export type StructuredRequest = {
  name: string // a-z, 0-9, _ or -, max 64 characters (SDK types)
  schema: Record<string, unknown>
  instructions: string // the prompt from backend/prompts/
  input: unknown // our data, sent as JSON text
  attachments?: Attachment[]
  // Extra checks in code. Return problems; an empty list means "accepted".
  check?: (value: never) => string[]
}

export class AiReplyRejected extends Error {
  problems: string[]
  constructor(name: string, problems: string[]) {
    super(`${name}: the AI reply failed our checks after ${LIMITS.retries + 1} tries: ${problems.slice(0, 5).join("; ")}`)
    this.problems = problems
  }
}

// Ask, check, and ask again (same request) up to LIMITS.retries times.
// Network errors and "busy" (429) replies are already retried by the SDK.
export async function askStructured<T>(request: StructuredRequest): Promise<T> {
  const validate = ajv.compile(request.schema)
  const content: ResponseInputContent[] = [{ type: "input_text", text: JSON.stringify(request.input) }]
  for (const file of request.attachments ?? []) {
    content.push({
      type: "input_file",
      filename: file.filename,
      file_data: `data:application/pdf;base64,${Buffer.from(file.pdf).toString("base64")}`,
    })
  }

  let problems: string[] = []
  for (let attempt = 0; attempt <= LIMITS.retries; attempt++) {
    const response = await openai().responses.create({
      model: MODELS.text,
      instructions: request.instructions,
      input: [{ role: "user", content }],
      text: { format: { type: "json_schema", name: request.name, schema: request.schema, strict: true } },
    })
    if (response.status === "incomplete") {
      problems = [`reply cut off (${response.incomplete_details?.reason ?? "unknown reason"})`]
      continue
    }
    let value: unknown
    try {
      value = JSON.parse(response.output_text)
    } catch {
      problems = ["reply was not valid JSON"]
      continue
    }
    if (!validate(value)) {
      problems = (validate.errors ?? []).map((e) => `${e.instancePath || "/"} ${e.message}`)
      continue
    }
    problems = request.check ? request.check(value as never) : []
    if (problems.length === 0) return value as T
  }
  throw new AiReplyRejected(request.name, problems)
}
