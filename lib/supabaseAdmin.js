import { createClient } from "@supabase/supabase-js";

// IMPORTANT: this uses the SERVICE ROLE key and must only ever be
// imported from server-side code (API routes / route handlers).
// Never import this file from a "use client" component.
let client = null;

export function supabaseAdmin() {
  if (client) return client;
  const url = process.env.SUPABASE_URL;
  const key = process.env.SUPABASE_SERVICE_ROLE_KEY;
  if (!url || !key) {
    throw new Error(
      "Missing SUPABASE_URL or SUPABASE_SERVICE_ROLE_KEY environment variables."
    );
  }
  client = createClient(url, key, { auth: { persistSession: false } });
  return client;
}
