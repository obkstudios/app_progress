-- =====================================================================
-- DEV / ADMIN: approve (or revoke) a contributor.
-- This is the whole "approval process" for the MVP: flip the flag by hand.
-- Run in the Supabase SQL editor. Replace the email first.
-- =====================================================================

-- Approve:
update public.profiles
   set is_contributor = true
 where id = (select id from auth.users where email = 'benjiafriq@gmail.com');

-- Revoke:
-- update public.profiles
--    set is_contributor = false
--  where id = (select id from auth.users where email = 'someone@example.com');

-- See who is a contributor:
-- select u.email, p.full_name, p.is_contributor
--   from public.profiles p join auth.users u on u.id = p.id
--  order by p.is_contributor desc, u.email;
