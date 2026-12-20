-- =====================================================================
-- Lectify Phase B: topics, quizzes, action items, new recording statuses
--
-- HOW TO RUN: after 20261218000000 and 20261218000100. Review it, paste the
-- whole file into the Supabase SQL editor, run it once. It is one
-- transaction: if any statement fails, NOTHING is changed. Safe to re-run.
--
-- AFTERWARDS: create the "slides" bucket by hand (instructions in step 8).
--
-- WHAT CHANGES EXISTING DATA (nothing is deleted):
--   * recordings.status: old values are translated to the new list (step 2)
--   * recordings.source: filled in for existing rows (step 1)
--   * every notes row is COPIED into topics/action_items/quizzes (step 7);
--     the notes table itself is not touched and becomes a read-only archive
--     once the app has switched over
--
-- HOW THE TABLES FIT TOGETHER
--   recordings            one uploaded lecture
--     topics              one major section of that lecture
--       action_items      assignments, deadlines, exam hints in that topic
--       quizzes           "mini" and "checkpoint" quizzes of that topic
--     quizzes             "cumulative" and "final" quizzes of the lecture
--       quiz_questions    one multiple-choice question
-- =====================================================================

begin;

-- ---------------------------------------------------------------------
-- STEP 0. Pre-flight check: stop if the first migration hasn't been run,
-- or if recordings.status isn't plain text (the steps below assume it is).
-- ---------------------------------------------------------------------
do $$
begin
  if to_regprocedure('public.current_user_enrolled_in(uuid)') is null then
    raise exception 'Run 20261218000000_contributor_model.sql first.';
  end if;
  if not exists (select 1 from information_schema.columns
                  where table_schema = 'public' and table_name = 'recordings'
                    and column_name = 'status' and data_type in ('text', 'character varying')) then
    raise exception 'recordings.status is not a text column. Stop and check its type first.';
  end if;
end $$;

-- ---------------------------------------------------------------------
-- STEP 1. recordings: new columns. (audio_path, lecturer_name,
-- textbook_reference and duration_seconds already exist.)
-- ---------------------------------------------------------------------

-- Where the optional slide PDF is, inside the "slides" storage bucket.
alter table public.recordings add column if not exists slides_path   text;
-- Why processing failed, in words the contributor can read.
alter table public.recordings add column if not exists error_message text;

-- How the audio got here: an uploaded file, or recorded in the browser.
alter table public.recordings add column if not exists source text;
-- DATA CHANGE: until now audio could only come from the in-browser recorder,
-- so existing rows that have audio are marked that way.
update public.recordings
   set source = case when audio_path is not null then 'browser_recording' else 'upload' end
 where source is null;
-- From now on, "upload" unless told otherwise, and never empty.
alter table public.recordings alter column source set default 'upload';
alter table public.recordings alter column source set not null;
-- Only these two values are allowed.
alter table public.recordings drop constraint if exists lectify_recordings_source_check;
alter table public.recordings add constraint lectify_recordings_source_check
  check (source in ('upload', 'browser_recording'));

-- Remove any older rule about which status values are allowed. (The new rule
-- is added in step 7, after the old values have been translated.)
do $$
declare
  c record;
begin
  for c in
    select conname from pg_constraint
     where conrelid = 'public.recordings'::regclass and contype = 'c'
       and pg_get_constraintdef(oid) ilike '%status%'
  loop
    execute format('alter table public.recordings drop constraint %I', c.conname);
  end loop;
end $$;

-- ---------------------------------------------------------------------
-- STEP 2. New tables.
-- ---------------------------------------------------------------------

-- topics: one major section of a lecture.
-- recording_id has no "on delete cascade": a recording that has topics can't
-- be deleted, so published notes are never lost by accident.
create table if not exists public.topics (
  id                     uuid primary key default gen_random_uuid(),
  university_id          uuid not null references public.universities(id),
  course_id              uuid not null references public.courses(id),
  recording_id           uuid not null references public.recordings(id),
  title                  text not null,
  section_order          int  not null check (section_order > 0),  -- 1 = first section of the lecture
  content_markdown       text not null default '',
  key_takeaways          jsonb not null default '[]' check (jsonb_typeof(key_takeaways) = 'array'), -- ["...", "..."]
  estimated_read_minutes int  check (estimated_read_minutes > 0),
  status                 text not null default 'draft' check (status in ('draft', 'published')),
  -- Things the AI wasn't sure about, for the contributor to check.
  verify                 jsonb not null default '[]' check (jsonb_typeof(verify) = 'array'),
  published_at           timestamptz,
  created_at             timestamptz not null default now(),
  updated_at             timestamptz not null default now(),
  -- Retrying one failed section replaces that section, never adds a second copy.
  -- This is per RECORDING, so two recordings of the same lecture are still allowed.
  unique (recording_id, section_order),
  -- Published topics always have a date; drafts never do.
  constraint topics_published_at_matches_status check ((status = 'published') = (published_at is not null))
);
-- Makes "published topics of this course" fast.
create index if not exists topics_course_idx on public.topics (course_id, status);

