-- =====================================================================
-- Lectify: two-role contributor model (student + contributor)
--
-- HOW TO RUN: review it first, then paste the whole file into the Supabase
-- SQL editor and run it once. It runs inside one transaction (BEGIN ... COMMIT):
-- if any statement fails, NOTHING is changed.
--
-- SAFE TO RE-RUN: every step checks what already exists ("if not exists",
-- guarded DO blocks), so running it twice does no harm.
--
-- ASSUMPTION: every table uses uuid primary keys. Step 0 checks this and
-- stops the whole migration if an existing table uses another id type.
-- =====================================================================

begin;

-- ---------------------------------------------------------------------
-- STEP 0. Pre-flight check: stop if existing id columns aren't uuid.
-- (The Supabase table editor defaults to int8 ids; this migration links
-- tables with uuid foreign keys, so a mismatch must be fixed first.)
-- ---------------------------------------------------------------------
do $$
declare
  bad text;
begin
  select string_agg(table_name || '.id is ' || data_type, ', ')
    into bad
    from information_schema.columns
   where table_schema = 'public'
     and table_name in ('universities','profiles','courses','enrollments','recordings','notes')
     and column_name = 'id'
     and data_type <> 'uuid';
  if bad is not null then
    raise exception 'Lectify migration stopped: % (expected uuid). Nothing was changed.', bad;
  end if;
end $$;

-- ---------------------------------------------------------------------
-- STEP 1. Remove old "rep" RLS policies.
-- Done BEFORE renaming columns, because Postgres rewrites policy text
-- when a column is renamed and the word "rep" would disappear.
-- Only policies that mention rep, or compare the old text role to
-- 'contributor' (replaced by the is_contributor flag), are dropped. Each
-- one is printed as a NOTICE so you can see exactly what was removed.
-- ---------------------------------------------------------------------
do $$
declare
  p record;
  rep_pattern constant text := '(\mrep_id\M|''rep''|''contributor''|\mis_rep\M|class_rep|representative)';
begin
  for p in
    select schemaname, tablename, policyname
      from pg_policies
     where schemaname = 'public'
       and tablename in ('universities','profiles','courses','enrollments','recordings','notes')
       and (   coalesce(qual, '')       ~* rep_pattern
            or coalesce(with_check, '') ~* rep_pattern
            or policyname ~* '(\mreps?\M|\mrep_)')
  loop
    execute format('drop policy %I on %I.%I', p.policyname, p.schemaname, p.tablename);
    raise notice 'Dropped old rep policy "%" on %', p.policyname, p.tablename;
  end loop;
end $$;

