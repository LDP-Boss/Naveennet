import { NextResponse } from "next/server";
import { supabaseAdmin } from "@/lib/supabaseAdmin";
import { isAdminAuthed } from "@/lib/requireAdmin";

// Never let Next.js statically cache this route — data must always be fresh.
export const dynamic = "force-dynamic";
export const revalidate = 0;


export async function PATCH(request, { params }) {
  if (!isAdminAuthed()) {
    return NextResponse.json({ error: "Not logged in." }, { status: 401 });
  }
  try {
    const body = await request.json();
    const patch = {};
    if (body.caption !== undefined) patch.caption = String(body.caption).trim();
    if (body.active !== undefined) patch.active = !!body.active;
    if (body.sortOrder !== undefined && !isNaN(Number(body.sortOrder))) patch.sort_order = Number(body.sortOrder);

    if (Object.keys(patch).length === 0) {
      return NextResponse.json({ error: "Nothing to update." }, { status: 400 });
    }

    const { data, error } = await supabaseAdmin()
      .from("pamphlets")
      .update(patch)
      .eq("id", params.id)
      .select()
      .single();
    if (error) throw error;
    return NextResponse.json({ pamphlet: data });
  } catch (err) {
    return NextResponse.json({ error: err.message }, { status: 500 });
  }
}

export async function DELETE(request, { params }) {
  if (!isAdminAuthed()) {
    return NextResponse.json({ error: "Not logged in." }, { status: 401 });
  }
  try {
    const sb = supabaseAdmin();
    const { data: existing } = await sb.from("pamphlets").select("storage_path").eq("id", params.id).single();
    const { error } = await sb.from("pamphlets").delete().eq("id", params.id);
    if (error) throw error;
    if (existing?.storage_path) {
      await sb.storage.from("pamphlets").remove([existing.storage_path]);
    }
    return NextResponse.json({ ok: true });
  } catch (err) {
    return NextResponse.json({ error: err.message }, { status: 500 });
  }
}
