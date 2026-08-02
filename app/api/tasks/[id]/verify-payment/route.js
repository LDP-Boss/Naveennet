import { NextResponse } from "next/server";
import { supabaseAdmin } from "@/lib/supabaseAdmin";
import { verifyCheckoutSignature } from "@/lib/razorpay";
import { sendPushToOwners } from "@/lib/push";

// Never let Next.js statically cache this route — data must always be fresh.
export const dynamic = "force-dynamic";
export const revalidate = 0;

export async function POST(request, { params }) {
  try {
    const body = await request.json();
    const { razorpay_order_id: orderId, razorpay_payment_id: paymentId, razorpay_signature: signature } = body;

    if (!orderId || !paymentId || !signature) {
      return NextResponse.json({ error: "Missing payment details." }, { status: 400 });
    }

    const valid = verifyCheckoutSignature({ orderId, paymentId, signature });
    if (!valid) {
      return NextResponse.json({ error: "Payment signature could not be verified." }, { status: 400 });
    }

    const { data: task, error: fetchErr } = await supabaseAdmin()
      .from("tasks")
      .select("*")
      .eq("id", params.id)
      .maybeSingle();
    if (fetchErr) throw fetchErr;
    if (!task) return NextResponse.json({ error: "Job not found." }, { status: 404 });
    if (task.razorpay_order_id !== orderId) {
      return NextResponse.json({ error: "Order does not match this job." }, { status: 400 });
    }

    // Idempotent — if the webhook already marked this paid first, this is a
    // harmless no-op rather than a double notification.
    if (task.payment_status !== "paid") {
      const { data: updated, error: updateErr } = await supabaseAdmin()
        .from("tasks")
        .update({ payment_status: "paid", payment_method: "upi", razorpay_payment_id: paymentId })
        .eq("id", task.id)
        .select()
        .single();
      if (updateErr) throw updateErr;

      sendPushToOwners({
        title: "Payment received",
        body: `${task.token} — ₹${task.payment_amount} paid via UPI`,
        url: "/admin",
      }).catch(() => {});

      return NextResponse.json({ task: updated });
    }

    return NextResponse.json({ task });
  } catch (err) {
    return NextResponse.json({ error: err.message }, { status: 500 });
  }
}
