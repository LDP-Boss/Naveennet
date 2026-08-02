import { NextResponse } from "next/server";
import { supabaseAdmin } from "@/lib/supabaseAdmin";
import { isAdminAuthed } from "@/lib/requireAdmin";

// Never let Next.js statically cache this route — data must always be fresh.
export const dynamic = "force-dynamic";
export const revalidate = 0;

export async function POST(request) {
  if (!isAdminAuthed()) {
    return NextResponse.json({ error: "Not logged in." }, { status: 401 });
  }
  try {
    const body = await request.json();
    if (!body.endpoint) {
      return NextResponse.json({ error: "Missing endpoint." }, { status: 400 });
    }
    const { error } = await supabaseAdmin().from("push_subscriptions").delete().eq("endpoint", body.endpoint);
    if (error) throw error;
    return NextResponse.json({ ok: true });
  } catch (err) {
    return NextResponse.json({ error: err.message }, { status: 500 });
  }
}
