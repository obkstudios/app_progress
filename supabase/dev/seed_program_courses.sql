-- =====================================================================
-- Programme -> courses list. THIS is the file you keep editing as you
-- collect course lists for each programme.
--
-- HOW TO USE
--   1. Add one line per (programme, year, course) in the list below.
--      - program:    copy it EXACTLY from src/pages/programs.ts
--                    (same spelling, dots, brackets), or it won't match.
--      - year_group: 1-6, the year the course is taken in.
--      - semester:   1 or 2 (null if unsure).
--      - code, name, department: the course. If a course with that code
--        doesn't exist yet it's created; if it does, the existing one is used.
--   2. Run the whole file in the Supabase SQL editor.
--   3. Check the table it prints at the end.
--
-- Safe to re-run: existing courses and mappings are skipped, so you can
-- keep the whole list here and run it again after every addition.
-- A course shared by several programmes = several lines with the same code.
--
-- The rows below are EXAMPLES to show the format. Replace them with the
-- real course lists.
-- =====================================================================

begin;

create temp table lectify_pc_data (
  program    text,
  year_group int,
  semester   int,
  code       text,
  name       text,
  department text
) on commit drop;

insert into lectify_pc_data (program, year_group, semester, code, name, department) values
  -- program                  year sem  code        name                         department
  -- BSc. Computer Science, Year 2, First semester
  ('BSc. Computer Science',   2,   1,   'CSM 251',  'Introductory Electronics',                  'Computer Science'),
  ('BSc. Computer Science',   2,   1,   'CSM 281',  'Object Oriented Programming with JAVA',     'Computer Science'),
  ('BSc. Computer Science',   2,   1,   'CSM 255',  'Open Source Operating Systems',             'Computer Science'),
  ('BSc. Computer Science',   2,   1,   'CSM 273',  'Linear and Numerical Algebra',              'Computer Science'),
  ('BSc. Computer Science',   2,   1,   'CSM 291',  'Systems Analysis and Design I',             'Computer Science'),
  ('BSc. Computer Science',   2,   1,   'CSM 297',  'Database Concepts and Technologies I',      'Computer Science'),
  ('BSc. Computer Science',   2,   1,   'ENGL 263', 'Literature in English I',                   'English'),
  ('BSc. Computer Science',   2,   1,   'CSM 265',  'Ethical and Legal Implications of Computing', 'Computer Science')
  -- ← add more lines above this one; every line but the last ends with a comma
;

-- 1. Create courses that don't exist yet (matched by code, within KNUST).
insert into public.courses (university_id, code, name, department)
select distinct on (d.code) u.id, d.code, d.name, d.department
  from lectify_pc_data d
 cross join (select id from public.universities
              order by (name ilike 'KNUST%' or name ilike 'Kwame Nkrumah%') desc, name
              limit 1) u
 where not exists (select 1 from public.courses c
                    where c.university_id = u.id and c.code = d.code)
 order by d.code;

-- 2. Link each course to its programme and year.
--    (university_id is filled in automatically from the course.)
insert into public.program_courses (program, year_group, semester, course_id)
select d.program, d.year_group, d.semester, c.id
  from lectify_pc_data d
  join public.courses c on c.code = d.code
on conflict (program, course_id, year_group) do update
   set semester = excluded.semester;

commit;

-- What's in the table now: one line per programme and year.
select program, year_group, count(*) as courses,
       string_agg(c.code, ', ' order by pc.semester nulls last, c.code) as codes
  from public.program_courses pc
  join public.courses c on c.id = pc.course_id
 group by program, year_group
 order by program, year_group;

-- To remove a course from a programme/year:
-- delete from public.program_courses pc
--  using public.courses c
--  where c.id = pc.course_id
--    and pc.program = 'BSc. Computer Science' and pc.year_group = 1 and c.code = 'PHY 151';