-- ---------------------------------------------------------------------
-- STEP 2. Rename old columns to the new names (only if the old one exists
-- and the new one doesn't). Renaming keeps all existing data in place.
-- ---------------------------------------------------------------------
create or replace function pg_temp.lectify_rename_column(t text, old_col text, new_col text)
returns void language plpgsql as $$
declare
  has_old boolean;
  has_new boolean;
begin
  select exists (select 1 from information_schema.columns
                  where table_schema = 'public' and table_name = t and column_name = old_col) into has_old;
  select exists (select 1 from information_schema.columns
                  where table_schema = 'public' and table_name = t and column_name = new_col) into has_new;
  if has_old and not has_new then
    execute format('alter table public.%I rename column %I to %I', t, old_col, new_col);
    raise notice 'Renamed %.% -> %', t, old_col, new_col;
  elsif has_old and has_new then
    raise notice 'Both %.% and %.% exist: left alone, merge them by hand', t, old_col, t, new_col;
  end if;
end $$;

select pg_temp.lectify_rename_column('recordings',  'rep_id',     'contributor_id');
select pg_temp.lectify_rename_column('recordings',  'student_id', 'contributor_id');
select pg_temp.lectify_rename_column('courses',     'rep_id',     'primary_contributor_id');
select pg_temp.lectify_rename_column('enrollments', 'student_id', 'profile_id');
select pg_temp.lectify_rename_column('enrollments', 'user_id',    'profile_id');

-- ---------------------------------------------------------------------
-- STEP 3. Tables. "create table if not exists" does nothing for tables you
-- already have; the "add column if not exists" lines then fill in any
-- missing columns without touching existing data.
-- ---------------------------------------------------------------------

-- 3a. universities: one row per university (multi-tenant root).
create table if not exists public.universities (
  id         uuid primary key default gen_random_uuid(),
  name       text not null,
  created_at timestamptz not null default now()
);

-- Seed KNUST, but only if the table is empty. KNUST is the single tenant,
-- so an existing row is assumed to be KNUST whatever it's called.
insert into public.universities (name)
select 'KNUST'
 where not exists (select 1 from public.universities);

-- 3b. profiles: one row per signed-up user (id = auth.users.id).
create table if not exists public.profiles (
  id             uuid primary key references auth.users(id) on delete cascade,
  university_id  uuid references public.universities(id),
  full_name      text,
  program        text,
  year_group     int,
  is_contributor boolean not null default false,
  created_at     timestamptz not null default now()
);
alter table public.profiles add column if not exists university_id  uuid references public.universities(id);
alter table public.profiles add column if not exists full_name      text;
alter table public.profiles add column if not exists program        text;
alter table public.profiles add column if not exists year_group     int;
alter table public.profiles add column if not exists is_contributor boolean not null default false;

-- If an old "role" column exists, copy rep/contributor values into the
-- new flag. The role column itself is NOT dropped here (see the end of file).
do $$
begin
  if exists (select 1 from information_schema.columns
              where table_schema = 'public' and table_name = 'profiles' and column_name = 'role') then
    execute $q$update public.profiles
                  set is_contributor = true
                where role::text in ('rep','class_rep','representative','contributor')$q$;
    raise notice 'profiles.role found: rep/contributor rows now have is_contributor = true';
  end if;
end $$;

-- DATA CHANGE: profiles with no university are assigned to KNUST, the only
-- tenant for now. Affects only rows where university_id is currently empty
-- (your profiles.university_id is already required, so expect 0 rows).
update public.profiles
   set university_id = (select id from public.universities
                         order by (name ilike 'KNUST%' or name ilike 'Kwame Nkrumah%') desc, name
                         limit 1)
 where university_id is null;

-- 3c. courses
create table if not exists public.courses (
  id                     uuid primary key default gen_random_uuid(),
  university_id          uuid not null references public.universities(id),
  code                   text not null,
  name                   text not null,
  lecturer               text,
  -- Optional "main" contributor for the course. NOT exclusive: any enrolled
  -- contributor can still record this course.
  primary_contributor_id uuid references public.profiles(id) on delete set null,
  created_at             timestamptz not null default now(),
  unique (university_id, code)
);
alter table public.courses add column if not exists university_id          uuid references public.universities(id);
alter table public.courses add column if not exists lecturer               text;
alter table public.courses add column if not exists primary_contributor_id uuid references public.profiles(id) on delete set null;

-- 3d. enrollments: which profile takes which course (many-to-many).
create table if not exists public.enrollments (
  id            uuid primary key default gen_random_uuid(),
  university_id uuid not null references public.universities(id),
  profile_id    uuid not null references public.profiles(id) on delete cascade,
  course_id     uuid not null references public.courses(id)  on delete cascade,
  created_at    timestamptz not null default now()
);
alter table public.enrollments add column if not exists university_id uuid references public.universities(id);
-- One enrollment per (profile, course). NOTE: fails if duplicates already exist;
-- if so, delete the duplicates first and re-run.
create unique index if not exists enrollments_profile_course_key
  on public.enrollments (profile_id, course_id);
create index if not exists enrollments_course_idx on public.enrollments (course_id);

-- 3e. recordings: one row per uploaded lecture recording.
-- Several contributors may record the same lecture: nothing here assumes
-- one recording per lecture (how to resolve duplicates is still undecided).
create table if not exists public.recordings (
  id                 uuid primary key default gen_random_uuid(),
  university_id      uuid not null references public.universities(id),
  course_id          uuid not null references public.courses(id),
  contributor_id     uuid not null references public.profiles(id),
  lecturer_name      text not null,
  textbook_reference text,
  topic              text,
  audio_path         text,             -- path inside the "recordings" storage bucket
  duration_seconds   int,
  -- Set by the AI pipeline: processing -> ready (notes drafted) or failed.
  status             text not null default 'processing'
                     check (status in ('processing','ready','failed')),
  created_at         timestamptz not null default now()
);
alter table public.recordings add column if not exists university_id      uuid references public.universities(id);
alter table public.recordings add column if not exists contributor_id     uuid references public.profiles(id);
alter table public.recordings add column if not exists lecturer_name      text;
alter table public.recordings add column if not exists textbook_reference text;
alter table public.recordings add column if not exists topic              text;
alter table public.recordings add column if not exists audio_path         text;
alter table public.recordings add column if not exists duration_seconds   int;
alter table public.recordings add column if not exists status             text not null default 'processing';
-- DATA CHANGE: fill an empty recordings.university_id from its course.
update public.recordings r
   set university_id = c.university_id
  from public.courses c
 where c.id = r.course_id and r.university_id is null;

create index if not exists recordings_course_idx      on public.recordings (course_id);
create index if not exists recordings_contributor_idx on public.recordings (contributor_id);

-- 3f. notes: AI-generated notes for one recording.
-- No contributor_id here on purpose: join notes -> recordings to find it.
-- recording_id has no "on delete cascade", so a recording that has notes
-- can't be deleted. The archive is kept forever.
create table if not exists public.notes (
  id                 uuid primary key default gen_random_uuid(),
  university_id      uuid not null references public.universities(id),
  recording_id       uuid not null references public.recordings(id),
  -- Copy of the recording's course, filled automatically by a trigger
  -- (step 5c) so it can never disagree with the recording.
  course_id          uuid not null references public.courses(id),
  title              text,
  summary_brief      jsonb not null default '[]',   -- [{ "heading": "", "body": "" }]
  summary_standard   jsonb not null default '[]',
  summary_detailed   jsonb not null default '[]',
  action_items       jsonb not null default '[]',   -- [{ "type": "assignment|deadline|exam_hint|other", "text": "" }]
  practice_questions jsonb not null default '[]',   -- [{ "question": "", "options": ["","","",""], "correct_index": 0, "explanation": "" }]
  published_at       timestamptz,                    -- null = draft, set = published
  created_at         timestamptz not null default now(),
  updated_at         timestamptz not null default now()
);
alter table public.notes add column if not exists university_id      uuid references public.universities(id);
alter table public.notes add column if not exists course_id          uuid references public.courses(id);
alter table public.notes add column if not exists title              text;

-- DATA CHANGE (type conversion): your summary_brief/standard/detailed are
-- plain text; the app expects a jsonb list of sections [{heading, body}].
-- Existing text is KEPT: it becomes one section with an empty heading.
-- Empty values become an empty list. Skipped if the column is already jsonb.
do $$
declare
  col text;
begin
  foreach col in array array['summary_brief', 'summary_standard', 'summary_detailed'] loop
    if exists (select 1 from information_schema.columns
                where table_schema = 'public' and table_name = 'notes'
                  and column_name = col and data_type = 'text') then
      execute format('alter table public.notes alter column %I drop default', col);
      execute format(
        $f$alter table public.notes alter column %1$I type jsonb using
             case when %1$I is null or btrim(%1$I) = '' then '[]'::jsonb
                  else jsonb_build_array(jsonb_build_object('heading', '', 'body', %1$I)) end$f$,
        col);
      raise notice 'Converted notes.% from text to jsonb sections', col;
    end if;
  end loop;
end $$;

-- Make sure the list columns are never null (null -> empty list).
do $$
declare
  col text;
begin
  foreach col in array array['summary_brief', 'summary_standard', 'summary_detailed', 'action_items'] loop
    if exists (select 1 from information_schema.columns
                where table_schema = 'public' and table_name = 'notes' and column_name = col) then
      execute format('update public.notes set %1$I = ''[]''::jsonb where %1$I is null', col);
      execute format('alter table public.notes alter column %I set default ''[]''::jsonb', col);
      execute format('alter table public.notes alter column %I set not null', col);
    end if;
  end loop;
end $$;
alter table public.notes add column if not exists summary_brief      jsonb not null default '[]';
alter table public.notes add column if not exists summary_standard   jsonb not null default '[]';
alter table public.notes add column if not exists summary_detailed   jsonb not null default '[]';
alter table public.notes add column if not exists action_items       jsonb not null default '[]';
alter table public.notes add column if not exists practice_questions jsonb not null default '[]';
alter table public.notes add column if not exists published_at       timestamptz;
alter table public.notes add column if not exists updated_at         timestamptz not null default now();
-- Your notes table has a true/false "published" column. The app uses
-- published_at instead (it says WHEN, and null means draft). Copy it over:
-- notes already published get published_at = their created_at.
-- The old column is NOT dropped (see the cleanup section at the end).
do $$
begin
  if exists (select 1 from information_schema.columns
              where table_schema = 'public' and table_name = 'notes' and column_name = 'published') then
    execute $q$update public.notes
                  set published_at = coalesce(created_at, now())
                where published is true and published_at is null$q$;
    raise notice 'notes.published copied into notes.published_at';
  end if;
end $$;

-- DATA CHANGE: fill empty notes.university_id / course_id from the recording.
update public.notes n
   set university_id = coalesce(n.university_id, r.university_id),
       course_id     = coalesce(n.course_id, r.course_id)
  from public.recordings r
 where r.id = n.recording_id
   and (n.university_id is null or n.course_id is null);

create index if not exists notes_recording_idx on public.notes (recording_id);
create index if not exists notes_course_idx    on public.notes (course_id);

-- ---------------------------------------------------------------------
-- STEP 4. Helper functions used by the RLS policies.
-- "security definer" lets them read profiles/enrollments even though those
-- tables have RLS, which avoids policies that loop into each other.
-- They only ever look at the CURRENT user's own rows (auth.uid()).
-- ---------------------------------------------------------------------
create or replace function public.current_user_university_id()
returns uuid language sql stable security definer set search_path = public as $$
  select university_id from public.profiles where id = auth.uid()
$$;

create or replace function public.current_user_is_contributor()
returns boolean language sql stable security definer set search_path = public as $$
  select coalesce((select is_contributor from public.profiles where id = auth.uid()), false)
$$;

create or replace function public.current_user_enrolled_in(p_course_id uuid)
returns boolean language sql stable security definer set search_path = public as $$
  select exists (select 1 from public.enrollments
                  where profile_id = auth.uid() and course_id = p_course_id)
$$;

-- ---------------------------------------------------------------------
-- STEP 5. Triggers that guard fields users must never change themselves.
-- auth.role() is 'authenticated' or 'anon' for requests from the app, and
-- empty when YOU run SQL in the dashboard, so admins can still edit.
-- ---------------------------------------------------------------------

-- 5a. Users can't make themselves contributors or switch university.
create or replace function public.lectify_protect_profile()
returns trigger language plpgsql as $$
begin
  if coalesce(auth.role(), '') in ('authenticated', 'anon') then
    if tg_op = 'INSERT' then
      new.is_contributor := false;               -- everyone starts as a student
    else
      if new.is_contributor is distinct from old.is_contributor then
        raise exception 'is_contributor can only be changed by an admin';
      end if;
      if new.university_id is distinct from old.university_id then
        raise exception 'university_id can only be changed by an admin';
      end if;
      -- Your profiles table still has the old text "role" column. Lock it too,
      -- so nobody can set role = 'contributor' on themselves. (to_jsonb is
      -- used so this still works after the column is dropped.)
      if to_jsonb(new) -> 'role' is distinct from to_jsonb(old) -> 'role' then
        raise exception 'role can only be changed by an admin';
      end if;
    end if;
  end if;
  return new;
end $$;

drop trigger if exists lectify_protect_profile on public.profiles;
create trigger lectify_protect_profile
  before insert or update on public.profiles
  for each row execute function public.lectify_protect_profile();

-- 5b. When a contributor edits notes, they can change the content only:
-- not which recording/university they belong to. The publish time is
-- always "now", and updated_at is kept current.
create or replace function public.lectify_guard_note_update()
returns trigger language plpgsql as $$
begin
  if coalesce(auth.role(), '') in ('authenticated', 'anon') then
    new.recording_id  := old.recording_id;
    new.course_id     := old.course_id;
    new.university_id := old.university_id;
    new.created_at    := old.created_at;
    if old.published_at is null and new.published_at is not null then
      new.published_at := now();
    end if;
  end if;
  new.updated_at := now();
  return new;
end $$;

drop trigger if exists lectify_guard_note_update on public.notes;
create trigger lectify_guard_note_update
  before update on public.notes
  for each row execute function public.lectify_guard_note_update();

-- 5c. When a notes row is created (by the AI pipeline), copy course_id and
-- university_id from its recording, so they can never disagree.
create or replace function public.lectify_fill_note_links()
returns trigger language plpgsql as $$
begin
  select r.course_id, r.university_id
    into new.course_id, new.university_id
    from public.recordings r
   where r.id = new.recording_id;
  return new;
end $$;

drop trigger if exists lectify_fill_note_links on public.notes;
create trigger lectify_fill_note_links
  before insert on public.notes
  for each row execute function public.lectify_fill_note_links();

-- 5d. Create a profile automatically when someone signs up, using the
-- details SignUp.jsx sends (full_name, university_id, year_group, program).
-- Only created if you DON'T already have a trigger on auth.users, so an
-- existing signup trigger isn't duplicated.
create or replace function public.lectify_handle_new_user()
returns trigger language plpgsql security definer set search_path = public as $$
begin
  insert into public.profiles (id, full_name, university_id, program, year_group)
  values (
    new.id,
    new.raw_user_meta_data ->> 'full_name',
    nullif(new.raw_user_meta_data ->> 'university_id', '')::uuid,
    new.raw_user_meta_data ->> 'program',
    nullif(new.raw_user_meta_data ->> 'year_group', '')::int
  )
  on conflict (id) do nothing;
  return new;
end $$;

do $$
declare
  existing text;
begin
  select string_agg(tgname, ', ') into existing
    from pg_trigger
   where tgrelid = 'auth.users'::regclass and not tgisinternal;
  if existing is null then
    create trigger lectify_on_auth_user_created
      after insert on auth.users
      for each row execute function public.lectify_handle_new_user();
    raise notice 'Created signup trigger lectify_on_auth_user_created';
  elsif existing not like '%lectify_on_auth_user_created%' then
    raise notice 'auth.users already has trigger(s): %. Not adding another; make sure yours fills public.profiles.', existing;
  end if;
end $$;

-- ---------------------------------------------------------------------
-- STEP 6. Row Level Security: the REAL security layer.
-- The frontend only hides buttons; these rules are what the database
-- actually enforces. With RLS on, anything not allowed below is denied.
-- ---------------------------------------------------------------------
alter table public.universities enable row level security;
alter table public.profiles     enable row level security;
alter table public.courses      enable row level security;
alter table public.enrollments  enable row level security;
alter table public.recordings   enable row level security;
alter table public.notes        enable row level security;

-- universities: readable by anyone (the signup page lists them before login).
drop policy if exists "lectify: read universities" on public.universities;
create policy "lectify: read universities" on public.universities
  for select to anon, authenticated using (true);

-- profiles: you can read and edit only your own row (trigger 5a blocks
-- is_contributor / university_id changes).
drop policy if exists "lectify: read own profile" on public.profiles;
create policy "lectify: read own profile" on public.profiles
  for select to authenticated using (id = auth.uid());

drop policy if exists "lectify: update own profile" on public.profiles;
create policy "lectify: update own profile" on public.profiles
  for update to authenticated using (id = auth.uid()) with check (id = auth.uid());

-- courses: you see the courses of your own university.
drop policy if exists "lectify: read courses in my university" on public.courses;
create policy "lectify: read courses in my university" on public.courses
  for select to authenticated using (university_id = public.current_user_university_id());

-- enrollments: you manage only your own, only for your university's courses.
drop policy if exists "lectify: read own enrollments" on public.enrollments;
create policy "lectify: read own enrollments" on public.enrollments
  for select to authenticated using (profile_id = auth.uid());

drop policy if exists "lectify: enroll myself" on public.enrollments;
create policy "lectify: enroll myself" on public.enrollments
  for insert to authenticated
  with check (
    profile_id = auth.uid()
    and university_id = public.current_user_university_id()
    and exists (select 1 from public.courses c
                 where c.id = course_id
                   and c.university_id = public.current_user_university_id())
  );

drop policy if exists "lectify: unenroll myself" on public.enrollments;
create policy "lectify: unenroll myself" on public.enrollments
  for delete to authenticated using (profile_id = auth.uid());

-- recordings: contributors see their own; enrolled students see the
-- recordings of their courses (needed to find which course a note is for).
drop policy if exists "lectify: read recordings" on public.recordings;
create policy "lectify: read recordings" on public.recordings
  for select to authenticated
  using (contributor_id = auth.uid() or public.current_user_enrolled_in(course_id));

-- Only approved contributors, only as themselves, only for courses they're
-- enrolled in, only in their own university.
drop policy if exists "lectify: contributors insert recordings" on public.recordings;
create policy "lectify: contributors insert recordings" on public.recordings
  for insert to authenticated
  with check (
    contributor_id = auth.uid()
    and public.current_user_is_contributor()
    and public.current_user_enrolled_in(course_id)
    and university_id = public.current_user_university_id()
    -- the app may only create recordings that are still being recorded or
    -- waiting for processing; "ready"/"failed" are set by the pipeline
    and status in ('recording', 'processing')
  );
-- No update/delete policies for recordings: status is changed by the AI
-- pipeline (service role key, which bypasses RLS).

-- notes: students read PUBLISHED notes for courses they're enrolled in;
-- a contributor also reads the drafts of their own recordings.
drop policy if exists "lectify: read notes" on public.notes;
create policy "lectify: read notes" on public.notes
  for select to authenticated
  using (
    (published_at is not null
      and exists (select 1 from public.recordings r
                   where r.id = notes.recording_id
                     and public.current_user_enrolled_in(r.course_id)))
    or exists (select 1 from public.recordings r
                where r.id = notes.recording_id and r.contributor_id = auth.uid())
  );

-- Contributors edit (and publish) notes of their own recordings, but only
-- while still unpublished. Once published_at is set, no one can edit via
-- the app. There is NO delete policy: notes can never be deleted from the app.
drop policy if exists "lectify: contributors edit own draft notes" on public.notes;
create policy "lectify: contributors edit own draft notes" on public.notes
  for update to authenticated
  using (
    published_at is null
    and public.current_user_is_contributor()
    and exists (select 1 from public.recordings r
                 where r.id = notes.recording_id and r.contributor_id = auth.uid())
  )
  with check (
    exists (select 1 from public.recordings r
             where r.id = notes.recording_id and r.contributor_id = auth.uid())
  );
-- No insert policy for notes: the AI pipeline creates them (service role).

-- Table privileges. Policies decide WHICH rows a user may touch, but the
-- role also needs permission on the table itself. Tables created by hand
-- in the SQL editor don't always get these, which makes every query fail
-- with "permission denied" (the signup page then shows no universities
-- and login says it can't find your profile).
grant select                 on public.universities to anon, authenticated;
grant select, update         on public.profiles     to authenticated;
grant select                 on public.courses      to authenticated;
grant select, insert, delete on public.enrollments  to authenticated;
grant select, insert         on public.recordings   to authenticated;
grant select, update         on public.notes        to authenticated;

-- ---------------------------------------------------------------------
-- STEP 7. Storage bucket for audio. Private: files sit under
-- "<user id>/<file>", and each contributor can only upload/read their own.
-- ---------------------------------------------------------------------
insert into storage.buckets (id, name, public)
values ('recordings', 'recordings', false)
on conflict (id) do nothing;

drop policy if exists "lectify: contributors upload own audio" on storage.objects;
create policy "lectify: contributors upload own audio" on storage.objects
  for insert to authenticated
  with check (
    bucket_id = 'recordings'
    and (storage.foldername(name))[1] = auth.uid()::text
    and public.current_user_is_contributor()
  );

drop policy if exists "lectify: contributors read own audio" on storage.objects;
create policy "lectify: contributors read own audio" on storage.objects
  for select to authenticated
  using (bucket_id = 'recordings' and (storage.foldername(name))[1] = auth.uid()::text);

drop policy if exists "lectify: contributors remove own audio" on storage.objects;
create policy "lectify: contributors remove own audio" on storage.objects
  for delete to authenticated
  using (bucket_id = 'recordings' and (storage.foldername(name))[1] = auth.uid()::text);

-- ---------------------------------------------------------------------
-- STEP 8. List every OTHER policy still on these tables. Policies are
-- combined with OR, so an old broad policy (e.g. "enable read access for
-- all users") would override the rules above. Check the NOTICE output.
-- ---------------------------------------------------------------------
do $$
declare
  p record;
begin
  for p in
    select tablename, policyname, cmd
      from pg_policies
     where schemaname = 'public'
       and tablename in ('universities','profiles','courses','enrollments','recordings','notes')
       and policyname not like 'lectify:%'
  loop
    raise notice 'REVIEW existing policy "%" (%) on %: it still applies alongside the new rules',
      p.policyname, p.cmd, p.tablename;
  end loop;
end $$;

commit;

-- =====================================================================
-- OPTIONAL CLEANUP: deliberately commented out. These DELETE data.
-- Run them by hand only after checking the app works with the new model.
-- =====================================================================
-- Removes the old free-text role column (its rep values were already
-- copied into is_contributor above). Irreversible.
-- alter table public.profiles drop column if exists role;
--
-- The old true/false notes.published (already copied into published_at).
-- Check nothing else (e.g. your pipeline) still writes to it first.
-- alter table public.notes drop column if exists published;
--
-- If notes still carries an old contributor/rep column, it duplicates
-- recordings.contributor_id. Irreversible.
-- alter table public.notes drop column if exists contributor_id;
-- alter table public.notes drop column if exists rep_id;
--
-- If you had an enum type for roles (check its real name first):
-- drop type if exists public.user_role;
