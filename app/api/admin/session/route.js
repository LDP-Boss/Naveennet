import { NextResponse } from "next/server";
import { supabaseAdmin } from "@/lib/supabaseAdmin";
import { isAdminAuthed } from "@/lib/requireAdmin";

// Never let Next.js statically cache this route — data must always be fresh.
export const dynamic = "force-dynamic";
export const revalidate = 0;


export async function GET() {
  try {
    const { data, error } = await supabaseAdmin()
      .from("admin_auth")
      .select("password_hash")
      .eq("id", 1)
      .single();
    if (error) throw error;
    const needsSetup = !data?.password_hash;
    return NextResponse.json({ needsSetup, loggedIn: needsSetup ? false : isAdminAuthed() });
  } catch (err) {
    return NextResponse.json({ error: err.message }, { status: 500 });
  }
}
