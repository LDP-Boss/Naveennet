-- =============================================================================
-- NAVEEN NET CENTER — DATABASE V2
-- =============================================================================
-- Run this ENTIRE file once in the Supabase SQL Editor of your project:
--   Project → SQL Editor → New query → paste this whole file → Run.
--
-- This is a full, clean schema (not a patch). It safely drops any old
-- Naveen Net Center objects first, then recreates everything from scratch —
-- tables, indexes, functions, triggers, storage buckets, storage policies,
-- and Row Level Security. Safe to re-run from scratch on a fresh project or
-- to reset an existing one. It ends with a couple of starter services so the
-- homepage isn't empty on first load.
--
-- WARNING: the DROP statements below remove any previous Naveen Net Center
-- tables (V1 or earlier) and their data. Only run this on a fresh Supabase
-- project, or one you intend to fully reset.
-- =============================================================================

create extension if not exists "pgcrypto";

-- -----------------------------------------------------------------------------
-- 0. CLEAN SLATE — drop any previous version of this app's objects
--    (Wrapped with a table-existence check: on a brand-new project none of
--    these tables exist yet, and "drop trigger if exists x on tablename"
--    still errors with "relation tablename does not exist" in that case —
--    IF EXISTS only protects the trigger name, not the table. Checking
--    to_regclass() first makes this safe to run on a fresh project too.)
-- -----------------------------------------------------------------------------
do $$
begin
  if to_regclass('public.services') is not null then
    execute 'drop trigger if exists services_set_updated_at on services';
  end if;
  if to_regclass('public.tasks') is not null then
    execute 'drop trigger if exists tasks_set_updated_at on tasks';
  end if;
  if to_regclass('public.pamphlets') is not null then
    execute 'drop trigger if exists pamphlets_set_updated_at on pamphlets';
  end if;
  if to_regclass('public.notices') is not null then
    execute 'drop trigger if exists notices_set_updated_at on notices';
  end if;
  if to_regclass('public.admin_auth') is not null then
    execute 'drop trigger if exists admin_auth_set_updated_at on admin_auth';
  end if;
  if to_regclass('public.settings') is not null then
    execute 'drop trigger if exists settings_set_updated_at on settings';
  end if;
end $$;

drop table if exists push_subscriptions cascade;
drop table if exists tasks cascade;
drop table if exists services cascade;
drop table if exists pamphlets cascade;
drop table if exists notices cascade;
drop table if exists admin_auth cascade;
drop table if exists settings cascade;

drop function if exists next_task_token();
drop function if exists set_updated_at();
drop sequence if exists task_token_seq;

-- -----------------------------------------------------------------------------
-- 1. SHARED HELPER — auto-maintained updated_at column
-- -----------------------------------------------------------------------------
create function set_updated_at() returns trigger as $$
begin
  new.updated_at = now();
  return new;
end;
$$ language plpgsql;

