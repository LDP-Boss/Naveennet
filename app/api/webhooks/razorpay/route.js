import { NextResponse } from "next/server";
import { supabaseAdmin } from "@/lib/supabaseAdmin";
import { verifyWebhookSignature } from "@/lib/razorpay";
import { sendPushToOwners } from "@/lib/push";

// Never let Next.js statically cache this route — data must always be fresh.
export const dynamic = "force-dynamic";
export const revalidate = 0;

export async function POST(request) {
  // Signature is computed over the exact raw bytes Razorpay sent, so we
  // must read the body as text first — request.json() would re-serialize
  // it and break the signature check.
  const rawBody = await request.text();
  const signature = request.headers.get("x-razorpay-signature");

  if (!verifyWebhookSignature({ rawBody, signature })) {
    return NextResponse.json({ error: "Invalid signature." }, { status: 400 });
  }

  let event;
  try {
    event = JSON.parse(rawBody);
  } catch {
    return NextResponse.json({ error: "Invalid payload." }, { status: 400 });
  }

  try {
    if (event.event === "payment.captured" || event.event === "order.paid") {
      const payment = event.payload?.payment?.entity;
      const orderId = payment?.order_id || event.payload?.order?.entity?.id;
      if (!orderId) return NextResponse.json({ ok: true }); // nothing to do, but not an error

      const { data: task, error: fetchErr } = await supabaseAdmin()
        .from("tasks")
        .select("*")
        .eq("razorpay_order_id", orderId)
        .maybeSingle();
      if (fetchErr) throw fetchErr;
      if (!task) return NextResponse.json({ ok: true }); // order not linked to a task we know

      // Idempotent — the client-side verify-payment call may have already
      // marked this paid; a duplicate webhook delivery must not re-notify.
      if (task.payment_status !== "paid") {
        const { error: updateErr } = await supabaseAdmin()
          .from("tasks")
          .update({
            payment_status: "paid",
            payment_method: "upi",
            razorpay_payment_id: payment?.id || task.razorpay_payment_id,
          })
          .eq("id", task.id);
        if (updateErr) throw updateErr;

        sendPushToOwners({
          title: "Payment received",
          body: `${task.token} — ₹${task.payment_amount} paid via UPI`,
          url: "/admin",
        }).catch(() => {});
      }
    }

    return NextResponse.json({ ok: true });
  } catch (err) {
    // Razorpay retries on non-2xx, which is what we want if our own DB
    // write failed transiently — so surface a 500 here deliberately.
    return NextResponse.json({ error: err.message }, { status: 500 });
  }
}
