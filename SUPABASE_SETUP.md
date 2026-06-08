# Supabase setup guide

## 1. Create a Supabase project

1. Sign in at [supabase.com](https://supabase.com) and create a **New project**.
2. Choose a region (e.g. Singapore) and save your database password.
3. Open **Project Settings → API** and copy:
   - **Project URL** → `VITE_SUPABASE_URL`
   - **anon public** key → `VITE_SUPABASE_ANON_KEY`
4. Under **Authentication → Providers**, enable **Email** (email + password).

## 2. Run database migrations

1. Open **SQL Editor** in the Supabase Dashboard.
2. Paste and run the full script from [`supabase/migrations/001_initial.sql`](supabase/migrations/001_initial.sql).
3. Confirm tables appear under **Table Editor**: `profiles`, `devices`, `device_organizers`, `sessions`, `scan_records`.

## 3. Create demo users

1. Go to **Authentication → Users → Add user** (disable auto-confirm if prompted; set **Auto Confirm** on).
2. Create:
   - `admin@utp.edu.my` / `admin123`
   - `organizer@utp.edu.my` / `org123`
3. In **SQL Editor**, set roles (replace emails if different):

```sql
update public.profiles
set role = 'admin', name = 'System Admin', is_active = true
where email = 'admin@utp.edu.my';

update public.profiles
set role = 'organizer', name = 'Ahmad Organizer', is_active = true
where email = 'organizer@utp.edu.my';
```

4. Optional seed devices — see comments in [`supabase/migrations/002_seed.sql`](supabase/migrations/002_seed.sql).

## 4. Deploy Edge Function (create organizer)

The admin UI calls `create-organizer` to register new organizers with auth accounts.

### Using Supabase CLI

```bash
npm install -g supabase
supabase login
supabase link --project-ref YOUR_PROJECT_REF
supabase functions deploy create-organizer
```

`SUPABASE_URL`, `SUPABASE_ANON_KEY`, and `SUPABASE_SERVICE_ROLE_KEY` are injected automatically for deployed functions.

### Verify

- Log in as admin → **Organizers** → create a new organizer with email/password.
- New user should appear under **Authentication → Users** and `profiles` with `role = organizer`.

## 5. Configure the Vite app

```bash
cp .env.example .env.local
```

Edit `.env.local`:

```env
VITE_SUPABASE_URL=https://xxxx.supabase.co
VITE_SUPABASE_ANON_KEY=eyJ...
VITE_USE_MOCK=false
```

```bash
npm install
npm run dev
```

### Mock mode (no Supabase)

```env
VITE_USE_MOCK=true
```

Uses in-memory data and demo credentials from the README.

## 6. Deploy to Vercel

Add environment variables in **Vercel → Settings → Environment Variables**:

- `VITE_SUPABASE_URL`
- `VITE_SUPABASE_ANON_KEY`
- `VITE_USE_MOCK` = `false`

Redeploy after saving.

## Architecture

```mermaid
flowchart LR
  React[React SPA]
  Auth[Supabase Auth]
  DB[(PostgreSQL)]
  EF[create-organizer Edge Function]
  React --> Auth
  React --> DB
  React --> EF
  EF --> DB
```

- **RLS** enforces admin vs organizer access on all tables.
- **`set_session_status` RPC** ensures one active session per device.
- **Scan inserts** from the UI are blocked; future IoT ingestion should use a dedicated Edge Function with the service role.