-- action_items: belong to one topic, and are deleted with it.
create table if not exists public.action_items (
  id            uuid primary key default gen_random_uuid(),
  university_id uuid not null references public.universities(id),
  topic_id      uuid not null references public.topics(id) on delete cascade,
  type          text not null default 'other' check (type in ('assignment', 'deadline', 'exam_hint', 'other')),
  text          text not null,
  item_order    int  not null default 1,
  created_at    timestamptz not null default now()
);
create index if not exists action_items_topic_idx on public.action_items (topic_id);

-- quizzes: mini and checkpoint quizzes belong to a topic. Cumulative and
-- final quizzes cover several topics, so they belong to the recording only.
create table if not exists public.quizzes (
  id            uuid primary key default gen_random_uuid(),
  university_id uuid not null references public.universities(id),
  recording_id  uuid not null references public.recordings(id),
  topic_id      uuid references public.topics(id) on delete cascade,
  kind          text not null check (kind in ('mini', 'checkpoint', 'cumulative', 'final')),
  -- Cumulative quizzes only: show it after this section (2 = covers up to section 2).
  after_section int check (after_section > 0),
  quiz_order    int not null default 1,   -- order among quizzes of the same kind
  created_at    timestamptz not null default now(),
  constraint quizzes_topic_matches_kind check ((kind in ('mini', 'checkpoint')) = (topic_id is not null))
);
create index if not exists quizzes_topic_idx     on public.quizzes (topic_id);
create index if not exists quizzes_recording_idx on public.quizzes (recording_id);

-- quiz_questions: separate columns (not jsonb) so the database itself
-- guarantees four options, four explanations, and a correct answer A-D.
create table if not exists public.quiz_questions (
  id             uuid primary key default gen_random_uuid(),
  university_id  uuid not null references public.universities(id),
  quiz_id        uuid not null references public.quizzes(id) on delete cascade,
  question_order int  not null default 1,
  question       text not null,
  option_a       text not null,
  option_b       text not null,
  option_c       text not null,
  option_d       text not null,
  correct_option text not null check (correct_option in ('A', 'B', 'C', 'D')),
  explanation_a  text not null default '',
  explanation_b  text not null default '',
  explanation_c  text not null default '',
  explanation_d  text not null default '',
  created_at     timestamptz not null default now()
);
create index if not exists quiz_questions_quiz_idx on public.quiz_questions (quiz_id);

-- ---------------------------------------------------------------------
-- STEP 3. Triggers that copy links from the parent row, so a topic can
-- never disagree with its recording about the course or university.
-- ---------------------------------------------------------------------
create or replace function public.lectify_fill_topic_links()
returns trigger language plpgsql as $$
begin
  select r.course_id, c.university_id
    into new.course_id, new.university_id
    from public.recordings r join public.courses c on c.id = r.course_id
   where r.id = new.recording_id;
  if new.status = 'published' then
    new.published_at := coalesce(new.published_at, now());
  else
    new.published_at := null;
  end if;
  return new;
end $$;

drop trigger if exists lectify_fill_topic_links on public.topics;
create trigger lectify_fill_topic_links
  before insert on public.topics
  for each row execute function public.lectify_fill_topic_links();

create or replace function public.lectify_fill_action_item_links()
returns trigger language plpgsql as $$
begin
  select t.university_id into new.university_id from public.topics t where t.id = new.topic_id;
  return new;
end $$;

drop trigger if exists lectify_fill_action_item_links on public.action_items;
create trigger lectify_fill_action_item_links
  before insert or update on public.action_items
  for each row execute function public.lectify_fill_action_item_links();

