import { NextResponse } from "next/server";
import { supabaseAdmin } from "@/lib/supabaseAdmin";
import { sendPushToOwners } from "@/lib/push";

// Never let Next.js statically cache this route — data must always be fresh.
export const dynamic = "force-dynamic";
export const revalidate = 0;


export async function GET(request) {
  const { searchParams } = new URL(request.url);
  const phone = (searchParams.get("phone") || "").trim();
  if (!phone) {
    return NextResponse.json({ error: "Phone number is required." }, { status: 400 });
  }
  try {
    const { data, error } = await supabaseAdmin()
      .from("tasks")
      .select("*")
      .eq("phone", phone)
      .order("created_at", { ascending: false });
    if (error) throw error;
    return NextResponse.json({ tasks: data });
  } catch (err) {
    return NextResponse.json({ error: err.message }, { status: 500 });
  }
}

export async function POST(request) {
  try {
    const body = await request.json();
    const customerName = (body.customerName || "").trim();
    const phone = (body.phone || "").trim();
    const serviceId = body.serviceId;
    const details = (body.details || "").trim();
    const paymentMethod = body.paymentMethod === "upi" ? "upi" : "counter";

    if (!customerName || !phone || !serviceId) {
      return NextResponse.json({ error: "Name, phone, and service are required." }, { status: 400 });
    }

    const sb = supabaseAdmin();

    const { data: service, error: svcErr } = await sb
      .from("services")
      .select("*")
      .eq("id", serviceId)
      .single();
    if (svcErr || !service) {
      return NextResponse.json({ error: "Selected service was not found." }, { status: 400 });
    }
    if (!service.online_enabled) {
      return NextResponse.json(
        { error: "This service isn't available for online requests. Please call or visit the shop." },
        { status: 400 }
      );
    }

    const { data: tokenData, error: tokenErr } = await sb.rpc("next_task_token");
    if (tokenErr) throw tokenErr;

    const { data: task, error: insertErr } = await sb
      .from("tasks")
      .insert({
        token: tokenData,
        customer_name: customerName,
        phone,
        service: service.name,
        details,
        status: "pending",
        payment_method: paymentMethod,
        payment_status: "unpaid",
        payment_amount: service.price || 0,
      })
      .select()
      .single();
    if (insertErr) throw insertErr;

    // Best-effort push to the owner's phone/device — a failure here (no
    // subscriptions yet, VAPID keys not set up, etc.) must never break the
    // customer's request from going through.
    sendPushToOwners({
      title: "New job received",
      body: `${task.token} — ${service.name} — ${customerName}`,
      url: "/admin",
    }).catch(() => {});

    return NextResponse.json({ task });
  } catch (err) {
    return NextResponse.json({ error: err.message }, { status: 500 });
  }
}
