import { NextResponse } from "next/server";
import { supabaseAdmin } from "@/lib/supabaseAdmin";

// Never let Next.js statically cache this route — data must always be fresh.
export const dynamic = "force-dynamic";
export const revalidate = 0;


// Public: active pamphlets shown in the homepage slideshow, in owner-set order.
export async function GET() {
  try {
    const { data, error } = await supabaseAdmin()
      .from("pamphlets")
      .select("*")
      .eq("active", true)
      .order("sort_order", { ascending: true })
      .order("created_at", { ascending: true });
    if (error) throw error;
    return NextResponse.json({ pamphlets: data });
  } catch (err) {
    return NextResponse.json({ error: err.message }, { status: 500 });
  }
}
