# The Forever Experience

A luxury wedding website for **Maher & Elara — 18 December 2026, London**.
Next.js 16 + React 19 + TypeScript + Tailwind v4, with a Supabase backend
(and a local JSON fallback so the site works before Supabase is connected).

**No envelope, no wax seal, no invitation intro.** The homepage opens
directly on the celebration.

## Quick start

```bash
npm install
cp .env.example .env.local   # fill in the values below
npm run dev                  # http://localhost:3000
npm run build                # production build
npm start
```

## Environment variables

| Variable | Required? | Where it is used |
|---|---|---|
| `NEXT_PUBLIC_SITE_URL` | No (defaults to the Vercel URL) | Canonical links, ICS files |
| `NEXT_PUBLIC_SUPABASE_URL` | For Supabase mode | Supabase project URL (public) |
| `NEXT_PUBLIC_SUPABASE_ANON_KEY` | For Supabase mode | Public anon key — safe in browser code |
| `SUPABASE_SERVICE_ROLE_KEY` | For Supabase mode | **Server only.** Never put in browser code, never commit. Used by the admin dashboard + RSVP API to bypass RLS |
| `ADMIN_PASSWORD` | Yes, for `/admin` | Admin dashboard password (demo-grade gate). If unset, `/admin` shows “not configured” |

Without Supabase keys the site runs on the **local JSON store**
(`data/rsvp.json`, `data/invitations.json` — git-ignored). RSVPs still work;
the data lives on the server's disk and does **not** survive redeploys on
Vercel. Connect Supabase before launch — see `docs/SETUP.md`.

## What needs real credentials

- **Supabase project + keys** — create a project at
  https://supabase.com/dashboard, run `supabase/migrations/0001_forever.sql`
  in the SQL editor, then copy the URL + anon key + service-role key into
  `.env.local`. Full steps in `docs/SETUP.md`.
- **Map provider** — none. Venue maps are plain Google Maps links
  (`mapsUrl` in `src/config/wedding.ts`); no API key is needed.
- **Email** — none built in. RSVP confirmations are on-screen only unless
  you add a provider later.

## Demo data

Demo invitation codes (seeded both by the migration and by the local store
when it is empty):

| Code | Household | Party |
|---|---|---|
| `ME-2026-001` | Alex Morgan | 2 |
| `ME-2026-002` | Jordan Lee | 1 |
| `ME-2026-003` | The Patel Family | 4 |

Open the site, RSVP with one of these codes, then log in at `/admin` with
`ADMIN_PASSWORD` to see the response, correct it, and export the CSV.
All demo copy, photos (Unsplash) and party members are clearly replaceable
demo content — see the header comment in `src/config/wedding.ts`.

## Admin dashboard (`/admin`)

- Password gate (`ADMIN_PASSWORD`, server-side check, 1-day httpOnly
  session cookie). **Demo-grade, not production auth** — it is a single
  shared password with no per-user accounts, no rate limiting and no
  audit log. Good enough for a family wedding; do not use it to guard
  anything else.
- Overview: invited / attending / declined / awaiting, meal counts,
  dietary + allergy summary, event attendance, guest search, per-guest
  details, RSVP correction (server-validated), CSV export, invitation
  code management.
- Reads from the **same store as the RSVP API**: Supabase
  `rsvp_responses` when configured, else the local JSON store.
- Allergy / accessibility details are only rendered behind the admin
  session — never on public pages.
- **Known limitation:** when Supabase is configured, invitation codes added
  in the admin are stored in the database, but the RSVP code check still
  reads the local `data/invitations.json` file — keep codes in sync there
  until the database-backed code check lands.

## Database

`supabase/migrations/0001_forever.sql` creates 15 tables: `weddings`,
`wedding_themes`, `events`, `venues`, `guests`, `households`, `invitations`,
`rsvp_responses`, `meal_options`, `dietary_requirements`,
`accommodation_recommendations`, `registry_links`, `gallery_images`,
`faqs`, `guest_uploads` — with indexes, `updated_at` triggers and RLS
policies (public read only for published wedding content; RSVP writes via
service role / anon-with-valid-code; admin-only tables restricted). Seeds
the demo wedding, events, venue, 3 demo households + invitations, meal and
dietary options, hotels, gallery and FAQs. Re-running it is safe
(idempotent seeds).

## Changing the theme / couple content

- **Theme:** `ACTIVE_THEME_ID` in `src/config/themes.ts` (10 themes:
  european-editorial, mediterranean, black-tie, modern-garden,
  swiss-minimal, french-chateau, coastal, editorial-romance, cultural,
  monochrome). Themes are token/font configurations — the same components
  render every theme.
- **Couple, dates, venues, story, FAQs, hotels:** edit
  `src/config/wedding.ts` (read-only at runtime — it is the content source
  of truth; the database mirrors it for the admin/RSVP side).
- **Sections order:** `SECTION_ORDER` in `src/config/wedding.ts`.

## Deployment (Vercel)

1. Push the repo to GitHub, import it in Vercel.
2. Set the env vars above in Vercel → Project → Settings → Environment
   Variables (including `SUPABASE_SERVICE_ROLE_KEY` and `ADMIN_PASSWORD`).
3. Deploy. The admin dashboard is at `https://<your-domain>/admin`.

## Project structure

```
src/app/page.tsx            Homepage (14 sections, theme-driven)
src/app/admin/page.tsx      Admin area (password gate + dashboard)
src/components/admin/      Admin dashboard, login form, server actions
src/config/wedding.ts       Couple / event / venue / FAQ content (READ-ONLY)
src/config/themes.ts        10 theme configurations (READ-ONLY)
src/lib/supabase.ts         Supabase clients (null when unconfigured)
src/lib/admin.ts            Admin data access: Supabase or local JSON store
supabase/migrations/        Full schema + RLS + demo seeds
docs/SETUP.md               Step-by-step Supabase + admin + deploy guide
```
