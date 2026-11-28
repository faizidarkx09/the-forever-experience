# Setup — The Forever Experience

Step-by-step: Supabase backend, admin password, demo walkthrough, Vercel
deployment. Estimated time: 20–30 minutes if you already have a Supabase
account.

## 1. Supabase project

1. Go to https://supabase.com/dashboard and sign in (or create a free account).
2. **New project** → name it `the-forever-experience` (any name works) →
   set a strong **Database Password** (save it somewhere safe — you need it
   only for direct Postgres access) → pick the region closest to your
   guests (London: `EU West (London)`) → **Create new project**.
   The project takes ~2 minutes to provision.
3. In the project, go to **Project Settings → API**. Copy:
   - **Project URL** → `NEXT_PUBLIC_SUPABASE_URL`
   - **anon `public` key** → `NEXT_PUBLIC_SUPABASE_ANON_KEY`
   - **`service_role` key** → `SUPABASE_SERVICE_ROLE_KEY`
   
   The `service_role` key bypasses Row Level Security — treat it like a
   password. It goes only in `.env.local` / Vercel env vars, **never** in
   browser code and never in git.

## 2. Run the migration

1. In Supabase, go to **SQL Editor → New query**.
2. Open `supabase/migrations/0001_forever.sql` from this repo, copy the
   whole file, paste it into the editor, and click **Run**.
3. You should see “Success. No rows returned.” (the seeds run as part of
   the same script).
4. Verify in **Table Editor**: you should see 15 tables (`weddings`,
   `wedding_themes`, `events`, `venues`, `guests`, `households`,
   `invitations`, `rsvp_responses`, `meal_options`,
   `dietary_requirements`, `accommodation_recommendations`,
   `registry_links`, `gallery_images`, `faqs`, `guest_uploads`) and the
   demo rows — 1 wedding (`maher-elara-2026`), 4 events, 3 households,
   3 invitations (`ME-2026-001/002/003`).
5. Re-running the migration is safe (idempotent seeds).

Optional, via CLI instead:
```bash
npx supabase link --project-ref <your-project-ref>
npx supabase db push
```

## 3. RLS check

Row Level Security is enabled by the migration on every table. Spot-check
in **Authentication → Policies** (or Table Editor → each table):

- `weddings`, `events`, `venues`, `gallery_images`, `faqs`,
  `registry_links`, `accommodation_recommendations`, `meal_options`,
  `dietary_requirements` — anon SELECT only when the wedding is
  `published`.
- `rsvp_responses` — anon INSERT/UPDATE only with a valid invitation
  code; **no** anon SELECT.
- `households`, `guests`, `invitations` — no anon/authenticated policies
  (service role only).
- `guest_uploads` — anon INSERT for published weddings; anon SELECT only
  `approved = true`.

If you need guest photo uploads to work end-to-end, also create a Storage
bucket named `guest-uploads` (Storage → New bucket, **private**) — the
`guest_uploads` table is ready for it, but the bucket itself is not
created by the SQL migration.

## 4. Environment + admin password

```bash
cp .env.example .env.local
```

Fill in:

```env
NEXT_PUBLIC_SITE_URL=http://localhost:3000
NEXT_PUBLIC_SUPABASE_URL=https://<your-project-ref>.supabase.co
NEXT_PUBLIC_SUPABASE_ANON_KEY=<anon key>
SUPABASE_SERVICE_ROLE_KEY=<service_role key>
ADMIN_PASSWORD=<a long random password>
```

Generate a password, e.g. `openssl rand -base64 24`. The admin gate is
**demo-grade** (single shared password, 1-day httpOnly cookie, no rate
limiting, no audit log) — fine for a family wedding, not for anything
else. If `ADMIN_PASSWORD` is unset, `/admin` shows “not configured” and
nobody can log in.

## 5. Run locally

```bash
npm install
npm run dev        # http://localhost:3000
```

## 6. Demo walkthrough

1. Open http://localhost:3000 — the homepage (no envelope/intro).
2. Go to the RSVP section and reply with code **`ME-2026-001`**
   (Alex Morgan, party of 2). Try attending + a meal + a dietary note.
3. Open http://localhost:3000/admin and log in with `ADMIN_PASSWORD`.
4. You should see: Invited 7 · Attending 2 · Awaiting 2 households,
   the meal count, the dietary note, and Alex Morgan's row in the guest
   list. Click the row for full details.
5. Click **Correct RSVP** on Alex Morgan, change the meal, save — the
   dashboard updates.
6. Click **Export CSV** — a `rsvp-responses-<date>.csv` downloads.
7. In **Invitation codes**, add `ME-2026-004` for a test household, then
   RSVP with it on the homepage.

Without Supabase keys the same walkthrough works on the local JSON store
(`data/rsvp.json` / `data/invitations.json`). The demo invitations are
seeded automatically when the local store is empty.

## 7. Vercel deployment

1. Push this repo to GitHub.
2. Vercel → **Add New → Project** → import the repo.
3. **Environment Variables** — add all five vars from step 4 (same values
   as `.env.local`, except `NEXT_PUBLIC_SITE_URL` =
   `https://<your-domain>`).
4. **Deploy.**
5. Visit `https://<your-domain>/admin` and log in to confirm the
   Supabase connection (the header badge reads “Supabase”; if it reads
   “Local JSON store”, a key is missing or wrong).
6. Point your domain at the Vercel project if you have one
   (Vercel → Settings → Domains).

Notes:
- The local JSON store does **not** survive Vercel redeploys — connect
  Supabase before inviting real guests.
- Every deploy re-runs `next build`; the admin page is `force-dynamic`
  (never statically cached), so RSVP data is always fresh.

## 8. Replacing demo content

- **Couple, dates, venues, story, FAQs, hotels:** edit
  `src/config/wedding.ts`. The database mirrors this content for the
  admin/RSVP side — after changing event slugs or dates, re-run the
  migration's seed section or update the rows in Table Editor.
- **Theme:** change `ACTIVE_THEME_ID` in `src/config/themes.ts`.
- **Guest list:** replace the 3 demo households — delete the demo
  invitations in Table Editor (or `data/invitations.json` locally) and
  add real ones via the admin dashboard (**Invitation codes → Add**).
- **Photos:** replace the Unsplash gallery IDs in `src/config/wedding.ts`
  (`gallery`) and the `gallery_images` seed rows with the real couple's
  photos. Demo images are marked `is_demo = true`.

## Troubleshooting

| Symptom | Likely cause / fix |
|---|---|
| `/admin` says “not configured” | `ADMIN_PASSWORD` is unset — set it in `.env.local` (local) or Vercel env vars, then restart/redeploy |
| Dashboard badge says “Local JSON store” on Vercel | Supabase keys missing in Vercel env vars, or a typo in the URL/key |
| Dashboard shows a backend error banner | The migration was not run, or the service-role key is wrong — re-run step 2 and check the key |
| RSVP submit fails with “invalid code” | The code is not in `invitations` — add it in `/admin` or re-run the migration seeds |
| `npm run build` fails on `next/font` | Build needs network access to fetch Google Fonts on first build; Vercel builds have it |
