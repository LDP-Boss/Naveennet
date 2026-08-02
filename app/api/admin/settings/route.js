import { NextResponse } from "next/server";
import { supabaseAdmin } from "@/lib/supabaseAdmin";
import { isAdminAuthed } from "@/lib/requireAdmin";
import { THEMES } from "@/lib/themes";

// Never let Next.js statically cache this route — data must always be fresh.
export const dynamic = "force-dynamic";
export const revalidate = 0;


const VALID_THEME_IDS = new Set(THEMES.map((t) => t.id));

export async function GET() {
  if (!isAdminAuthed()) {
    return NextResponse.json({ error: "Not logged in." }, { status: 401 });
  }
  try {
    const { data, error } = await supabaseAdmin()
      .from("settings")
      .select("*")
      .eq("id", 1)
      .maybeSingle();
    if (error) throw error;
    return NextResponse.json({ settings: data });
  } catch (err) {
    return NextResponse.json({ error: err.message }, { status: 500 });
  }
}

export async function PATCH(request) {
  if (!isAdminAuthed()) {
    return NextResponse.json({ error: "Not logged in." }, { status: 401 });
  }
  try {
    const body = await request.json();
    const patch = {};

    if (body.businessName !== undefined) patch.business_name = String(body.businessName).trim();
    if (body.address !== undefined) patch.address = String(body.address).trim();
    if (body.phone !== undefined) patch.phone = String(body.phone).trim();
    if (body.whatsappNumber !== undefined)
      patch.whatsapp_number = String(body.whatsappNumber).replace(/[^0-9]/g, "");
    if (body.email !== undefined) patch.email = String(body.email).trim();
    if (body.upiId !== undefined) patch.upi_id = String(body.upiId).trim();
    if (body.theme !== undefined) {
      if (!VALID_THEME_IDS.has(body.theme)) {
        return NextResponse.json({ error: "Unknown theme." }, { status: 400 });
      }
      patch.theme = body.theme;
    }

    if (patch.business_name === "") {
      return NextResponse.json({ error: "Business name can't be empty." }, { status: 400 });
    }

    if (Object.keys(patch).length === 0) {
      return NextResponse.json({ error: "Nothing to update." }, { status: 400 });
    }

    // Upsert so this also works the very first time, before the singleton
    // row exists yet (e.g. an older DB migrated with migration_settings.sql).
    const { data, error } = await supabaseAdmin()
      .from("settings")
      .upsert({ id: 1, ...patch }, { onConflict: "id" })
      .select()
      .single();

    if (error) throw error;
    return NextResponse.json({ settings: data });
  } catch (err) {
    return NextResponse.json({ error: err.message }, { status: 500 });
  }
}
