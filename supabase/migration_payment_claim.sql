-- Add support for customer-submitted manual UPI payment verification requests.
-- Safe for an existing database; no task data is deleted.
alter table public.tasks
  add column if not exists payment_claimed_at timestamptz;
