-- =====================================================================
-- Lectify: place mini quizzes inside a topic ("quiz after every two parts")
--
-- HOW TO RUN: after 20261219000000. Review it, paste the whole file into
-- the Supabase SQL editor, run it once. It is one transaction: if any
-- statement fails, NOTHING is changed. Safe to re-run.
--
-- WHAT CHANGES EXISTING DATA: nothing. It adds one empty column and one
-- rule. Every existing quiz gets after_part = null, which the rule allows,
-- and the app shows those quizzes at the end of the topic, as it does now.
--
-- WHAT A "PART" IS: a topic's notes are split at each "## " heading. Part 1
-- is the first heading, part 2 the second, and so on (src/lib/sections.ts).
-- =====================================================================

begin;

-- Mini quizzes only: show this quiz straight after part N of its topic.
-- null means "at the end of the topic", which is where every other kind goes.
-- "if not exists" makes a second run do nothing.
alter table public.quizzes
  add column if not exists after_part int check (after_part > 0);

-- Only mini quizzes may have a position inside a topic. Checkpoint quizzes
-- always come at the end, and cumulative and final quizzes are placed by
-- after_section instead. Dropped first so the file can be run again.
alter table public.quizzes drop constraint if exists quizzes_after_part_only_mini;
alter table public.quizzes
  add constraint quizzes_after_part_only_mini check (after_part is null or kind = 'mini');

commit;
