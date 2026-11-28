-- ============================================================================
-- THE FOREVER EXPERIENCE — 0001_forever.sql
-- Full schema for the Maher & Elara wedding site (18 December 2026, London).
--
-- Run in the Supabase SQL editor (Dashboard > SQL Editor > New query, paste,
-- Run), or with the Supabase CLI:  supabase db push
--
-- Idempotent seeds: demo rows use fixed UUIDs + ON CONFLICT DO NOTHING, so
-- re-running this file is safe.
--
-- RLS model:
--   * Published wedding content (weddings, events, venues, gallery,
--     faqs, registry, accommodation, meal/dietary options) is SELECT-able
--     by anon.
--   * rsvp_responses: anon may INSERT only when the code matches a real
--     invitation; updates are allowed by code but the update_token is
--     enforced in the API route, not in RLS (RLS cannot see the token).
--     No anon SELECT — RSVPs are only readable via the service role
--     (the admin dashboard).
--   * guests / households / invitations: no anon or authenticated policies
--     — only the service role (which bypasses RLS) can read them.
--   * guest_uploads: anon may INSERT for a published wedding; anon may
--     SELECT only approved uploads.
-- ============================================================================

create extension if not exists "pgcrypto";

-- ---------------------------------------------------------------- utilities

create or replace function public.set_updated_at()
returns trigger
language plpgsql
as $$
begin
  new.updated_at = now();
  return new;
end;
$$;

-- ------------------------------------------------------------------- tables

