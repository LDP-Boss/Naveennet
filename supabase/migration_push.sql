-- =============================================================================
-- ADD-ON MIGRATION: push_subscriptions table (owner push notifications)
-- =============================================================================
-- Use this INSTEAD of re-running the full schema.sql if you already have a
-- live project with data you want to keep. Safe to re-run.
-- Run in Supabase -> SQL Editor -> New query -> paste -> Run.
-- =============================================================================

create table if not exists push_subscriptions (
  id uuid primary key default gen_random_uuid(),
  endpoint text not null unique,
  p256dh text not null,
  auth text not null,
  label text not null default '',
  created_at timestamptz not null default now()
);

alter table push_subscriptions enable row level security;

-- Done. No policies added — only the server's service-role key can read/write,
-- same as every other table in this app.
