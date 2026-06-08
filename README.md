# UTP Smart Registration — Frontend MVP

Web portal MVP for **Admin** and **Organizer** roles in the UTP Smart Registration and access control system.

## Tech Stack

- Vite + React + TypeScript
- Tailwind CSS v4 + shadcn-style UI components
- React Router v6
- React Context (auth)
- Recharts (dashboard charts)
- **Supabase** (PostgreSQL, Auth, RLS, Edge Functions) with optional mock fallback

## Design / Theming

Global colors live in **[`src/styles/colors.css`](src/styles/colors.css)** — edit that file to retheme the app.

| Token | Hex | Usage |
|-------|-----|--------|
| White | `#ffffff` | Page background |
| Blue | `#082e67` | Primary buttons, sidebar, headings |
| Brown | `#c67d03` | Accents, active nav, highlights |
| Grey brown | `#92671d`, `#625337` | Muted text, warnings |
| Slate | `#343f51` | Body text, secondary UI |

TypeScript mirror: [`src/theme/colors.ts`](src/theme/colors.ts)

## Getting Started

```bash
npm install
cp .env.example .env.local   # then add your Supabase keys
npm run dev
```

Open `http://localhost:5173`.

### Supabase (production data)

Full setup: **[SUPABASE_SETUP.md](SUPABASE_SETUP.md)**

1. Create a project at [supabase.com](https://supabase.com).
2. Run [`supabase/migrations/001_initial.sql`](supabase/migrations/001_initial.sql) in the SQL Editor.
3. Create admin/organizer users in **Authentication**, then set `profiles.role` via SQL.
4. Set `VITE_SUPABASE_URL` and `VITE_SUPABASE_ANON_KEY` in `.env.local`.
5. Deploy Edge Function: `supabase functions deploy create-organizer`.

### Mock mode (no database)

In `.env.local`:

```env
VITE_USE_MOCK=true
```

Uses in-memory data; demo credentials below work without Supabase.

## Demo Credentials

| Role | Email | Password |
|------|-------|----------|
| Admin | `admin@utp.edu.my` | `admin123` |
| Organizer | `organizer@utp.edu.my` | `org123` |

## Features

### Admin
- Dashboard with stats, charts, and recent scans
- Device CRUD with portal URL + QR code
- Session CRUD with override/end controls
- Organizer account CRUD
- Full audit logs with filters and CSV export

### Organizer
- Dashboard scoped to **assigned devices**
- **Devices** → pick a device → **Sessions** (full CRUD on that device)
- **Activate** a session (only one active per device at a time)
- Session **View** shows activity without a device column
- Filtered audit logs

### Access model
- **Admin** assigns organizers to devices (allowlist on device edit, or device checkboxes on organizer edit)
- **Organizer** only sees devices they are allowlisted for, then manages that device's sessions

## Deploy to Vercel

```bash
npm run build
```

Deploy the `dist` folder to Vercel. SPA routing is configured in `vercel.json`.

Set **Environment Variables** on Vercel: `VITE_SUPABASE_URL`, `VITE_SUPABASE_ANON_KEY`, `VITE_USE_MOCK=false`.

## Project Structure

- `src/services/` — API layer (Supabase + mock fallback)
- `src/lib/supabase.ts` — Supabase client
- `supabase/migrations/` — SQL schema and RLS
- `supabase/functions/create-organizer/` — admin-only organizer provisioning
- `src/pages/admin/` — Admin pages
- `src/pages/organizer/` — Organizer pages
- `design-system/` — UI design tokens from ui-ux-pro-max

## Student Email Parsing

Student QR emails follow the format `firstname_studentid@utp.edu.my` (example: `chong_22007406@utp.edu.my`).

The dashboard parses:
- Name: `chong`
- Student ID: `22007406`
