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
      .eq("customer_hidden", false)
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

    // Short customer-friendly token: name prefix + last four phone digits + service code.
    const nameCode = customerName
      .normalize("NFKD")
      .replace(/[\u0300-\u036f]/g, "")
      .replace(/[^a-zA-Z]/g, "")
      .slice(0, 2)
      .toUpperCase()
      .padEnd(2, "X");
    const phoneDigits = phone.replace(/\D/g, "");
    if (phoneDigits.length < 4) {
      return NextResponse.json({ error: "Please enter a valid phone number." }, { status: 400 });
    }
    const phoneCode = phoneDigits.slice(-4);
    const serviceWords = service.name
      .normalize("NFKD")
      .replace(/[\u0300-\u036f]/g, "")
      .split(/[^a-zA-Z0-9]+/)
      .filter(Boolean);
    const serviceCode = (
      serviceWords.length > 1
        ? serviceWords.map((word) => word[0]).join("")
        : (serviceWords[0] || "JOB").slice(0, 4)
    ).toUpperCase().slice(0, 6) || "JOB";
    const baseToken = `${nameCode}${phoneCode}-${serviceCode}`;

    // Use the database sequence for a unique, increasing order number and
    // append its numeric part to the customer-friendly token.
    const { data: orderLabel, error: orderErr } = await sb.rpc("next_task_token");
    if (orderErr || !orderLabel) throw orderErr || new Error("Could not generate an order number.");
    const orderNumber = String(orderLabel).replace(/^NNC-/i, "");
    let taskToken = `${baseToken}-${orderNumber}`;

    // Keep the token unique even if an older/manual token already uses it.
    const { data: tokenMatch, error: tokenCheckErr } = await sb
      .from("tasks")
      .select("token")
      .eq("token", taskToken)
      .maybeSingle();
    if (tokenCheckErr) throw tokenCheckErr;
    if (tokenMatch) {
      let collisionSuffix = 2;
      const originalToken = taskToken;
      while (true) {
        const { data: collision, error: collisionErr } = await sb
          .from("tasks")
          .select("token")
          .eq("token", `${originalToken}-${collisionSuffix}`)
          .maybeSingle();
        if (collisionErr) throw collisionErr;
        if (!collision) {
          taskToken = `${originalToken}-${collisionSuffix}`;
          break;
        }
        collisionSuffix += 1;
      }
    }

    const { data: task, error: insertErr } = await sb
      .from("tasks")
      .insert({
        token: taskToken,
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


export async function DELETE(request) {
  try {
    const body = await request.json();
    const taskId = (body.taskId || "").trim();
    const phone = (body.phone || "").replace(/\D/g, "");

    if (!taskId || !phone) {
      return NextResponse.json({ error: "Task and phone number are required." }, { status: 400 });
    }

    const sb = supabaseAdmin();
    const { data: task, error: lookupErr } = await sb
      .from("tasks")
      .select("id, phone, status, customer_hidden")
      .eq("id", taskId)
      .maybeSingle();
    if (lookupErr) throw lookupErr;

    // Customers can hide only their own denied/completed requests. The owner keeps the record.
    if (!task || task.phone.replace(/\D/g, "") !== phone) {
      return NextResponse.json({ error: "Request not found for that phone number." }, { status: 404 });
    }
    if (task.customer_hidden) {
      return NextResponse.json({ ok: true });
    }
    if (task.status !== "denied" && task.status !== "completed") {
      return NextResponse.json({ error: "Only denied or completed requests can be hidden." }, { status: 403 });
    }

    const { error: hideErr } = await sb.from("tasks").update({ customer_hidden: true }).eq("id", taskId);
    if (hideErr) throw hideErr;
    return NextResponse.json({ ok: true });
  } catch (err) {
    return NextResponse.json({ error: err.message || "Could not delete the request." }, { status: 500 });
  }
}
