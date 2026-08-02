-- =============================================================================
-- ADD-ON MIGRATION: settings table (shop details + theme)
-- =============================================================================
-- Use this INSTEAD of re-running the full schema.sql if you already have a
-- live project with services/tasks/pamphlets/notices data you want to keep.
-- Safe to re-run: it only creates things if they don't already exist.
-- Run in Supabase -> SQL Editor -> New query -> paste -> Run.
-- =============================================================================

create table if not exists settings (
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

do $$
begin
  if not exists (
    select 1 from pg_trigger where tgname = 'settings_set_updated_at'
  ) then
    create trigger settings_set_updated_at
      before update on settings
      for each row execute function set_updated_at();
  end if;
end $$;

insert into settings (id) values (1) on conflict (id) do nothing;

alter table settings enable row level security;

-- Done. No policies are added for anon/authenticated — only the server's
-- service-role key can read/write, same as every other table in this app.
