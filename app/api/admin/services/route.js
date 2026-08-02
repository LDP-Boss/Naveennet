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
    const { name, price, onlineEnabled, description, etaText } = await request.json();
    if (!name || !name.trim() || price === undefined || isNaN(Number(price))) {
      return NextResponse.json({ error: "Name and a valid price are required." }, { status: 400 });
    }
    const { data, error } = await supabaseAdmin()
      .from("services")
      .insert({
        name: name.trim(),
        price: Number(price),
        online_enabled: onlineEnabled !== false,
        description: (description || "").trim(),
        eta_text: (etaText || "").trim() || "30 mins",
      })
      .select()
      .single();
    if (error) throw error;
    return NextResponse.json({ service: data });
  } catch (err) {
    return NextResponse.json({ error: err.message }, { status: 500 });
  }
}
