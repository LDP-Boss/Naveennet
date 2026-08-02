import crypto from "crypto";
import Razorpay from "razorpay";

let client = null;

// Returns null (not an error) if keys aren't set up yet, so every caller
// can gracefully fall back to "gateway not configured" instead of crashing.
export function getRazorpayClient() {
  const keyId = process.env.RAZORPAY_KEY_ID;
  const keySecret = process.env.RAZORPAY_KEY_SECRET;
  if (!keyId || !keySecret) return null;
  if (!client) {
    client = new Razorpay({ key_id: keyId, key_secret: keySecret });
  }
  return client;
}

export function isRazorpayConfigured() {
  return !!(process.env.RAZORPAY_KEY_ID && process.env.RAZORPAY_KEY_SECRET);
}

// amountRupees: a plain rupee amount like 25 or 25.5 — Razorpay wants paise.
export async function createOrder({ amountRupees, receipt, notes }) {
  const rzp = getRazorpayClient();
  if (!rzp) throw new Error("Razorpay is not configured on this server.");
  const amountPaise = Math.round(Number(amountRupees) * 100);
  if (!amountPaise || amountPaise <= 0) {
    throw new Error("Payment amount must be greater than zero.");
  }
  return rzp.orders.create({
    amount: amountPaise,
    currency: "INR",
    receipt,
    notes,
  });
}

// Verifies the signature Razorpay Checkout hands back to the browser after
// a successful payment (HMAC-SHA256 of "order_id|payment_id" using the key
// secret). This is the fast, client-side confirmation path.
export function verifyCheckoutSignature({ orderId, paymentId, signature }) {
  const keySecret = process.env.RAZORPAY_KEY_SECRET;
  if (!keySecret) return false;
  const expected = crypto
    .createHmac("sha256", keySecret)
    .update(`${orderId}|${paymentId}`)
    .digest("hex");
  try {
    return crypto.timingSafeEqual(Buffer.from(expected), Buffer.from(signature));
  } catch {
    return false;
  }
}

// Verifies the signature Razorpay sends in the `X-Razorpay-Signature`
// header on webhook calls (HMAC-SHA256 of the raw request body using the
// separate webhook secret). This is the authoritative, server-to-server
// confirmation path — used even if the customer closes their browser
// before the client-side handler above ever runs.
export function verifyWebhookSignature({ rawBody, signature }) {
  const webhookSecret = process.env.RAZORPAY_WEBHOOK_SECRET;
  if (!webhookSecret || !signature) return false;
  const expected = crypto.createHmac("sha256", webhookSecret).update(rawBody).digest("hex");
  try {
    return crypto.timingSafeEqual(Buffer.from(expected), Buffer.from(signature));
  } catch {
    return false;
  }
}
