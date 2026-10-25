-- Naveen Net Center additive migration (safe for the existing live database)
-- Run this in Supabase SQL Editor. Do NOT rerun the full supabase/schema.sql on a live database.

alter table public.tasks
  add column if not exists customer_hidden boolean not null default false;

alter table public.tasks
  add column if not exists denial_reason text;