create or replace function public.lectify_fill_quiz_links()
returns trigger language plpgsql as $$
begin
  -- A topic's quiz belongs to the same recording as the topic.
  if new.topic_id is not null then
    select t.recording_id into new.recording_id from public.topics t where t.id = new.topic_id;
  end if;
  select c.university_id into new.university_id
    from public.recordings r join public.courses c on c.id = r.course_id
   where r.id = new.recording_id;
  return new;
end $$;

drop trigger if exists lectify_fill_quiz_links on public.quizzes;
create trigger lectify_fill_quiz_links
  before insert or update on public.quizzes
  for each row execute function public.lectify_fill_quiz_links();

create or replace function public.lectify_fill_question_links()
returns trigger language plpgsql as $$
begin
  select q.university_id into new.university_id from public.quizzes q where q.id = new.quiz_id;
  return new;
end $$;

drop trigger if exists lectify_fill_question_links on public.quiz_questions;
create trigger lectify_fill_question_links
  before insert or update on public.quiz_questions
  for each row execute function public.lectify_fill_question_links();

-- ---------------------------------------------------------------------
-- STEP 4. Triggers that protect topics.
-- ---------------------------------------------------------------------

-- 4a. On every edit: someone using the app can change the content, but not
-- which lecture a topic belongs to. The publish time is always set here, so
-- it can't be faked.
create or replace function public.lectify_guard_topic_update()
returns trigger language plpgsql as $$
begin
  if coalesce(auth.role(), '') in ('authenticated', 'anon') then
    new.id            := old.id;
    new.recording_id  := old.recording_id;
    new.course_id     := old.course_id;
    new.university_id := old.university_id;
    new.section_order := old.section_order;
    new.created_at    := old.created_at;
  end if;
  if new.status = 'draft' then
    new.published_at := null;
  elsif old.status = 'draft' then
    new.published_at := now();
  else
    new.published_at := old.published_at;
  end if;
  new.updated_at := now();
  return new;
end $$;

drop trigger if exists lectify_guard_topic_update on public.topics;
create trigger lectify_guard_topic_update
  before update on public.topics
  for each row execute function public.lectify_guard_topic_update();

-- 4b. Nobody can delete a published topic. RLS alone isn't enough: the
-- backend's service role key skips RLS, but it can't skip a trigger.
create or replace function public.lectify_block_published_topic_delete()
returns trigger language plpgsql as $$
begin
  if old.status = 'published' then
    raise exception 'Published topics can never be deleted.';
  end if;
  return old;
end $$;

drop trigger if exists lectify_block_published_topic_delete on public.topics;
create trigger lectify_block_published_topic_delete
  before delete on public.topics
  for each row execute function public.lectify_block_published_topic_delete();

-- 4c. When the last draft topic of a lecture is published, mark the whole
-- recording as published. "security definer" because contributors aren't
-- allowed to change recordings themselves.
create or replace function public.lectify_finish_recording()
returns trigger language plpgsql security definer set search_path = public as $$
begin
  if new.status = 'published' and old.status = 'draft' then
    update public.recordings r
       set status = 'published'
     where r.id = new.recording_id
       and r.status = 'ready_for_review'
       and not exists (select 1 from public.topics t
                        where t.recording_id = r.id and t.status = 'draft');
  end if;
  return null;
end $$;

drop trigger if exists lectify_finish_recording on public.topics;
create trigger lectify_finish_recording
  after update of status on public.topics
  for each row execute function public.lectify_finish_recording();

-- ---------------------------------------------------------------------
-- STEP 5. Helper functions for the policies. Like the ones in the first
-- migration, they only answer questions about the CURRENT user.
-- ---------------------------------------------------------------------

-- Is this my own recording?
create or replace function public.current_user_owns_recording(p_recording_id uuid)
returns boolean language sql stable security definer set search_path = public as $$
  select exists (select 1 from public.recordings
                  where id = p_recording_id and contributor_id = auth.uid())
$$;

-- May I edit this topic? Approved contributor, my recording, still a draft.
create or replace function public.current_user_can_edit_topic(p_topic_id uuid)
returns boolean language sql stable security definer set search_path = public as $$
  select public.current_user_is_contributor()
     and exists (select 1 from public.topics t
                  where t.id = p_topic_id and t.status = 'draft'
                    and public.current_user_owns_recording(t.recording_id))
$$;

