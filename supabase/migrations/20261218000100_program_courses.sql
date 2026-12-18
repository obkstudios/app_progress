-- =====================================================================
-- Lectify: which courses each programme takes, per year.
--
-- One row = "students of <program> in year <year_group> take <course>".
-- The Courses page uses it to show a student the courses of their own
-- programme and year (from their profile), instead of every course in
-- the university.
--
-- A course can appear under many programmes (e.g. a maths course shared
-- by several engineering programmes): that's just several rows.
--
-- HOW TO RUN: after 20261218000000_contributor_model.sql. Paste into the
-- Supabase SQL editor and run once. Safe to re-run.
-- The actual programme -> course data goes in supabase/dev/seed_program_courses.sql.
-- =====================================================================

begin;

create table if not exists public.program_courses (
  id            uuid primary key default gen_random_uuid(),
  university_id uuid not null references public.universities(id),
  -- Must match the programme name EXACTLY as students pick it at signup
  -- (the strings in src/pages/programs.js), e.g. 'BSc. Computer Science'.
  program       text not null,
  course_id     uuid not null references public.courses(id) on delete cascade,
  year_group    int  not null check (year_group between 1 and 6),
  -- 1 = first semester, 2 = second semester, null = unknown / both.
  semester      int  check (semester in (1, 2)),
  created_at    timestamptz not null default now(),
  unique (program, course_id, year_group)
);

-- The Courses page looks rows up by (program, year_group).
create index if not exists program_courses_lookup
  on public.program_courses (university_id, program, year_group);

-- university_id always comes from the course, so it can't be set wrong.
create or replace function public.lectify_fill_program_course_university()
returns trigger language plpgsql as $$
begin
  select c.university_id into new.university_id
    from public.courses c where c.id = new.course_id;
  return new;
end;
$$;

drop trigger if exists lectify_fill_program_course_university on public.program_courses;
create trigger lectify_fill_program_course_university
  before insert or update of course_id on public.program_courses
  for each row execute function public.lectify_fill_program_course_university();

-- RLS: logged-in users read the mappings of their own university.
-- Nobody writes from the app; you fill this table from the SQL editor.
alter table public.program_courses enable row level security;

drop policy if exists "lectify: read program courses" on public.program_courses;
create policy "lectify: read program courses" on public.program_courses
  for select to authenticated
  using (university_id = public.current_user_university_id());

grant select on public.program_courses to authenticated;

commit;
