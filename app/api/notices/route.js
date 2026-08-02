import { NextResponse } from "next/server";
import { supabaseAdmin } from "@/lib/supabaseAdmin";

// Never let Next.js statically cache this route — data must always be fresh.
export const dynamic = "force-dynamic";
export const revalidate = 0;


// Public: active notices/documents shown on the homepage notice board.
export async function GET() {
  try {
    const { data, error } = await supabaseAdmin()
      .from("notices")
      .select("*")
      .eq("active", true)
      .order("created_at", { ascending: false });
    if (error) throw error;
    return NextResponse.json({ notices: data });
  } catch (err) {
    return NextResponse.json({ error: err.message }, { status: 500 });
  }
}