-- -----------------------------------------------------------------------------
-- 2. SERVICES — price list shown on the homepage & managed by the owner
-- -----------------------------------------------------------------------------
create table services (
  id uuid primary key default gen_random_uuid(),
  name text not null,
  description text not null default '',
  eta_text text not null default '30 mins',
  price numeric not null default 0 check (price >= 0),
  online_enabled boolean not null default true,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create trigger services_set_updated_at
  before update on services
  for each row execute function set_updated_at();

-- -----------------------------------------------------------------------------
-- 3. TASKS — customer job requests + payment info
-- -----------------------------------------------------------------------------
create table tasks (
  id uuid primary key default gen_random_uuid(),
  token text not null unique,
  customer_name text not null,
  phone text not null,
  service text not null,
  details text not null default '',
  denial_reason text,
  customer_hidden boolean not null default false,
  status text not null default 'pending'
    check (status in ('pending', 'accepted', 'denied', 'completed')),
  payment_method text not null default 'counter'
    check (payment_method in ('upi', 'counter')),
  payment_status text not null default 'unpaid'
    check (payment_status in ('unpaid', 'paid')),
  payment_amount numeric not null default 0 check (payment_amount >= 0),
  payment_claimed_at timestamptz,
  razorpay_order_id text,
  razorpay_payment_id text,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create index tasks_phone_idx on tasks (phone);
create index tasks_status_idx on tasks (status);
create index tasks_created_at_idx on tasks (created_at desc);
create index tasks_razorpay_order_idx on tasks (razorpay_order_id);

create trigger tasks_set_updated_at
  before update on tasks
  for each row execute function set_updated_at();

-- -----------------------------------------------------------------------------
-- 4. TOKEN NUMBER GENERATOR — NNC-0001, NNC-0002, ...
-- -----------------------------------------------------------------------------
create sequence task_token_seq start 1;

create function next_task_token() returns text as $$
declare n bigint;
begin
  n := nextval('task_token_seq');
  return 'NNC-' || lpad(n::text, 4, '0');
end;
$$ language plpgsql;

-- -----------------------------------------------------------------------------
-- 5. ADMIN AUTH — single owner row, password set on first login
-- -----------------------------------------------------------------------------
create table admin_auth (
  id int primary key default 1,
  password_hash text,
  updated_at timestamptz not null default now(),
  constraint admin_auth_single_row check (id = 1)
);

create trigger admin_auth_set_updated_at
  before update on admin_auth
  for each row execute function set_updated_at();

insert into admin_auth (id, password_hash) values (1, null);

-- -----------------------------------------------------------------------------
-- 5b. SETTINGS — single owner row: shop details + storefront theme.
--     Editable from Admin -> "Shop & Theme". Changes here are picked up by
--     the public site within seconds via polling (no redeploy needed).
-- -----------------------------------------------------------------------------
create table settings (
  id int primary key default 1,
  business_name text not null default 'NAVEEN NET CENTER',
  address text not null default 'S. Rayavaram Village, S. Rayavaram Mandal, Anakapalli District, Andhra Pradesh - 531060',
  phone text not null default '9703333921',
  whatsapp_number text not null default '919703333921',
  email text not null default '9703333921n@gmail.com',
  upi_id text not null default '9703333921@upi',
  theme text not null default 'classic',
  updated_at timestamptz not null default now(),
  constraint settings_single_row check (id = 1)
);

create trigger settings_set_updated_at
  before update on settings
  for each row execute function set_updated_at();

insert into settings (id) values (1);

-- -----------------------------------------------------------------------------
-- 5c. PUSH SUBSCRIPTIONS — owner devices that get notified of new job
--     requests (installed PWA / browser push). A device is added here when
--     the owner taps "Enable notifications" in Admin. No customer data is
--     ever stored here — only the owner's own devices subscribe.
-- -----------------------------------------------------------------------------
create table push_subscriptions (
  id uuid primary key default gen_random_uuid(),
  endpoint text not null unique,
  p256dh text not null,
  auth text not null,
  label text not null default '',
  created_at timestamptz not null default now()
);

-- -----------------------------------------------------------------------------
-- 6. PAMPHLETS — homepage slideshow images (owner-uploaded)
-- -----------------------------------------------------------------------------
create table pamphlets (
  id uuid primary key default gen_random_uuid(),
  image_url text not null,
  storage_path text not null,
  caption text not null default '',
  sort_order bigint not null default 0,
  active boolean not null default true,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create index pamphlets_active_sort_idx on pamphlets (active, sort_order);

create trigger pamphlets_set_updated_at
  before update on pamphlets
  for each row execute function set_updated_at();

-- -----------------------------------------------------------------------------
-- 7. NOTICES — owner-uploaded documents (PDF / Word / scanned image)
--    Document/file based only — there is no free-text "message" notice type.
-- -----------------------------------------------------------------------------
create table notices (
  id uuid primary key default gen_random_uuid(),
  title text not null,
  file_url text not null,
  storage_path text not null,
  file_name text not null,
  file_type text not null default 'application/pdf',
  active boolean not null default true,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create index notices_active_created_idx on notices (active, created_at desc);

create trigger notices_set_updated_at
  before update on notices
  for each row execute function set_updated_at();

-- -----------------------------------------------------------------------------
-- 8. STORAGE BUCKETS — public read, so uploaded images/docs load directly
--    All uploads/deletes go through our API routes with the service role
--    key. The anon/public key is never used by the app for storage writes.
-- -----------------------------------------------------------------------------
insert into storage.buckets (id, name, public)
values ('pamphlets', 'pamphlets', true)
on conflict (id) do update set public = true;

insert into storage.buckets (id, name, public)
values ('notices', 'notices', true)
on conflict (id) do update set public = true;

-- Explicit, narrow read policies for the two buckets (defense in depth —
-- the buckets are already public via storage.buckets.public = true above,
-- so this step is a nice-to-have, not required for the app to work).
-- No insert/update/delete policies are defined for anon/authenticated, so
-- all writes are only possible via the service role key on the server.
--
-- NOTE: some Supabase projects don't let the SQL Editor's role create
-- policies on storage.objects (it's owned by supabase_storage_admin, not
-- the role the editor runs as) — you'll see "must be owner of table
-- objects". That's wrapped in EXCEPTION handling below so it can never
-- abort the rest of this script; it just prints a notice and moves on.
-- If you see that notice, it's harmless — the buckets are already public
-- from the insert above, so reads work regardless. You can optionally add
-- the same policies later via Supabase Dashboard -> Storage -> Policies.
do $$
begin
  begin
    if not exists (
      select 1 from pg_policies
      where schemaname = 'storage' and tablename = 'objects'
        and policyname = 'Public read access - pamphlets'
    ) then
      create policy "Public read access - pamphlets" on storage.objects
        for select using (bucket_id = 'pamphlets');
    end if;

    if not exists (
      select 1 from pg_policies
      where schemaname = 'storage' and tablename = 'objects'
        and policyname = 'Public read access - notices'
    ) then
      create policy "Public read access - notices" on storage.objects
        for select using (bucket_id = 'notices');
    end if;
  exception when insufficient_privilege then
    raise notice 'Skipped storage.objects policies (no owner privilege on this project) — harmless, buckets are already public.';
  end;
end $$;

-- -----------------------------------------------------------------------------
-- 9. ROW LEVEL SECURITY — locked down by default
--    Every table has RLS enabled with NO policies for anon/authenticated
--    roles. The Next.js app talks to Supabase only from server-side API
--    routes using the SERVICE ROLE key, which bypasses RLS entirely. This
--    means none of this data (customer phone numbers, tasks, the admin
--    password hash) can be read or written directly from a browser.
-- -----------------------------------------------------------------------------
alter table services enable row level security;
alter table tasks enable row level security;
alter table admin_auth enable row level security;
alter table pamphlets enable row level security;
alter table notices enable row level security;
alter table settings enable row level security;
alter table push_subscriptions enable row level security;

-- -----------------------------------------------------------------------------
-- 10. STARTER SERVICES — a few common jobs so the homepage isn't empty
-- -----------------------------------------------------------------------------
insert into services (name, description, eta_text, price, online_enabled) values
  ('Xerox (Black & White) - per page', 'Quick black & white photocopies for documents, forms and notes.', '5 mins', 2, true),
  ('Xerox (Color) - per page', 'Vivid color photocopies for certificates, images and presentations.', '5 mins', 10, true),
  ('Printout (Black & White) - per page', 'Sharp black & white prints from your PDF, Word or photo files.', '5 mins', 5, true),
  ('Printout (Color) - per page', 'High-quality color prints for reports, posters and photos.', '10 mins', 15, true),
  ('Lamination (A4)', 'Protective plastic lamination to keep your documents safe and long-lasting.', '10 mins', 20, true),
  ('Spiral Binding', 'Neat spiral binding for projects, reports and assignments.', '15 mins', 40, false),
  ('Passport Photos (set of 8)', 'Studio-quality passport size photos, 8 prints per set.', '20 mins', 50, false),
  ('Online Form Filling', 'Assisted filling of government and other online application forms.', '30 mins', 30, true),
  ('DTP / Typing - per page', 'Professional typing and desktop publishing for your documents.', '20 mins', 25, true),
  ('PDF to Word Conversion', 'Convert scanned or PDF files into editable Word documents.', '15 mins', 20, true);

-- =============================================================================
-- Done. Tables created: services, tasks, admin_auth, pamphlets, notices, settings, push_subscriptions.
-- Storage buckets created: pamphlets, notices (public read).
-- Next step: Project Settings → API → copy the Project URL and the
-- service_role key into your .env.local (see README.md).
-- =============================================================================
