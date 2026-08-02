import { NextResponse } from "next/server";
import { supabaseAdmin } from "@/lib/supabaseAdmin";
import { DEFAULT_THEME_ID } from "@/lib/themes";
import { BUSINESS } from "@/lib/business";
import { isRazorpayConfigured } from "@/lib/razorpay";

// Never let Next.js statically cache this route — data must always be fresh.
export const dynamic = "force-dynamic";
export const revalidate = 0;


const FALLBACK_ROW = {
  business_name: BUSINESS.name,
  address: BUSINESS.address,
  phone: BUSINESS.phone,
  whatsapp_number: BUSINESS.whatsappNumber,
  email: BUSINESS.email,
  upi_id: BUSINESS.upiId,
  theme: DEFAULT_THEME_ID,
};

export async function GET() {
  const razorpayEnabled = isRazorpayConfigured();
  try {
    const { data, error } = await supabaseAdmin()
      .from("settings")
      .select("*")
      .eq("id", 1)
      .maybeSingle();
    if (error) throw error;
    return NextResponse.json({ settings: { ...(data || FALLBACK_ROW), razorpay_enabled: razorpayEnabled } });
  } catch (err) {
    // Never break the storefront just because settings couldn't be read —
    // fall back to the env-based defaults instead of erroring out.
    return NextResponse.json({ settings: { ...FALLBACK_ROW, razorpay_enabled: razorpayEnabled }, warning: err.message });
  }
}