create table if not exists public.weddings (
  id uuid primary key default gen_random_uuid(),
  slug text not null unique,
  partner_a text not null,
  partner_b text not null,
  monogram text,
  date_iso timestamptz not null,
  timezone text not null default 'Europe/London',
  city text not null,
  tagline text,
  theme_id text not null default 'european-editorial',
  status text not null default 'draft'
    check (status in ('draft', 'published', 'archived')),
  contact_email text,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create table if not exists public.wedding_themes (
  theme_id text primary key,
  display_name text not null,
  description text,
  tokens jsonb not null default '{}'::jsonb,
  fonts jsonb not null default '{}'::jsonb,
  created_at timestamptz not null default now()
);

create table if not exists public.venues (
  id uuid primary key default gen_random_uuid(),
  wedding_id uuid not null references public.weddings(id) on delete cascade,
  name text not null,
  address text not null,
  maps_url text,
  description text,
  sort_order int not null default 0,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create table if not exists public.events (
  id uuid primary key default gen_random_uuid(),
  wedding_id uuid not null references public.weddings(id) on delete cascade,
  slug text not null,
  name text not null,
  day_label text,
  date_label text,
  start_iso timestamptz not null,
  end_iso timestamptz not null,
  venue_id uuid references public.venues(id) on delete set null,
  venue_name text,
  address text,
  description text,
  dress_code text,
  indoor boolean not null default true,
  accessibility text,
  sort_order int not null default 0,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now(),
  unique (wedding_id, slug)
);

create table if not exists public.households (
  id uuid primary key default gen_random_uuid(),
  wedding_id uuid not null references public.weddings(id) on delete cascade,
  display_name text not null,
  party_size int not null default 1 check (party_size >= 1 and party_size <= 20),
  contact_email text,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create table if not exists public.guests (
  id uuid primary key default gen_random_uuid(),
  household_id uuid not null references public.households(id) on delete cascade,
  full_name text not null,
  email text,
  is_plus_one boolean not null default false,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create table if not exists public.invitations (
  id uuid primary key default gen_random_uuid(),
  household_id uuid not null references public.households(id) on delete cascade,
  code text not null unique,
  status text not null default 'sent'
    check (status in ('sent', 'used', 'revoked')),
  sent_at timestamptz,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create table if not exists public.rsvp_responses (
  id uuid primary key default gen_random_uuid(),
  code text not null unique,
  invitation_id uuid references public.invitations(id) on delete set null,
  name text not null,
  email text not null,
  attending text not null check (attending in ('yes', 'no')),
  events jsonb not null default '[]'::jsonb,
  guests int not null default 1 check (guests >= 1),
  plus_one_name text,
  meal text,
  dietary text,
  allergies text,
  accessibility text,
  song_request text,
  message text,
  submitted_at timestamptz not null default now(),
  updated_at timestamptz not null default now(),
  update_token text not null
);

create table if not exists public.meal_options (
  id uuid primary key default gen_random_uuid(),
  wedding_id uuid not null references public.weddings(id) on delete cascade,
  label text not null,
  description text,
  is_vegetarian boolean not null default false,
  is_vegan boolean not null default false,
  sort_order int not null default 0,
  created_at timestamptz not null default now()
);

create table if not exists public.dietary_requirements (
  id uuid primary key default gen_random_uuid(),
  wedding_id uuid not null references public.weddings(id) on delete cascade,
  label text not null,
  sort_order int not null default 0,
  created_at timestamptz not null default now()
);

create table if not exists public.accommodation_recommendations (
  id uuid primary key default gen_random_uuid(),
  wedding_id uuid not null references public.weddings(id) on delete cascade,
  hotel_name text not null,
  address text,
  website text,
  note text,
  sort_order int not null default 0,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create table if not exists public.registry_links (
  id uuid primary key default gen_random_uuid(),
  wedding_id uuid not null references public.weddings(id) on delete cascade,
  label text not null,
  url text not null,
  sort_order int not null default 0,
  created_at timestamptz not null default now()
);

create table if not exists public.gallery_images (
  id uuid primary key default gen_random_uuid(),
  wedding_id uuid not null references public.weddings(id) on delete cascade,
  image_url text not null,
  caption text,
  alt_text text,
  is_demo boolean not null default true,
  sort_order int not null default 0,
  created_at timestamptz not null default now()
);

create table if not exists public.faqs (
  id uuid primary key default gen_random_uuid(),
  wedding_id uuid not null references public.weddings(id) on delete cascade,
  category text not null default 'General',
  question text not null,
  answer text not null,
  sort_order int not null default 0,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create table if not exists public.guest_uploads (
  id uuid primary key default gen_random_uuid(),
  wedding_id uuid not null references public.weddings(id) on delete cascade,
  household_id uuid references public.households(id) on delete set null,
  guest_id uuid references public.guests(id) on delete set null,
  storage_path text not null,
  caption text,
  approved boolean not null default false,
  created_at timestamptz not null default now()
);

-- ------------------------------------------------------------------ indexes

create index if not exists idx_venues_wedding on public.venues (wedding_id);
create index if not exists idx_events_wedding on public.events (wedding_id);
create index if not exists idx_events_start on public.events (start_iso);
create index if not exists idx_households_wedding on public.households (wedding_id);
create index if not exists idx_guests_household on public.guests (household_id);
create index if not exists idx_invitations_household on public.invitations (household_id);
create index if not exists idx_invitations_code on public.invitations (code);
create index if not exists idx_rsvp_code on public.rsvp_responses (code);
create index if not exists idx_rsvp_attending on public.rsvp_responses (attending);
create index if not exists idx_rsvp_submitted on public.rsvp_responses (submitted_at desc);
create index if not exists idx_meal_options_wedding on public.meal_options (wedding_id);
create index if not exists idx_dietary_wedding on public.dietary_requirements (wedding_id);
create index if not exists idx_accommodation_wedding on public.accommodation_recommendations (wedding_id);
create index if not exists idx_registry_wedding on public.registry_links (wedding_id);
create index if not exists idx_gallery_wedding on public.gallery_images (wedding_id);
create index if not exists idx_faqs_wedding on public.faqs (wedding_id);
create index if not exists idx_guest_uploads_wedding on public.guest_uploads (wedding_id);
create index if not exists idx_guest_uploads_approved on public.guest_uploads (wedding_id, approved);

-- ------------------------------------------------------- updated_at triggers

do $$
declare
  t text;
begin
  for t in select unnest(array[
    'weddings', 'venues', 'events', 'households', 'guests',
    'invitations', 'rsvp_responses', 'accommodation_recommendations', 'faqs'
  ]) loop
    execute format(
      'drop trigger if exists trg_%s_updated_at on public.%I; ' ||
      'create trigger trg_%s_updated_at before update on public.%I ' ||
      'for each row execute function public.set_updated_at();',
      t, t, t, t
    );
  end loop;
end $$;

-- ---------------------------------------------------------------------- RLS

alter table public.weddings enable row level security;
alter table public.wedding_themes enable row level security;
alter table public.venues enable row level security;
alter table public.events enable row level security;
alter table public.households enable row level security;
alter table public.guests enable row level security;
alter table public.invitations enable row level security;
alter table public.rsvp_responses enable row level security;
alter table public.meal_options enable row level security;
alter table public.dietary_requirements enable row level security;
alter table public.accommodation_recommendations enable row level security;
alter table public.registry_links enable row level security;
alter table public.gallery_images enable row level security;
alter table public.faqs enable row level security;
alter table public.guest_uploads enable row level security;

-- Published wedding content is publicly readable.
drop policy if exists "Public can view published weddings" on public.weddings;
create policy "Public can view published weddings"
  on public.weddings for select to anon, authenticated
  using (status = 'published');

drop policy if exists "Public can view themes" on public.wedding_themes;
create policy "Public can view themes"
  on public.wedding_themes for select to anon, authenticated
  using (true);

drop policy if exists "Public can view venues of published weddings" on public.venues;
create policy "Public can view venues of published weddings"
  on public.venues for select to anon, authenticated
  using (exists (
    select 1 from public.weddings w
    where w.id = venues.wedding_id and w.status = 'published'
  ));

drop policy if exists "Public can view events of published weddings" on public.events;
create policy "Public can view events of published weddings"
  on public.events for select to anon, authenticated
  using (exists (
    select 1 from public.weddings w
    where w.id = events.wedding_id and w.status = 'published'
  ));

drop policy if exists "Public can view meal options of published weddings" on public.meal_options;
create policy "Public can view meal options of published weddings"
  on public.meal_options for select to anon, authenticated
  using (exists (
    select 1 from public.weddings w
    where w.id = meal_options.wedding_id and w.status = 'published'
  ));

drop policy if exists "Public can view dietary options of published weddings" on public.dietary_requirements;
create policy "Public can view dietary options of published weddings"
  on public.dietary_requirements for select to anon, authenticated
  using (exists (
    select 1 from public.weddings w
    where w.id = dietary_requirements.wedding_id and w.status = 'published'
  ));

drop policy if exists "Public can view accommodation of published weddings" on public.accommodation_recommendations;
create policy "Public can view accommodation of published weddings"
  on public.accommodation_recommendations for select to anon, authenticated
  using (exists (
    select 1 from public.weddings w
    where w.id = accommodation_recommendations.wedding_id and w.status = 'published'
  ));

drop policy if exists "Public can view registry of published weddings" on public.registry_links;
create policy "Public can view registry of published weddings"
  on public.registry_links for select to anon, authenticated
  using (exists (
    select 1 from public.weddings w
    where w.id = registry_links.wedding_id and w.status = 'published'
  ));

drop policy if exists "Public can view gallery of published weddings" on public.gallery_images;
create policy "Public can view gallery of published weddings"
  on public.gallery_images for select to anon, authenticated
  using (exists (
    select 1 from public.weddings w
    where w.id = gallery_images.wedding_id and w.status = 'published'
  ));

drop policy if exists "Public can view FAQs of published weddings" on public.faqs;
create policy "Public can view FAQs of published weddings"
  on public.faqs for select to anon, authenticated
  using (exists (
    select 1 from public.weddings w
    where w.id = faqs.wedding_id and w.status = 'published'
  ));

-- RSVP responses: anon can INSERT only with a real invitation code, and can
-- UPDATE by code. The update_token is enforced in the API route, not here.
-- No anon SELECT: responses are readable only via the service role (admin).
drop policy if exists "Guests can submit an RSVP" on public.rsvp_responses;
create policy "Guests can submit an RSVP"
  on public.rsvp_responses for insert to anon, authenticated
  with check (exists (
    select 1 from public.invitations i where i.code = rsvp_responses.code
  ));

drop policy if exists "Guests can update an RSVP by code" on public.rsvp_responses;
create policy "Guests can update an RSVP by code"
  on public.rsvp_responses for update to anon, authenticated
  using (exists (
    select 1 from public.invitations i where i.code = rsvp_responses.code
  ))
  with check (exists (
    select 1 from public.invitations i where i.code = rsvp_responses.code
  ));

-- Guest uploads: anon can upload for a published wedding; only approved
-- uploads are publicly visible.
drop policy if exists "Guests can upload photos" on public.guest_uploads;
create policy "Guests can upload photos"
  on public.guest_uploads for insert to anon, authenticated
  with check (exists (
    select 1 from public.weddings w
    where w.id = guest_uploads.wedding_id and w.status = 'published'
  ));

drop policy if exists "Public can view approved uploads" on public.guest_uploads;
create policy "Public can view approved uploads"
  on public.guest_uploads for select to anon, authenticated
  using (approved = true);

-- households / guests / invitations intentionally have NO anon or
-- authenticated policies: only the service role (which bypasses RLS) reads
-- them, via the admin dashboard.

-- -------------------------------------------------------------------- seeds

-- Demo wedding: Maher & Elara, 18 December 2026, London. Published so the
-- public site can read it; set status to 'draft' in the dashboard if you
-- want to hide it before launch.
insert into public.weddings (id, slug, partner_a, partner_b, monogram, date_iso, timezone, city, tagline, theme_id, status, contact_email)
values (
  '11111111-1111-1111-1111-111111111111',
  'maher-elara-2026', 'Maher', 'Elara', 'M&E',
  '2026-12-18T15:00:00+00:00', 'Europe/London', 'London, United Kingdom',
  'A celebration of love, life and forever.',
  'european-editorial', 'published', 'hello@maherandelara.example'
)
on conflict (id) do nothing;

insert into public.wedding_themes (theme_id, display_name, description, tokens, fonts)
values
  ('european-editorial', 'European Editorial', 'Modern, refined, timeless. Warm ivory, black, muted champagne.',
   '{"paper":"#F8F6F1","paperDeep":"#EEEAE2","ink":"#242320","muted":"#77736D","champagne":"#B59A75","sage":"#A3A894","dark":"#20211F","white":"#FFFFFF","line":"#DCD6CB"}'::jsonb,
   '{"display":"Cormorant Garamond, Georgia, serif","body":"Manrope, system-ui, sans-serif","mono":"DM Mono, ui-monospace, monospace"}'::jsonb),
  ('mediterranean', 'Mediterranean Destination', 'Sunlit, relaxed, sophisticated. Limestone, sea blue, olive.',
   '{"paper":"#FDFBF7","paperDeep":"#F4EFE6","ink":"#2A2E2B","muted":"#6E7368","champagne":"#C2A878","sage":"#7A7F5A","dark":"#2E5A6B","white":"#FFFFFF","line":"#DDD5C2"}'::jsonb,
   '{"display":"Playfair Display, Georgia, serif","body":"Manrope, system-ui, sans-serif","mono":"DM Mono, ui-monospace, monospace"}'::jsonb),
  ('black-tie', 'Black Tie Evening', 'Dramatic, formal, cinematic. Charcoal, warm black, ivory.',
   '{"paper":"#F5F1E8","paperDeep":"#E9E2D2","ink":"#1E1E20","muted":"#6B675F","champagne":"#B59A75","sage":"#8A8F7A","dark":"#121112","white":"#FFFFFF","line":"#CFC7B4"}'::jsonb,
   '{"display":"Bodoni Moda, Georgia, serif","body":"Manrope, system-ui, sans-serif","mono":"DM Mono, ui-monospace, monospace"}'::jsonb)
on conflict (theme_id) do nothing;

insert into public.venues (id, wedding_id, name, address, maps_url, description, sort_order)
values (
  '22222222-2222-2222-2222-222222222222',
  '11111111-1111-1111-1111-111111111111',
  'The Pearl Continental — Grand Ballroom',
  'London, United Kingdom',
  'https://www.google.com/maps/search/?api=1&query=The+Pearl+Continental+London',
  'A grand ballroom in the heart of the city — high ceilings, soft daylight and room for everyone we love.',
  0
)
on conflict (id) do nothing;

insert into public.events (id, wedding_id, slug, name, day_label, date_label, start_iso, end_iso, venue_id, venue_name, address, description, dress_code, indoor, accessibility, sort_order)
values
  ('33333333-3333-3333-3333-333333333331',
   '11111111-1111-1111-1111-111111111111', 'welcome-drinks', 'Welcome Drinks',
   'Friday', '17 December 2026',
   '2026-12-17T19:00:00+00:00', '2026-12-17T21:00:00+00:00',
   '22222222-2222-2222-2222-222222222222', 'The Pearl Continental — Terrace Bar',
   'London, United Kingdom',
   'An easy first evening. Drop in, meet the families and raise a glass to the weekend ahead.',
   'Smart casual', true, 'Step-free access from the main entrance.', 0),
  ('33333333-3333-3333-3333-333333333332',
   '11111111-1111-1111-1111-111111111111', 'ceremony', 'The Ceremony',
   'Saturday', '18 December 2026',
   '2026-12-18T15:00:00+00:00', '2026-12-18T16:00:00+00:00',
   '22222222-2222-2222-2222-222222222222', 'The Pearl Continental — Grand Ballroom',
   'London, United Kingdom',
   'Please arrive by 2:30pm. The ceremony begins promptly at 3:00pm and is unplugged — kindly keep phones away.',
   'Black tie', true, 'Step-free access, hearing loop available on request.', 1),
  ('33333333-3333-3333-3333-333333333333',
   '11111111-1111-1111-1111-111111111111', 'reception', 'The Reception',
   'Saturday', '18 December 2026',
   '2026-12-18T18:00:00+00:00', '2026-12-18T23:30:00+00:00',
   '22222222-2222-2222-2222-222222222222', 'The Pearl Continental — Grand Ballroom',
   'London, United Kingdom',
   'Dinner, speeches, our first dance and an evening of celebration. Carriages at 11:30pm.',
   'Black tie', true, 'Step-free access throughout the evening.', 2),
  ('33333333-3333-3333-3333-333333333334',
   '11111111-1111-1111-1111-111111111111', 'farewell-brunch', 'Farewell Brunch',
   'Sunday', '19 December 2026',
   '2026-12-19T10:30:00+00:00', '2026-12-19T12:30:00+00:00',
   '22222222-2222-2222-2222-222222222222', 'The Pearl Continental — Garden Restaurant',
   'London, United Kingdom',
   'One last slow morning together before everyone travels home. Drop in any time.',
   'Smart casual', true, 'Step-free access from the main entrance.', 3)
on conflict (id) do nothing;

-- Demo households + guests (clearly demo data — replace with the real list).
insert into public.households (id, wedding_id, display_name, party_size, contact_email)
values
  ('44444444-4444-4444-4444-444444444441', '11111111-1111-1111-1111-111111111111', 'Alex Morgan', 2, 'alex.morgan@example.com'),
  ('44444444-4444-4444-4444-444444444442', '11111111-1111-1111-1111-111111111111', 'Jordan Lee', 1, 'jordan.lee@example.com'),
  ('44444444-4444-4444-4444-444444444443', '11111111-1111-1111-1111-111111111111', 'The Patel Family', 4, 'patel.family@example.com')
on conflict (id) do nothing;

insert into public.guests (id, household_id, full_name, email, is_plus_one)
values
  ('55555555-5555-5555-5555-555555555551', '44444444-4444-4444-4444-444444444441', 'Alex Morgan', 'alex.morgan@example.com', false),
  ('55555555-5555-5555-5555-555555555552', '44444444-4444-4444-4444-444444444441', 'Guest of Alex Morgan', null, true),
  ('55555555-5555-5555-5555-555555555553', '44444444-4444-4444-4444-444444444442', 'Jordan Lee', 'jordan.lee@example.com', false),
  ('55555555-5555-5555-5555-555555555554', '44444444-4444-4444-4444-444444444443', 'Raj Patel', 'patel.family@example.com', false),
  ('55555555-5555-5555-5555-555555555555', '44444444-4444-4444-4444-444444444443', 'Priya Patel', null, false),
  ('55555555-5555-5555-5555-555555555556', '44444444-4444-4444-4444-444444444443', 'Aarav Patel', null, false),
  ('55555555-5555-5555-5555-555555555557', '44444444-4444-4444-4444-444444444443', 'Meera Patel', null, false)
on conflict (id) do nothing;

-- Demo invitation codes — the same three codes the local JSON store seeds.
insert into public.invitations (id, household_id, code, status, sent_at)
values
  ('66666666-6666-6666-6666-666666666661', '44444444-4444-4444-4444-444444444441', 'ME-2026-001', 'sent', now()),
  ('66666666-6666-6666-6666-666666666662', '44444444-4444-4444-4444-444444444442', 'ME-2026-002', 'sent', now()),
  ('66666666-6666-6666-6666-666666666663', '44444444-4444-4444-4444-444444444443', 'ME-2026-003', 'sent', now())
on conflict (id) do nothing;

insert into public.meal_options (wedding_id, label, description, is_vegetarian, is_vegan, sort_order)
select '11111111-1111-1111-1111-111111111111', label, description, is_vegetarian, is_vegan, sort_order
from (values
  ('Beef Wellington', 'Beef fillet, mushroom duxelles, puff pastry', false, false, 0),
  ('Herb-Crusted Salmon', 'Salmon, herb crust, lemon butter', false, false, 1),
  ('Wild Mushroom Risotto', 'Carnaroli rice, wild mushrooms, parmesan', true, false, 2),
  ('Roasted Vegetable Wellington (vegan)', 'Seasonal vegetables, puff pastry', true, true, 3)
) as v(label, description, is_vegetarian, is_vegan, sort_order)
where not exists (
  select 1 from public.meal_options m
  where m.wedding_id = '11111111-1111-1111-1111-111111111111' and m.label = v.label
);

insert into public.dietary_requirements (wedding_id, label, sort_order)
select '11111111-1111-1111-1111-111111111111', label, sort_order
from (values
  ('Vegetarian', 0), ('Vegan', 1), ('Gluten-free', 2),
  ('Halal', 3), ('Nut allergy', 4), ('Dairy-free', 5)
) as v(label, sort_order)
where not exists (
  select 1 from public.dietary_requirements d
  where d.wedding_id = '11111111-1111-1111-1111-111111111111' and d.label = v.label
);

insert into public.accommodation_recommendations (wedding_id, hotel_name, address, website, note, sort_order)
select '11111111-1111-1111-1111-111111111111', hotel_name, address, website, note, sort_order
from (values
  ('The Savoy', 'Strand, London WC2R 0EU', 'https://www.thesavoylondon.com', 'Classic riverside hotel, a short taxi ride from the venue.', 0),
  ('Claridge''s', 'Brook Street, London W1K 4HR', 'https://www.claridges.co.uk', 'Elegant Mayfair stay, close to the venue.', 1),
  ('The Connaught', 'Carlos Place, London W1K 2AL', 'https://www.the-connaught.co.uk', 'Quiet Mayfair address with a much-loved bar.', 2)
) as v(hotel_name, address, website, note, sort_order)
where not exists (
  select 1 from public.accommodation_recommendations a
  where a.wedding_id = '11111111-1111-1111-1111-111111111111' and a.hotel_name = v.hotel_name
);

insert into public.gallery_images (wedding_id, image_url, caption, alt_text, is_demo, sort_order)
select '11111111-1111-1111-1111-111111111111',
  'https://images.unsplash.com/' || image_id || '?q=80&w=1600&auto=format&fit=crop',
  caption, alt_text, true, sort_order
from (values
  ('photo-1519741497674-611481863552', 'The two of us', 'Couple holding hands at their wedding', 0),
  ('photo-1511285560929-80b456fea0bc', 'Just married', 'Newly married couple walking together', 1),
  ('photo-1465495976277-4387d4b0b4c6', 'The rings', 'Wedding rings close up', 2),
  ('photo-1522673607200-164d1b6ce486', 'Together', 'Couple embracing outdoors', 3),
  ('photo-1520854221256-17451cc331bf', 'The bride', 'Bride in a white dress', 4),
  ('photo-1532712938310-34cb3982ef74', 'The venue', 'Elegant wedding venue interior', 5),
  ('photo-1519225421980-715cb0215aed', 'The table', 'Wedding reception table setting', 6),
  ('photo-1469371670807-013ccf25f16a', 'The evening', 'Reception celebration with lights', 7)
) as v(image_id, caption, alt_text, sort_order)
where not exists (
  select 1 from public.gallery_images g
  where g.wedding_id = '11111111-1111-1111-1111-111111111111' and g.caption = v.caption
);

insert into public.faqs (wedding_id, category, question, answer, sort_order)
select '11111111-1111-1111-1111-111111111111', category, question, answer, sort_order
from (values
  ('General', 'What time should we arrive?', 'Please arrive by 2:30pm for a 3:00pm ceremony start. Doors open at 2:00pm.', 0),
  ('General', 'Can I bring a plus-one?', 'Plus-ones are by invitation only — your invitation states exactly who is invited. If you are unsure, please ask us.', 1),
  ('General', 'Are children invited?', 'We love your little ones, but the ceremony and reception are adults-only. Babes in arms are welcome — please let us know in your RSVP.', 2),
  ('Travel', 'Where should we stay?', 'We recommend the hotels listed in the Travel section — all within a short taxi ride of the venue. No prices are guaranteed; please book early.', 3),
  ('Travel', 'Is parking available?', 'The venue has limited valet parking. We recommend public transport or a taxi — the nearest Tube station is a five-minute walk.', 4),
  ('Food', 'Can dietary requirements be accommodated?', 'Yes — please note every dietary requirement and allergy in your RSVP and the kitchen will take care of it.', 5),
  ('Dress code', 'What should I wear?', 'Black tie for the ceremony and reception; smart casual for welcome drinks and the farewell brunch. December in London is cold — bring a warm coat.', 6),
  ('Accessibility', 'Is the venue wheelchair accessible?', 'Yes — step-free access throughout, with an accessible toilet on the ground floor. Tell us in your RSVP if you need anything arranged.', 7)
) as v(category, question, answer, sort_order)
where not exists (
  select 1 from public.faqs f
  where f.wedding_id = '11111111-1111-1111-1111-111111111111' and f.question = v.question
);

-- No seed rows for rsvp_responses, registry_links or guest_uploads:
-- RSVPs arrive from guests; the registry is empty until the couple adds
-- links; uploads arrive from guests after launch.

-- ===========================================================================
-- Table privileges (added 2026-11-28 — the original migration created the
-- tables and RLS policies but never granted table privileges, so even the
-- service_role got Postgres 42501 "permission denied for table
-- rsvp_responses" on the first live RSVP write. RLS policies only filter
-- access for roles that already hold the underlying GRANT.)
--   * service_role: full access on all tables (API routes + admin dashboard).
--   * anon / authenticated: exactly what the RLS policies above assume —
--     SELECT on the public-read tables, INSERT + UPDATE on rsvp_responses,
--     INSERT on guest_uploads. No anon SELECT on rsvp_responses (admin only).
-- ===========================================================================
grant all on all tables in schema public to service_role;
grant all on all sequences in schema public to service_role;
grant select on public.weddings, public.wedding_themes, public.venues, public.events, public.meal_options, public.dietary_requirements, public.accommodation_recommendations, public.registry_links, public.gallery_images, public.faqs, public.guest_uploads to anon, authenticated;
grant insert, update on public.rsvp_responses to anon, authenticated;
grant insert on public.guest_uploads to anon, authenticated;
alter default privileges in schema public grant all on tables to service_role;
alter default privileges in schema public grant all on sequences to service_role;
