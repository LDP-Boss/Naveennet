import { NextResponse } from "next/server";
import { supabaseAdmin } from "@/lib/supabaseAdmin";
import { isAdminAuthed } from "@/lib/requireAdmin";

// Never let Next.js statically cache this route — data must always be fresh.
export const dynamic = "force-dynamic";
export const revalidate = 0;


const MAX_BYTES = 8 * 1024 * 1024; // 8MB

export async function GET() {
  if (!isAdminAuthed()) {
    return NextResponse.json({ error: "Not logged in." }, { status: 401 });
  }
  try {
    const { data, error } = await supabaseAdmin()
      .from("pamphlets")
      .select("*")
      .order("sort_order", { ascending: true })
      .order("created_at", { ascending: true });
    if (error) throw error;
    return NextResponse.json({ pamphlets: data });
  } catch (err) {
    return NextResponse.json({ error: err.message }, { status: 500 });
  }
}

export async function POST(request) {
  if (!isAdminAuthed()) {
    return NextResponse.json({ error: "Not logged in." }, { status: 401 });
  }
  try {
    const form = await request.formData();
    const file = form.get("file");
    const caption = (form.get("caption") || "").toString().trim();

    if (!file || typeof file === "string") {
      return NextResponse.json({ error: "An image file is required." }, { status: 400 });
    }
    if (!file.type || !file.type.startsWith("image/")) {
      return NextResponse.json({ error: "Please upload an image file (JPG, PNG, WEBP)." }, { status: 400 });
    }
    if (file.size > MAX_BYTES) {
      return NextResponse.json({ error: "Image is too large (max 8MB)." }, { status: 400 });
    }

    const sb = supabaseAdmin();
    const ext = (file.name.split(".").pop() || "jpg").toLowerCase().replace(/[^a-z0-9]/g, "") || "jpg";
    const path = `${Date.now()}-${Math.random().toString(36).slice(2, 8)}.${ext}`;
    const buffer = Buffer.from(await file.arrayBuffer());

    const { error: upErr } = await sb.storage.from("pamphlets").upload(path, buffer, {
      contentType: file.type,
      upsert: false,
    });
    if (upErr) throw upErr;

    const { data: pub } = sb.storage.from("pamphlets").getPublicUrl(path);

    const { data, error } = await sb
      .from("pamphlets")
      .insert({
        image_url: pub.publicUrl,
        storage_path: path,
        caption,
        sort_order: Date.now(),
      })
      .select()
      .single();
    if (error) throw error;

    return NextResponse.json({ pamphlet: data });
  } catch (err) {
    return NextResponse.json({ error: err.message }, { status: 500 });
  }
}
