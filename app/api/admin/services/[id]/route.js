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
    // Await params for Next.js App Router compatibility
    const resolvedParams = await params;
    const id = resolvedParams.id;

    const body = await request.json();
    const patch = {};

    if (body.name !== undefined) patch.name = String(body.name).trim();
    if (body.price !== undefined && !isNaN(Number(body.price)))
      patch.price = Number(body.price);
    if (body.onlineEnabled !== undefined)
      patch.online_enabled = !!body.onlineEnabled;
    if (body.description !== undefined)
      patch.description = String(body.description).trim();
    if (body.etaText !== undefined)
      patch.eta_text = String(body.etaText).trim();

    if (Object.keys(patch).length === 0) {
      return NextResponse.json(
        { error: "Nothing to update." },
        { status: 400 }
      );
    }

    const { data, error } = await supabaseAdmin()
      .from("services")
      .update(patch)
      .eq("id", id)
      .select();

    if (error) throw error;

    if (!data || data.length === 0) {
      return NextResponse.json(
        { error: `Service not found. id=${id}` },
        { status: 404 }
      );
    }

    return NextResponse.json({ service: data[0] });

  } catch (err) {
    console.error("PATCH Error:", err);
    return NextResponse.json(
      { error: err.message },
      { status: 500 }
    );
  }
}

export async function DELETE(request, { params }) {
  if (!isAdminAuthed()) {
    return NextResponse.json({ error: "Not logged in." }, { status: 401 });
  }

  try {
    const resolvedParams = await params;
    const id = resolvedParams.id;

    const { error } = await supabaseAdmin()
      .from("services")
      .delete()
      .eq("id", id);

    if (error) throw error;

    return NextResponse.json({ ok: true });

  } catch (err) {
    console.error("DELETE Error:", err);
    return NextResponse.json(
      { error: err.message },
      { status: 500 }
    );
  }
}