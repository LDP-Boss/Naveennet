import { NextResponse } from "next/server";
import bcrypt from "bcryptjs";
import { supabaseAdmin } from "@/lib/supabaseAdmin";
import { createSessionToken, SESSION_COOKIE } from "@/lib/session";

// Never let Next.js statically cache this route — data must always be fresh.
export const dynamic = "force-dynamic";
export const revalidate = 0;


export async function POST(request) {
  try {
    const { password } = await request.json();
    if (!password || password.length < 6) {
      return NextResponse.json({ error: "Password must be at least 6 characters." }, { status: 400 });
    }

    const sb = supabaseAdmin();
    const { data: existing, error: fetchErr } = await sb
      .from("admin_auth")
      .select("password_hash")
      .eq("id", 1)
      .single();
    if (fetchErr) throw fetchErr;

    if (existing?.password_hash) {
      return NextResponse.json(
        { error: "An owner password is already set. Please log in instead." },
        { status: 400 }
      );
    }

    const hash = await bcrypt.hash(password, 10);
    const { error: updateErr } = await sb
      .from("admin_auth")
      .update({ password_hash: hash })
      .eq("id", 1);
    if (updateErr) throw updateErr;

    const res = NextResponse.json({ ok: true });
    res.cookies.set(SESSION_COOKIE, createSessionToken(), {
      httpOnly: true,
      sameSite: "lax",
      secure: process.env.NODE_ENV === "production",
      path: "/",
      maxAge: 60 * 60 * 24 * 30,
    });
    return res;
  } catch (err) {
    return NextResponse.json({ error: err.message }, { status: 500 });
  }
}
