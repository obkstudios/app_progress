-- =====================================================================
-- Lectify: extra materials for a recording (textbook chapters, handouts,
-- past questions) that the AI pipeline reads when it writes the notes.
--
-- HOW TO RUN: after 20261222000000. Review it, paste the whole file into
-- the Supabase SQL editor, run it once. It is one transaction: if any
-- statement fails, NOTHING is changed. Safe to re-run.
--
-- AFTERWARDS: create the "materials" bucket by hand (instructions in step 3).
--
-- WHAT CHANGES EXISTING DATA: nothing. It adds one new, empty table and
-- storage rules for a new bucket. No existing row is touched.
--
-- NOT THE SAME AS "Your materials" on the course page: those files stay in
-- the student's own browser and are never uploaded. These are uploaded by a
-- contributor together with a recording, for the pipeline.
-- =====================================================================

begin;

-- ---------------------------------------------------------------------
-- STEP 1. The table: one row per extra file of a recording.
-- ---------------------------------------------------------------------

-- file_path is the path inside the "materials" bucket, always starting
-- with the contributor's user id (step 3 enforces that for the file itself).
-- A recording may have any number of materials, including none.
create table if not exists public.recording_materials (
  id            uuid primary key default gen_random_uuid(),
  university_id uuid not null references public.universities(id),
  recording_id  uuid not null references public.recordings(id) on delete cascade,
  file_path     text not null,
  file_name     text not null,               -- the name to show and to cite in the notes
  mime_type     text not null check (mime_type in ('application/pdf', 'text/plain', 'text/markdown')),
  size_bytes    bigint check (size_bytes > 0),
  created_at    timestamptz not null default now(),
  unique (recording_id, file_path)
);

-- Lists the materials of one recording quickly (the pipeline asks for exactly that).
create index if not exists recording_materials_recording_idx on public.recording_materials (recording_id);

-- university_id is copied from the recording's course by the database,
-- so the app can't put a material in the wrong university.
create or replace function public.lectify_fill_material_links()
returns trigger language plpgsql as $$
begin
  select c.university_id into new.university_id
    from public.recordings r join public.courses c on c.id = r.course_id
   where r.id = new.recording_id;
  return new;
end $$;

-- Runs the function above before every new or changed row.
drop trigger if exists lectify_fill_material_links on public.recording_materials;
create trigger lectify_fill_material_links
  before insert or update on public.recording_materials
  for each row execute function public.lectify_fill_material_links();

-- ---------------------------------------------------------------------
-- STEP 2. Row level security: only the contributor who owns the recording
-- sees or changes its materials. Students never see this table; the notes
-- only name the file when they use it. The pipeline uses the service role
-- key on the server, which RLS doesn't apply to.
-- ---------------------------------------------------------------------

-- Turn RLS on: from now on nobody can read or write a row unless a policy allows it.
alter table public.recording_materials enable row level security;

-- Contributors read the materials of their own recordings.
drop policy if exists "lectify: contributors read own materials" on public.recording_materials;
create policy "lectify: contributors read own materials" on public.recording_materials
  for select to authenticated
  using (public.current_user_owns_recording(recording_id));

-- Contributors add materials to their own recordings, only until the notes
-- are published, and only files in their own storage folder.
drop policy if exists "lectify: contributors add own materials" on public.recording_materials;
create policy "lectify: contributors add own materials" on public.recording_materials
  for insert to authenticated
  with check (
    public.current_user_is_contributor()
    and public.current_user_owns_recording(recording_id)
    and split_part(file_path, '/', 1) = auth.uid()::text
    and exists (select 1 from public.recordings r where r.id = recording_id and r.status <> 'published')
  );

-- Contributors remove materials of their own recordings until they're published.
drop policy if exists "lectify: contributors remove own materials" on public.recording_materials;
create policy "lectify: contributors remove own materials" on public.recording_materials
  for delete to authenticated
  using (
    public.current_user_owns_recording(recording_id)
    and exists (select 1 from public.recordings r where r.id = recording_id and r.status <> 'published')
  );

-- Lets logged-in users use the table at all; the policies above decide which rows.
grant select, insert, delete on public.recording_materials to authenticated;

-- ---------------------------------------------------------------------
-- STEP 3. Storage rules for the files.
--
-- YOU CREATE THE BUCKET: Supabase dashboard > Storage > New bucket
--   Name:               materials
--   Public bucket:      OFF
--   File size limit:    50 MB
--   Allowed MIME types: application/pdf, text/plain, text/markdown
-- These rules do nothing until the bucket exists, so the order doesn't matter.
-- ---------------------------------------------------------------------

-- Contributors upload into a folder named after their own user id.
drop policy if exists "lectify: contributors upload own materials" on storage.objects;
create policy "lectify: contributors upload own materials" on storage.objects
  for insert to authenticated
  with check (
    bucket_id = 'materials'
    and (storage.foldername(name))[1] = auth.uid()::text
    and public.current_user_is_contributor()
  );

-- They can read back their own files. Students can't open them.
drop policy if exists "lectify: contributors read own material files" on storage.objects;
create policy "lectify: contributors read own material files" on storage.objects
  for select to authenticated
  using (bucket_id = 'materials' and (storage.foldername(name))[1] = auth.uid()::text);

-- They can remove their own files (used to clean up after a failed upload).
drop policy if exists "lectify: contributors remove own material files" on storage.objects;
create policy "lectify: contributors remove own material files" on storage.objects
  for delete to authenticated
  using (bucket_id = 'materials' and (storage.foldername(name))[1] = auth.uid()::text);

commit;

-- What you should see: the new table with 0 rows.
select count(*) as materials from public.recording_materials;
