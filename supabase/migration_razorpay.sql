-- =============================================================================
-- ADD-ON MIGRATION: Razorpay payment tracking columns on tasks
-- =============================================================================
-- Use this INSTEAD of re-running the full schema.sql if you already have a
-- live project with data you want to keep. Safe to re-run.
-- Run in Supabase -> SQL Editor -> New query -> paste -> Run.
-- =============================================================================

alter table tasks add column if not exists razorpay_order_id text;
alter table tasks add column if not exists razorpay_payment_id text;

create index if not exists tasks_razorpay_order_idx on tasks (razorpay_order_id);

-- Done. Existing rows get NULL for both new columns, which is fine — they
-- just mean "no online gateway payment attached to this job (yet)".
