-- =====================================================================
-- Lectify: quick checks inside the reading scroll
--
-- HOW TO RUN: after 20261222000000_quiz_after_part.sql (this one adds a
-- rule next to that file's rule). Review it, paste the whole file into the
-- Supabase SQL editor, run it once. It is one transaction: if any statement
-- fails, NOTHING is changed. Safe to re-run.
--
-- WHAT CHANGES EXISTING DATA: nothing. It adds one empty column and two
-- rules. Every existing quiz gets after_heading = null, which both rules
-- allow, so every quiz keeps showing exactly where it shows now.
--
-- WHAT IT IS FOR: a mini quiz with after_heading set is drawn inside the
-- notes, on the same page, straight after the "### " subsection with that
-- heading (or at the end of the "## " part with that heading). It is not a
-- separate step and is not listed in the contents panel.
-- The app matches headings loosely: case, punctuation and **bold** marks
-- are ignored (headingId in src/lib/sections.ts).
-- =====================================================================

begin;

-- The text of the heading the quiz comes after, e.g.
-- 'Moral claims: judging actions and character'. null means "not inside the
-- notes" (then after_part, or the end of the topic, decides where it goes).
-- "if not exists" makes a second run do nothing.
alter table public.quizzes
  add column if not exists after_heading text check (after_heading is null or length(trim(after_heading)) > 0);

-- Only mini quizzes (quick checks) go inside the notes. Dropped first so the
-- file can be run again.
alter table public.quizzes drop constraint if exists quizzes_after_heading_only_mini;
alter table public.quizzes
  add constraint quizzes_after_heading_only_mini check (after_heading is null or kind = 'mini');

-- A quiz is placed one way or the other, never both: inside the notes
-- (after_heading) or as its own step after a part (after_part).
alter table public.quizzes drop constraint if exists quizzes_one_placement;
alter table public.quizzes
  add constraint quizzes_one_placement check (after_heading is null or after_part is null);

commit;
