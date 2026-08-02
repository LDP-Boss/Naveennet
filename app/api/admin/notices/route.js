import { NextResponse } from "next/server";
import { supabaseAdmin } from "@/lib/supabaseAdmin";
import { isAdminAuthed } from "@/lib/requireAdmin";

// Never let Next.js statically cache this route — data must always be fresh.
export const dynamic = "force-dynamic";
export const revalidate = 0;


const MAX_BYTES = 15 * 1024 * 1024; // 15MB
const ALLOWED_TYPES = [
  "application/pdf",
  "application/msword",
  "application/vnd.openxmlformats-officedocument.wordprocessingml.document",
  "image/jpeg",
  "image/png",
  "image/webp",
];

export async function GET() {
  if (!isAdminAuthed()) {
    return NextResponse.json({ error: "Not logged in." }, { status: 401 });
  }
  try {
    const { data, error } = await supabaseAdmin()
      .from("notices")
      .select("*")
      .order("created_at", { ascending: false });
    if (error) throw error;
    return NextResponse.json({ notices: data });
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
    const title = (form.get("title") || "").toString().trim();

    if (!title) {
      return NextResponse.json({ error: "A title is required." }, { status: 400 });
    }
    if (!file || typeof file === "string") {
      return NextResponse.json({ error: "A PDF or document file is required." }, { status: 400 });
    }
    if (!ALLOWED_TYPES.includes(file.type)) {
      return NextResponse.json(
        { error: "Please upload a PDF, Word document, or image (JPG/PNG)." },
        { status: 400 }
      );
    }
    if (file.size > MAX_BYTES) {
      return NextResponse.json({ error: "File is too large (max 15MB)." }, { status: 400 });
    }

    const sb = supabaseAdmin();
    const ext = (file.name.split(".").pop() || "pdf").toLowerCase().replace(/[^a-z0-9]/g, "") || "pdf";
    const path = `${Date.now()}-${Math.random().toString(36).slice(2, 8)}.${ext}`;
    const buffer = Buffer.from(await file.arrayBuffer());

    const { error: upErr } = await sb.storage.from("notices").upload(path, buffer, {
      contentType: file.type,
      upsert: false,
    });
    if (upErr) throw upErr;

    const { data: pub } = sb.storage.from("notices").getPublicUrl(path);

    const { data, error } = await sb
      .from("notices")
      .insert({
        title,
        file_url: pub.publicUrl,
        storage_path: path,
        file_name: file.name || path,
        file_type: file.type,
      })
      .select()
      .single();
    if (error) throw error;

    return NextResponse.json({ notice: data });
  } catch (err) {
    return NextResponse.json({ error: err.message }, { status: 500 });
  }
}
