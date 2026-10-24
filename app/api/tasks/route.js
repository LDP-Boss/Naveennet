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

    // Short customer-friendly token: name prefix + last four phone digits + service code.
    const nameCode = customerName
      .normalize("NFKD")
      .replace(/[\\u0300-\\u036f]/g, "")
      .replace(/[^a-zA-Z]/g, "")
      .slice(0, 2)
      .toUpperCase()
      .padEnd(2, "X");
    const phoneDigits = phone.replace(/\\D/g, "");
    if (phoneDigits.length < 4) {
      return NextResponse.json({ error: "Please enter a valid phone number." }, { status: 400 });
    }
    const phoneCode = phoneDigits.slice(-4);
    const serviceWords = service.name
      .normalize("NFKD")
      .replace(/[\\u0300-\\u036f]/g, "")
      .split(/[^a-zA-Z0-9]+/)
      .filter(Boolean);
    const serviceCode = (
      serviceWords.length > 1
        ? serviceWords.map((word) => word[0]).join("")
        : (serviceWords[0] || "JOB").slice(0, 4)
    ).toUpperCase().slice(0, 6) || "JOB";
    const baseToken = `${nameCode}${phoneCode}-${serviceCode}`;
    const { data: matches, error: tokenCheckErr } = await sb
      .from("tasks")
      .select("token")
      .like("token", `${baseToken}%`);
    if (tokenCheckErr) throw tokenCheckErr;
    const usedTokens = new Set((matches || []).map((item) => item.token));
    let taskToken = baseToken;
    if (usedTokens.has(baseToken)) {
      let suffix = 2;
      while (usedTokens.has(`${baseToken}-${suffix}`)) suffix += 1;
      taskToken = `${baseToken}-${suffix}`;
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
