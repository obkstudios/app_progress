// The shape of every Supabase table, so TypeScript can check our queries.
// Misspell a table or column name and `npm run typecheck` reports it.
//
// Written by hand from supabase/migrations/. If a migration changes a table,
// change it here too: TypeScript can't see the real database.
// "| null" means the column can be empty.
//
// These are `type`s, not `interface`s, because supabase-js requires it.

// ---- Fixed lists of allowed values (the database enforces the same lists) ----
export type ActionType = "assignment" | "deadline" | "exam_hint" | "other"
// uploaded -> transcribing -> generating -> ready_for_review -> published, or failed
export type RecordingStatus =
  | "uploaded"
  | "transcribing"
  | "generating"
  | "ready_for_review"
  | "published"
  | "failed"
export type RecordingSource = "upload" | "browser_recording"
export type TopicStatus = "draft" | "published"
// mini + checkpoint belong to a topic; cumulative + final to the whole lecture
export type QuizKind = "mini" | "checkpoint" | "cumulative" | "final"
export type OptionLetter = "A" | "B" | "C" | "D"

// ---- Contents of the jsonb columns on notes (old format, being replaced by topics) ----
export type NoteSection = { heading: string; body: string }
export type NoteActionItem = { type: ActionType; text: string }
export type PracticeQuestion = {
  question: string
  options: string[]
  correct_index: number
  explanation: string
}

// ---- One row of each table ----
export type University = { id: string; name: string }

export type Profile = {
  id: string
  university_id: string
  full_name: string | null
  program: string | null
  year_group: number | null
  is_contributor: boolean
}

export type Course = {
  id: string
  university_id: string
  code: string
  name: string
  department: string
  lecturer: string | null
}

export type Enrollment = {
  id: string
  university_id: string
  profile_id: string
  course_id: string
}

export type ProgramCourse = {
  id: string
  university_id: string
  program: string
  course_id: string
  year_group: number
  semester: number | null
}

export type Recording = {
  id: string
  university_id: string | null
  course_id: string
  contributor_id: string
  lecturer_name: string | null
  textbook_reference: string | null
  topic: string | null
  audio_path: string | null
  duration_seconds: number | null
  slides_path: string | null
  source: RecordingSource
  status: RecordingStatus
  error_message: string | null
  created_at: string
}

// An extra file (textbook chapter, handout) uploaded with a recording for
// the AI pipeline. Not the same as "Your materials" on the course page,
// which never leave the student's device.
export type RecordingMaterial = {
  id: string
  university_id: string
  recording_id: string
  file_path: string // inside the "materials" storage bucket
  file_name: string
  mime_type: "application/pdf" | "text/plain" | "text/markdown"
  size_bytes: number | null
  created_at: string
}

// One major section of a lecture.
export type Topic = {
  id: string
  university_id: string
  course_id: string
  recording_id: string
  title: string
  section_order: number
  content_markdown: string
  key_takeaways: string[]
  estimated_read_minutes: number | null
  status: TopicStatus
  verify: unknown[] // the exact shape is decided with the Pass 2 prompt
  published_at: string | null
  created_at: string
  updated_at: string
}

export type ActionItem = {
  id: string
  university_id: string
  topic_id: string
  type: ActionType
  text: string
  item_order: number
  created_at: string
}

export type Quiz = {
  id: string
  university_id: string
  recording_id: string
  topic_id: string | null // null for cumulative and final quizzes
  kind: QuizKind
  after_section: number | null
  after_part: number | null // mini quizzes only: show after this part of the topic
  after_heading: string | null // mini quizzes only: show inside the notes, after this heading
  quiz_order: number
  created_at: string
}

export type QuizQuestion = {
  id: string
  university_id: string
  quiz_id: string
  question_order: number
  question: string
  option_a: string
  option_b: string
  option_c: string
  option_d: string
  correct_option: OptionLetter
  explanation_a: string
  explanation_b: string
  explanation_c: string
  explanation_d: string
  created_at: string
}

// Old table: replaced by topics. Kept as an archive.
export type Note = {
  id: string
  university_id: string | null
  recording_id: string
  course_id: string
  title: string | null
  summary_detailed: NoteSection[]
  action_items: NoteActionItem[]
  practice_questions: PracticeQuestion[]
  published_at: string | null
  created_at: string
  updated_at: string
}

// ---- The format supabase-js expects ----
// A foreign key, so joins like "recordings(courses(code))" get the right type.
type ForeignKey<Column extends string, Table extends string> = {
  foreignKeyName: string
  columns: [Column]
  isOneToOne: false
  referencedRelation: Table
  referencedColumns: ["id"]
}

type Table<Row, Required extends keyof Row, Relationships extends ForeignKey<string, string>[]> = {
  Row: Row
  Insert: Pick<Row, Required> & Partial<Row> // Required = columns you must provide
  Update: Partial<Row>
  Relationships: Relationships
}

export type Database = {
  public: {
    Tables: {
      universities: Table<University, "name", []>
      profiles: Table<Profile, "id" | "university_id", [ForeignKey<"university_id", "universities">]>
      courses: Table<Course, "university_id" | "code" | "name" | "department", [ForeignKey<"university_id", "universities">]>
      enrollments: Table<
        Enrollment,
        "university_id" | "profile_id" | "course_id",
        [ForeignKey<"profile_id", "profiles">, ForeignKey<"course_id", "courses">]
      >
      program_courses: Table<ProgramCourse, "program" | "course_id" | "year_group", [ForeignKey<"course_id", "courses">]>
      recordings: Table<
        Recording,
        "university_id" | "course_id" | "contributor_id" | "lecturer_name",
        [ForeignKey<"course_id", "courses">, ForeignKey<"contributor_id", "profiles">]
      >
      // university_id is filled in by database triggers on the tables below,
      recording_materials: Table<
        RecordingMaterial,
        "recording_id" | "file_path" | "file_name" | "mime_type",
        [ForeignKey<"recording_id", "recordings">]
      >
      // so it isn't in the "must provide" list.
      topics: Table<
        Topic,
        "recording_id" | "title" | "section_order",
        [ForeignKey<"recording_id", "recordings">, ForeignKey<"course_id", "courses">]
      >
      action_items: Table<ActionItem, "topic_id" | "text", [ForeignKey<"topic_id", "topics">]>
      quizzes: Table<Quiz, "kind", [ForeignKey<"topic_id", "topics">, ForeignKey<"recording_id", "recordings">]>
      quiz_questions: Table<
        QuizQuestion,
        "quiz_id" | "question" | "option_a" | "option_b" | "option_c" | "option_d" | "correct_option",
        [ForeignKey<"quiz_id", "quizzes">]
      >
      notes: Table<Note, "recording_id", [ForeignKey<"recording_id", "recordings">, ForeignKey<"course_id", "courses">]>
    }
    Views: Record<never, never>
    Functions: Record<never, never>
  }
}
