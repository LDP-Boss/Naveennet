import { NextResponse } from "next/server";
import { supabaseAdmin } from "@/lib/supabaseAdmin";
import { createOrder, isRazorpayConfigured } from "@/lib/razorpay";

// Never let Next.js statically cache this route — data must always be fresh.
export const dynamic = "force-dynamic";
export const revalidate = 0;

export async function POST(request, { params }) {
  if (!isRazorpayConfigured()) {
    return NextResponse.json({ error: "Online payment isn't set up yet." }, { status: 400 });
  }

  try {
    const { data: task, error: fetchErr } = await supabaseAdmin()
      .from("tasks")
      .select("*")
      .eq("id", params.id)
      .maybeSingle();

    if (fetchErr) throw fetchErr;
    if (!task) return NextResponse.json({ error: "Job not found." }, { status: 404 });
    if (task.payment_status === "paid") {
      return NextResponse.json({ error: "This job is already marked as paid." }, { status: 400 });
    }
    if (!task.payment_amount || task.payment_amount <= 0) {
      return NextResponse.json({ error: "This job has no payment amount to collect." }, { status: 400 });
    }

    // Reuse an existing order if one was already created for this task and
    // hasn't been paid yet, instead of creating a fresh one on every retry.
    let orderId = task.razorpay_order_id;
    if (!orderId) {
      const order = await createOrder({
        amountRupees: task.payment_amount,
        receipt: task.token,
        notes: { task_id: task.id, token: task.token, service: task.service },
      });
      orderId = order.id;
      const { error: updateErr } = await supabaseAdmin()
        .from("tasks")
        .update({ razorpay_order_id: orderId })
        .eq("id", task.id);
      if (updateErr) throw updateErr;
    }

    return NextResponse.json({
      orderId,
      amount: Math.round(task.payment_amount * 100),
      currency: "INR",
      keyId: process.env.RAZORPAY_KEY_ID,
    });
  } catch (err) {
    return NextResponse.json({ error: err.message }, { status: 500 });
  }
}