-- May I edit this quiz? A topic's quiz follows its topic. A cumulative or
-- final quiz can be edited until the whole lecture is published.
create or replace function public.current_user_can_edit_quiz(p_quiz_id uuid)
returns boolean language sql stable security definer set search_path = public as $$
  select exists (
    select 1 from public.quizzes q join public.recordings r on r.id = q.recording_id
     where q.id = p_quiz_id
       and case when q.topic_id is not null then public.current_user_can_edit_topic(q.topic_id)
                else public.current_user_is_contributor()
                     and r.contributor_id = auth.uid() and r.status <> 'published' end)
$$;

-- ---------------------------------------------------------------------
-- STEP 6. Row Level Security for the new tables, and the new insert rule
-- for recordings. Anything not allowed here is denied.
-- ---------------------------------------------------------------------
alter table public.topics         enable row level security;
alter table public.action_items   enable row level security;
alter table public.quizzes        enable row level security;
alter table public.quiz_questions enable row level security;

-- topics: students read published topics of courses they're enrolled in;
-- a contributor also reads the drafts of their own recordings.
drop policy if exists "lectify: read topics" on public.topics;
create policy "lectify: read topics" on public.topics
  for select to authenticated
  using (
    (status = 'published' and public.current_user_enrolled_in(course_id))
    or public.current_user_owns_recording(recording_id)
  );

-- topics: contributors edit their own drafts. "using" is checked BEFORE the
-- change (must be a draft), "with check" AFTER it (may now be published).
-- No insert policy (the backend creates topics) and no delete policy.
drop policy if exists "lectify: contributors edit own draft topics" on public.topics;
create policy "lectify: contributors edit own draft topics" on public.topics
  for update to authenticated
  using (status = 'draft' and public.current_user_is_contributor()
         and public.current_user_owns_recording(recording_id))
  with check (public.current_user_owns_recording(recording_id));

-- action_items: you can read them if you can read their topic. (The inner
-- query obeys the topics policy above, so the rule lives in one place.)
drop policy if exists "lectify: read action items" on public.action_items;
create policy "lectify: read action items" on public.action_items
  for select to authenticated
  using (exists (select 1 from public.topics t where t.id = topic_id));

-- action_items: add, change and remove while the topic is your own draft.
drop policy if exists "lectify: add action items to own drafts" on public.action_items;
create policy "lectify: add action items to own drafts" on public.action_items
  for insert to authenticated with check (public.current_user_can_edit_topic(topic_id));
drop policy if exists "lectify: edit action items of own drafts" on public.action_items;
create policy "lectify: edit action items of own drafts" on public.action_items
  for update to authenticated
  using (public.current_user_can_edit_topic(topic_id))
  with check (public.current_user_can_edit_topic(topic_id));
drop policy if exists "lectify: remove action items of own drafts" on public.action_items;
create policy "lectify: remove action items of own drafts" on public.action_items
  for delete to authenticated using (public.current_user_can_edit_topic(topic_id));

-- quizzes: a topic's quiz is readable when the topic is. Cumulative and
-- final quizzes appear to students once the whole lecture is published.
-- The backend creates quizzes, so there are no write policies.
drop policy if exists "lectify: read quizzes" on public.quizzes;
create policy "lectify: read quizzes" on public.quizzes
  for select to authenticated
  using (
    case when topic_id is not null
         then exists (select 1 from public.topics t where t.id = topic_id)
         else public.current_user_owns_recording(recording_id)
              or exists (select 1 from public.recordings r
                          where r.id = recording_id and r.status = 'published'
                            and public.current_user_enrolled_in(r.course_id))
    end
  );

-- quiz_questions: readable when the quiz is; editable while it's a draft.
drop policy if exists "lectify: read quiz questions" on public.quiz_questions;
create policy "lectify: read quiz questions" on public.quiz_questions
  for select to authenticated
  using (exists (select 1 from public.quizzes q where q.id = quiz_id));
drop policy if exists "lectify: add questions to own drafts" on public.quiz_questions;
create policy "lectify: add questions to own drafts" on public.quiz_questions
  for insert to authenticated with check (public.current_user_can_edit_quiz(quiz_id));
drop policy if exists "lectify: edit questions of own drafts" on public.quiz_questions;
create policy "lectify: edit questions of own drafts" on public.quiz_questions
  for update to authenticated
  using (public.current_user_can_edit_quiz(quiz_id))
  with check (public.current_user_can_edit_quiz(quiz_id));
