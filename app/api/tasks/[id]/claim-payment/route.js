import { NextResponse } from "next/server";
import { supabaseAdmin } from "@/lib/supabaseAdmin";
import { sendPushToOwners } from "@/lib/push";

export const dynamic = "force-dynamic";
export const revalidate = 0;

// Customers can request verification, but cannot mark a payment as paid.
export async function POST(request, { params }) {
  try {
    const sb = supabaseAdmin();
    const { data: task, error: fetchErr } = await sb
      .from("tasks")
      .select("*")
      .eq("id", params.id)
      .maybeSingle();

    if (fetchErr) throw fetchErr;
    if (!task) return NextResponse.json({ error: "Request not found." }, { status: 404 });
    if (task.payment_status === "paid") {
      return NextResponse.json({ error: "This request is already marked as paid." }, { status: 400 });
    }
    if (task.payment_method !== "upi" || Number(task.payment_amount) <= 0) {
      return NextResponse.json({ error: "This request does not have an online UPI payment due." }, { status: 400 });
    }
    if (task.payment_claimed_at) {
      return NextResponse.json({ task, message: "Payment verification has already been requested." });
    }

    const { data: updated, error: updateErr } = await sb
      .from("tasks")
      .update({ payment_claimed_at: new Date().toISOString() })
      .eq("id", task.id)
      .is("payment_claimed_at", null)
      .select()
      .maybeSingle();

    if (updateErr) throw updateErr;
    if (updated) {
      sendPushToOwners({
        title: "UPI payment needs verification",
        body: task.token + " — ₹" + task.payment_amount + " — customer says paid",
        url: "/admin",
      }).catch(() => {});
    }
    return NextResponse.json({ task: updated || task });
  } catch (err) {
    return NextResponse.json({ error: err.message || "Could not request verification." }, { status: 500 });
  }
}
