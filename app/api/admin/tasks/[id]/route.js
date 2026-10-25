import { NextResponse } from "next/server";
import { supabaseAdmin } from "@/lib/supabaseAdmin";
import { isAdminAuthed } from "@/lib/requireAdmin";

// Never let Next.js statically cache this route — data must always be fresh.
export const dynamic = "force-dynamic";
export const revalidate = 0;


const VALID_STATUSES = ["pending", "accepted", "denied", "completed"];
const VALID_PAYMENT_STATUSES = ["unpaid", "paid"];

export async function PATCH(request, { params }) {
  if (!isAdminAuthed()) {
    return NextResponse.json({ error: "Not logged in." }, { status: 401 });
  }
  try {
    const body = await request.json();
    const patch = {};

    if (body.status !== undefined) {
      if (!VALID_STATUSES.includes(body.status)) {
        return NextResponse.json({ error: "Invalid status." }, { status: 400 });
      }
      patch.status = body.status;
      if (body.status === "denied") {
        const denialReason = typeof body.denialReason === "string" ? body.denialReason.trim() : "";
        if (!denialReason) {
          return NextResponse.json({ error: "Please enter a reason before denying this request." }, { status: 400 });
        }
        if (denialReason.length > 500) {
          return NextResponse.json({ error: "Denial reason must be 500 characters or fewer." }, { status: 400 });
        }
        patch.denial_reason = denialReason;
      } else if (body.status === "pending" || body.status === "accepted" || body.status === "completed") {
        patch.denial_reason = null;
      }
    }

    if (body.paymentStatus !== undefined) {
      if (!VALID_PAYMENT_STATUSES.includes(body.paymentStatus)) {
        return NextResponse.json({ error: "Invalid payment status." }, { status: 400 });
      }
      patch.payment_status = body.paymentStatus;
      // If the owner confirms payment was not received, clear the customer's unverified claim.
      if (body.paymentStatus === "unpaid") patch.payment_claimed_at = null;
    }

    if (Object.keys(patch).length === 0) {
      return NextResponse.json({ error: "Nothing to update." }, { status: 400 });
    }

    const { data, error } = await supabaseAdmin()
      .from("tasks")
      .update(patch)
      .eq("id", params.id)
      .select()
      .single();
    if (error) throw error;
    return NextResponse.json({ task: data });
  } catch (err) {
    return NextResponse.json({ error: err.message }, { status: 500 });
  }
}

export async function DELETE(request, { params }) {
  if (!isAdminAuthed()) {
    return NextResponse.json({ error: "Not logged in." }, { status: 401 });
  }
  try {
    const { error } = await supabaseAdmin().from("tasks").delete().eq("id", params.id);
    if (error) throw error;
    return NextResponse.json({ ok: true });
  } catch (err) {
    return NextResponse.json({ error: err.message }, { status: 500 });
  }
}
