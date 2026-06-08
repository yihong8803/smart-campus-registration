-- Optional seed data — run AFTER creating users in Supabase Auth Dashboard
--
-- 1. Authentication → Users → Add user:
--    admin@utp.edu.my / admin123
--    organizer@utp.edu.my / org123
-- 2. Copy their UUIDs from the users table and replace below, OR run:
--    select id, email from auth.users;
-- 3. Run this script with your UUIDs substituted.

-- Example (replace UUIDs with yours from auth.users):
/*
update public.profiles
set role = 'admin', name = 'System Admin', is_active = true
where email = 'admin@utp.edu.my';

update public.profiles
set role = 'organizer', name = 'Ahmad Organizer', is_active = true
where email = 'organizer@utp.edu.my';

insert into public.devices (name, location, venue, is_active, portal_slug, last_seen_at)
values
  ('Block 11 Entrance Scanner', 'Ground Floor', 'Block 11', true, 'abc123', now()),
  ('Auditorium 1 Scanner', 'Main Entrance', 'Auditorium 1', true, 'xyz789', now() - interval '2 hours')
on conflict (portal_slug) do nothing;

-- Link organizer to devices (use real profile id for organizer):
insert into public.device_organizers (device_id, organizer_id)
select d.id, p.id
from public.devices d
cross join public.profiles p
where d.portal_slug in ('abc123', 'xyz789')
  and p.email = 'organizer@utp.edu.my'
on conflict do nothing;
*/
