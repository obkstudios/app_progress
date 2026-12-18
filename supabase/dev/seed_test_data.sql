-- =====================================================================
-- DEV ONLY: sample data so you can click through the whole app before the
-- AI pipeline exists. Do NOT run this on production data.
--
-- What it creates:
--   1. A few KNUST courses (skipped if the code already exists).
--   2. For the contributor email below: enrolls them in those courses and
--      adds one recording whose AI notes are a DRAFT, ready to review and
--      publish in the app (Contributor > My recordings > Review).
--
-- Run AFTER the migration and AFTER that user has signed up.
-- Replace the email first. Safe to run more than once (adds another
-- recording each time, which also lets you test duplicate recordings).
-- =====================================================================

do $$
declare
  v_uni    uuid;
  v_user   uuid;
  v_course uuid;
  v_rec    uuid;
begin
  select id into v_uni from public.universities
   order by (name ilike 'KNUST%' or name ilike 'Kwame Nkrumah%') desc, name
   limit 1;

  insert into public.courses (university_id, code, name, lecturer, department)
  select v_uni, c.code, c.name, c.lecturer, c.department
    from (values
      ('MATH 151', 'Algebra',                   'Dr. A. Owusu',    'Mathematics'),
      ('CSM 157',  'Introduction to Computing', 'Prof. K. Mensah', 'Computer Science'),
      ('PHY 151',  'Mechanics',                 'Dr. E. Boateng',  'Physics')
    ) as c(code, name, lecturer, department)
   where not exists (select 1 from public.courses x
                      where x.university_id = v_uni and x.code = c.code);

  select id into v_user from auth.users where email = 'benjiafriq@gmail.com';
  if v_user is null then
    raise notice 'User not found: courses created, nothing else. Fix the email and re-run.';
    return;
  end if;

  update public.profiles set is_contributor = true, university_id = v_uni where id = v_user;

  insert into public.enrollments (university_id, profile_id, course_id)
  select v_uni, v_user, c.id from public.courses c
   where c.university_id = v_uni
  on conflict (profile_id, course_id) do nothing;

  select id into v_course from public.courses
   where university_id = v_uni and code = 'MATH 151';

  insert into public.recordings (university_id, course_id, contributor_id, lecturer_name,
                                 textbook_reference, topic, status, duration_seconds)
  values (v_uni, v_course, v_user, 'Dr. A. Owusu', 'Stroud, Engineering Mathematics Ch. 2',
          'Quadratic equations', 'ready', 3300)
  returning id into v_rec;

  -- course_id is filled in automatically from the recording (trigger in the migration).
  insert into public.notes (university_id, recording_id, title,
                            summary_brief, summary_standard, summary_detailed,
                            action_items, practice_questions)
  values (
    v_uni, v_rec, 'Quadratic equations',
    '[{"heading":"In short","body":"Solve ax² + bx + c = 0 by factorising, completing the square, or the quadratic formula. The discriminant b² − 4ac tells you how many real roots exist."}]',
    '[{"heading":"Three ways to solve","body":"Factorising is fastest when it works. Completing the square explains where the formula comes from. The quadratic formula always works."},
      {"heading":"The discriminant","body":"If b² − 4ac > 0 there are two real roots, = 0 one repeated root, < 0 no real roots."}]',
    '[{"heading":"1. Factorising","body":"Look for two numbers that multiply to ac and add to b. Worked example: x² − 5x + 6 = (x − 2)(x − 3)."},
      {"heading":"2. Completing the square","body":"Rewrite ax² + bx + c as a(x + b/2a)² − (b² − 4ac)/4a. This form also gives the vertex of the parabola."},
      {"heading":"3. Quadratic formula","body":"x = (−b ± √(b² − 4ac)) / 2a. Derived by completing the square on the general equation."},
      {"heading":"4. The discriminant","body":"The value under the square root decides the number of real roots and is a common exam question."}]',
    '[{"type":"assignment","text":"Exercise 2.3, questions 1 to 10"},
      {"type":"deadline","text":"Problem set 1 due next Friday"},
      {"type":"exam_hint","text":"Lecturer said the discriminant will be on the mid-sem"}]',
    '[{"question":"How many real roots does x² + 4x + 4 = 0 have?","options":["None","One (repeated)","Two","Infinitely many"],"correct_index":1,"explanation":"b² − 4ac = 16 − 16 = 0, so there is exactly one repeated root."},
      {"question":"Which method always works for any quadratic?","options":["Factorising","Guessing","The quadratic formula","Graphing by hand"],"correct_index":2,"explanation":"The formula works even when the roots are irrational or complex."}]'
  );

  raise notice 'Seeded recording % with a draft note for %', v_rec, v_user;
end $$;
