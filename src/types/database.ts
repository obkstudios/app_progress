// The shape of every Supabase table, so TypeScript can check our queries.
// Misspell a table or column name and `npm run typecheck` reports it.
//
// Written by hand from supabase/migrations/. If a migration changes a table,
// change it here too: TypeScript can't see the real database.
// "| null" means the column can be empty.
//
// These are `type`s, not `interface`s, because supabase-js requires it.

// ---- Contents of the jsonb columns on notes ----
export type NoteSection = { heading: string; body: string }
export type ActionType = "assignment" | "deadline" | "exam_hint" | "other"
export type ActionItem = { type: ActionType; text: string }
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
  status: string // becomes a fixed list of values in Phase B
  created_at: string
}

export type Note = {
  id: string
  university_id: string | null
  recording_id: string
  course_id: string
  title: string | null
  summary_detailed: NoteSection[]
  action_items: ActionItem[]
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
      notes: Table<Note, "recording_id", [ForeignKey<"recording_id", "recordings">, ForeignKey<"course_id", "courses">]>
    }
    Views: Record<never, never>
    Functions: Record<never, never>
  }
}
