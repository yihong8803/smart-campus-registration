-- UTP Smart Registration — initial schema, RLS, and RPCs

-- ---------------------------------------------------------------------------
-- Profiles (linked to auth.users)
-- ---------------------------------------------------------------------------
create table public.profiles (
  id uuid primary key references auth.users (id) on delete cascade,
  email text not null,
  name text not null,
  role text not null check (role in ('admin', 'organizer')),
  is_active boolean not null default true,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create index profiles_role_idx on public.profiles (role);
create index profiles_email_idx on public.profiles (email);

-- ---------------------------------------------------------------------------
-- Devices
-- ---------------------------------------------------------------------------
create table public.devices (
  id uuid primary key default gen_random_uuid(),
  name text not null,
  location text not null,
  venue text not null,
  is_active boolean not null default true,
  portal_slug text not null unique,
  last_seen_at timestamptz,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

-- ---------------------------------------------------------------------------
-- Device ↔ Organizer allowlist
-- ---------------------------------------------------------------------------
create table public.device_organizers (
  device_id uuid not null references public.devices (id) on delete cascade,
  organizer_id uuid not null references public.profiles (id) on delete cascade,
  primary key (device_id, organizer_id)
);

create index device_organizers_organizer_idx on public.device_organizers (organizer_id);

-- ---------------------------------------------------------------------------
-- Sessions
-- ---------------------------------------------------------------------------
create table public.sessions (
  id uuid primary key default gen_random_uuid(),
  title text not null,
  type_label text not null,
  start_at timestamptz not null,
  end_at timestamptz not null,
  device_id uuid not null references public.devices (id) on delete cascade,
  created_by uuid not null references public.profiles (id),
  status text not null default 'inactive' check (status in ('active', 'inactive')),
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create unique index one_active_session_per_device on public.sessions (device_id)
  where status = 'active';

create index sessions_device_id_idx on public.sessions (device_id);

-- ---------------------------------------------------------------------------
-- Scan records
-- ---------------------------------------------------------------------------
create table public.scan_records (
  id uuid primary key default gen_random_uuid(),
  session_id uuid not null references public.sessions (id) on delete cascade,
  device_id uuid not null references public.devices (id) on delete cascade,
  student_email text not null,
  student_name text not null,
  student_id text not null,
  scanned_at timestamptz not null default now()
);

create index scan_records_session_scanned_idx on public.scan_records (session_id, scanned_at desc);
create index scan_records_device_id_idx on public.scan_records (device_id);

-- ---------------------------------------------------------------------------
-- Helpers
-- ---------------------------------------------------------------------------
create or replace function public.is_admin()
returns boolean
language sql
stable
security definer
set search_path = public
as $$
  select exists (
    select 1 from public.profiles
    where id = auth.uid() and role = 'admin' and is_active
  );
$$;

create or replace function public.is_organizer_on_device(p_device_id uuid)
returns boolean
language sql
stable
security definer
set search_path = public
as $$
  select exists (
    select 1 from public.device_organizers
    where device_id = p_device_id and organizer_id = auth.uid()
  );
$$;

create or replace function public.set_updated_at()
returns trigger
language plpgsql
as $$
begin
  new.updated_at = now();
  return new;
end;
$$;

create trigger profiles_updated_at before update on public.profiles
  for each row execute function public.set_updated_at();

create trigger devices_updated_at before update on public.devices
  for each row execute function public.set_updated_at();

create trigger sessions_updated_at before update on public.sessions
  for each row execute function public.set_updated_at();

create or replace function public.handle_new_user()
returns trigger
language plpgsql
security definer
set search_path = public
as $$
begin
  insert into public.profiles (id, email, name, role, is_active)
  values (
    new.id,
    new.email,
    coalesce(new.raw_user_meta_data->>'name', split_part(new.email, '@', 1)),
    coalesce(new.raw_user_meta_data->>'role', 'organizer'),
    true
  );
  return new;
end;
$$;

create trigger on_auth_user_created
  after insert on auth.users
  for each row execute function public.handle_new_user();

create or replace function public.activate_session(p_session_id uuid)
returns public.sessions
language plpgsql
security definer
set search_path = public
as $$
declare
  v_device_id uuid;
  v_session public.sessions;
begin
  select device_id into v_device_id from public.sessions where id = p_session_id;
  if v_device_id is null then
    raise exception 'Session not found';
  end if;

  if not public.is_admin() and not public.is_organizer_on_device(v_device_id) then
    raise exception 'Access denied';
  end if;

  update public.sessions
  set status = 'inactive', updated_at = now()
  where device_id = v_device_id and id <> p_session_id and status = 'active';

  update public.sessions
  set status = 'active', updated_at = now()
  where id = p_session_id
  returning * into v_session;

  return v_session;
end;
$$;

create or replace function public.set_session_status(p_session_id uuid, p_status text)
returns public.sessions
language plpgsql
security definer
set search_path = public
as $$
declare
  v_device_id uuid;
  v_session public.sessions;
begin
  if p_status not in ('active', 'inactive') then
    raise exception 'Invalid status';
  end if;

  select device_id into v_device_id from public.sessions where id = p_session_id;
  if v_device_id is null then
    raise exception 'Session not found';
  end if;

  if not public.is_admin() and not public.is_organizer_on_device(v_device_id) then
    raise exception 'Access denied';
  end if;

  if p_status = 'active' then
    return public.activate_session(p_session_id);
  end if;

  update public.sessions
  set status = 'inactive', updated_at = now()
  where id = p_session_id
  returning * into v_session;

  return v_session;
end;
$$;

grant execute on function public.activate_session(uuid) to authenticated;
grant execute on function public.set_session_status(uuid, text) to authenticated;

-- ---------------------------------------------------------------------------
-- Row Level Security
-- ---------------------------------------------------------------------------
alter table public.profiles enable row level security;
alter table public.devices enable row level security;
alter table public.device_organizers enable row level security;
alter table public.sessions enable row level security;
alter table public.scan_records enable row level security;

-- Profiles
create policy profiles_select_admin on public.profiles for select to authenticated
  using (public.is_admin());

create policy profiles_select_own on public.profiles for select to authenticated
  using (id = auth.uid());

create policy profiles_update_admin on public.profiles for update to authenticated
  using (public.is_admin())
  with check (public.is_admin());

create policy profiles_update_own on public.profiles for update to authenticated
  using (id = auth.uid())
  with check (id = auth.uid());

-- Devices
create policy devices_select_admin on public.devices for select to authenticated
  using (public.is_admin());

create policy devices_select_organizer on public.devices for select to authenticated
  using (
    exists (
      select 1 from public.device_organizers do
      where do.device_id = devices.id and do.organizer_id = auth.uid()
    )
  );

create policy devices_insert_admin on public.devices for insert to authenticated
  with check (public.is_admin());

create policy devices_update_admin on public.devices for update to authenticated
  using (public.is_admin())
  with check (public.is_admin());

create policy devices_delete_admin on public.devices for delete to authenticated
  using (public.is_admin());

-- Device organizers
create policy device_organizers_select_admin on public.device_organizers for select to authenticated
  using (public.is_admin());

create policy device_organizers_select_own on public.device_organizers for select to authenticated
  using (organizer_id = auth.uid());

create policy device_organizers_insert_admin on public.device_organizers for insert to authenticated
  with check (public.is_admin());

create policy device_organizers_update_admin on public.device_organizers for update to authenticated
  using (public.is_admin())
  with check (public.is_admin());

create policy device_organizers_delete_admin on public.device_organizers for delete to authenticated
  using (public.is_admin());

-- Sessions
create policy sessions_select_admin on public.sessions for select to authenticated
  using (public.is_admin());

create policy sessions_select_organizer on public.sessions for select to authenticated
  using (public.is_organizer_on_device(device_id));

create policy sessions_insert_admin on public.sessions for insert to authenticated
  with check (public.is_admin());

create policy sessions_insert_organizer on public.sessions for insert to authenticated
  with check (
    public.is_organizer_on_device(device_id) and created_by = auth.uid()
  );

create policy sessions_update_admin on public.sessions for update to authenticated
  using (public.is_admin())
  with check (public.is_admin());

create policy sessions_update_organizer on public.sessions for update to authenticated
  using (public.is_organizer_on_device(device_id))
  with check (public.is_organizer_on_device(device_id));

create policy sessions_delete_admin on public.sessions for delete to authenticated
  using (public.is_admin());

-- Scan records (read only from client; inserts via service role / edge functions)
create policy scan_records_select_admin on public.scan_records for select to authenticated
  using (public.is_admin());

create policy scan_records_select_organizer on public.scan_records for select to authenticated
  using (public.is_organizer_on_device(device_id));