drop policy if exists "lectify: remove questions of own drafts" on public.quiz_questions;
create policy "lectify: remove questions of own drafts" on public.quiz_questions
  for delete to authenticated using (public.current_user_can_edit_quiz(quiz_id));

-- recordings: same rule as before (approved contributor, as yourself, in a
-- course you're enrolled in), with two changes:
--   * new rows must start as "uploaded"; only the backend moves them on
--   * the files must be in your own folder, so nobody can make the backend
--     process someone else's audio or slides
drop policy if exists "lectify: contributors insert recordings" on public.recordings;
create policy "lectify: contributors insert recordings" on public.recordings
  for insert to authenticated
  with check (
    contributor_id = auth.uid()
    and public.current_user_is_contributor()
    and public.current_user_enrolled_in(course_id)
    and university_id = public.current_user_university_id()
    and status = 'uploaded'
    and error_message is null
    and audio_path like auth.uid()::text || '/%'
    and (slides_path is null or slides_path like auth.uid()::text || '/%')
  );

-- Table permissions for logged-in users. The policies above still decide
-- which ROWS they can touch.
grant select, update                 on public.topics         to authenticated;
grant select, insert, update, delete on public.action_items   to authenticated;
grant select                         on public.quizzes        to authenticated;
grant select, insert, update, delete on public.quiz_questions to authenticated;

-- Table permissions for the Phase E backend (the service role).
grant select, insert, update, delete
  on public.topics, public.action_items, public.quizzes, public.quiz_questions to service_role;
grant select, update on public.recordings to service_role;
grant select on public.courses, public.profiles, public.enrollments to service_role;

-- ---------------------------------------------------------------------
-- STEP 7. DATA CHANGE: copy existing notes into the new tables, then
-- translate the old recording statuses.
-- ---------------------------------------------------------------------

-- 7a. Each notes row becomes one topic with the SAME id, so re-running skips
-- notes that were already copied. Several notes on one recording become
-- section 1, 2, 3... by date.
do $$
declare
  n      record;
  v_text text;
  v_quiz uuid;
begin
  for n in
    select * from (
      select nt.*, r.topic as recording_topic,
             row_number() over (partition by nt.recording_id order by nt.created_at, nt.id) as rn
        from public.notes nt join public.recordings r on r.id = nt.recording_id
    ) x
    where not exists (select 1 from public.topics t where t.id = x.id)
      and not exists (select 1 from public.topics t
                       where t.recording_id = x.recording_id and t.section_order = x.rn)
  loop
    -- Use the detailed version; if it's empty, the standard one, then the brief one.
    -- [{heading, body}] becomes "## heading" followed by the body.
    select string_agg(
             case when coalesce(s ->> 'heading', '') <> '' then '## ' || (s ->> 'heading') || E'\n\n' else '' end
             || coalesce(s ->> 'body', ''), E'\n\n' order by ord)
      into v_text
      from jsonb_array_elements(
             case when jsonb_array_length(n.summary_detailed) > 0 then n.summary_detailed
                  when jsonb_array_length(n.summary_standard) > 0 then n.summary_standard
                  else n.summary_brief end) with ordinality as e(s, ord);

    insert into public.topics (id, recording_id, title, section_order, content_markdown,
                               estimated_read_minutes, status, published_at, created_at)
    values (n.id, n.recording_id,
            coalesce(nullif(n.title, ''), nullif(n.recording_topic, ''), 'Lecture notes'),
            n.rn, coalesce(v_text, ''),
            -- about 200 words a minute, at least 1
            greatest(1, ceil(coalesce(array_length(regexp_split_to_array(btrim(v_text), '\s+'), 1), 0) / 200.0)::int),
            case when n.published_at is null then 'draft' else 'published' end,
            n.published_at, coalesce(n.created_at, now()));

    insert into public.action_items (topic_id, type, text, item_order)
    select n.id,
           case when a ->> 'type' in ('assignment', 'deadline', 'exam_hint') then a ->> 'type' else 'other' end,
           coalesce(a ->> 'text', a #>> '{}'), ord
      from jsonb_array_elements(n.action_items) with ordinality as e(a, ord);

    -- Old practice questions become one checkpoint quiz. They had a single
    -- explanation, so it goes with the correct option. Questions without
    -- exactly 4 options are skipped (they stay in the notes archive).
    if exists (select 1 from jsonb_array_elements(n.practice_questions) q
                where jsonb_typeof(q -> 'options') = 'array' and jsonb_array_length(q -> 'options') = 4
                  and q ->> 'correct_index' in ('0', '1', '2', '3')) then
      insert into public.quizzes (topic_id, kind) values (n.id, 'checkpoint') returning id into v_quiz;
      insert into public.quiz_questions (quiz_id, question_order, question, option_a, option_b, option_c, option_d,
                                         correct_option, explanation_a, explanation_b, explanation_c, explanation_d)
      select v_quiz, ord, coalesce(q ->> 'question', ''),
             coalesce(q #>> '{options,0}', ''), coalesce(q #>> '{options,1}', ''),
             coalesce(q #>> '{options,2}', ''), coalesce(q #>> '{options,3}', ''),
             substr('ABCD', (q ->> 'correct_index')::int + 1, 1),
             case when q ->> 'correct_index' = '0' then coalesce(q ->> 'explanation', '') else '' end,
             case when q ->> 'correct_index' = '1' then coalesce(q ->> 'explanation', '') else '' end,
             case when q ->> 'correct_index' = '2' then coalesce(q ->> 'explanation', '') else '' end,
             case when q ->> 'correct_index' = '3' then coalesce(q ->> 'explanation', '') else '' end
        from jsonb_array_elements(n.practice_questions) with ordinality as e(q, ord)
       where jsonb_typeof(q -> 'options') = 'array' and jsonb_array_length(q -> 'options') = 4
         and q ->> 'correct_index' in ('0', '1', '2', '3');
    end if;
  end loop;
end $$;

-- 7b. Translate old statuses (recording, processing, ready, or empty):
--   has topics, all published  -> published
--   has topics, some drafts    -> ready_for_review
--   has no topics yet          -> uploaded (waiting for the AI pipeline)
-- "failed" means the same in both lists, so it stays.
update public.recordings r
   set status = case
         when not exists (select 1 from public.topics t where t.recording_id = r.id) then 'uploaded'
         when exists (select 1 from public.topics t where t.recording_id = r.id and t.status = 'draft') then 'ready_for_review'
         else 'published' end
 where r.status is null
    or r.status not in ('uploaded', 'transcribing', 'generating', 'ready_for_review', 'published', 'failed');

-- 7c. From now on only the new values are allowed.
alter table public.recordings alter column status set default 'uploaded';
alter table public.recordings alter column status set not null;
alter table public.recordings add constraint lectify_recordings_status_check
  check (status in ('uploaded', 'transcribing', 'generating', 'ready_for_review', 'published', 'failed'));

-- ---------------------------------------------------------------------
-- STEP 8. Storage rules for slide PDFs. Audio keeps using the existing
-- private "recordings" bucket and its rules.
--
-- YOU CREATE THE BUCKET: Supabase dashboard > Storage > New bucket
--   Name:               slides
--   Public bucket:      OFF
--   File size limit:    50 MB
--   Allowed MIME types: application/pdf
-- These rules do nothing until the bucket exists, so the order doesn't matter.
-- ---------------------------------------------------------------------

-- Contributors upload into a folder named after their own user id.
drop policy if exists "lectify: contributors upload own slides" on storage.objects;
create policy "lectify: contributors upload own slides" on storage.objects
  for insert to authenticated
  with check (
    bucket_id = 'slides'
    and (storage.foldername(name))[1] = auth.uid()::text
    and public.current_user_is_contributor()
  );

-- They can read back their own slides. Students can't open slide files.
drop policy if exists "lectify: contributors read own slides" on storage.objects;
create policy "lectify: contributors read own slides" on storage.objects
  for select to authenticated
  using (bucket_id = 'slides' and (storage.foldername(name))[1] = auth.uid()::text);

-- They can remove their own slides (used to clean up after a failed upload).
drop policy if exists "lectify: contributors remove own slides" on storage.objects;
create policy "lectify: contributors remove own slides" on storage.objects
  for delete to authenticated
  using (bucket_id = 'slides' and (storage.foldername(name))[1] = auth.uid()::text);

commit;

-- What you should see: one row per recording with its new status.
select r.status, r.source, c.code as course,
       (select count(*) from public.notes  n where n.recording_id = r.id) as notes,
       (select count(*) from public.topics t where t.recording_id = r.id) as topics
  from public.recordings r join public.courses c on c.id = r.course_id
 order by r.created_at;
