"use client";
import { useState } from "react";
import { motion, AnimatePresence } from "framer-motion";
import { QRCodeSVG } from "qrcode.react";
import { QrCode, Wallet, Copy, Check, Loader2, ShieldCheck } from "lucide-react";
import { buildUpiLink } from "@/lib/business";
import { useShopSettings } from "@/components/SettingsProvider";

let razorpayScriptPromise = null;
function loadRazorpayScript() {
  if (typeof window === "undefined") return Promise.resolve(false);
  if (window.Razorpay) return Promise.resolve(true);
  if (razorpayScriptPromise) return razorpayScriptPromise;
  razorpayScriptPromise = new Promise((resolve) => {
    const script = document.createElement("script");
    script.src = "https://checkout.razorpay.com/v1/checkout.js";
    script.onload = () => resolve(true);
    script.onerror = () => resolve(false);
    document.body.appendChild(script);
  });
  return razorpayScriptPromise;
}

// taskId + onPaid are optional: when present (the post-submit confirmation
// screen), a real "Pay Now" button appears that collects payment via
// Razorpay and marks the job paid automatically. Without them (the
// pre-submit preview inside the request form, where no task exists yet)
// only the informational QR code is shown.
export default function PaymentSection({ amount, serviceName, method, onMethodChange, taskId, onPaid }) {
  const { settings } = useShopSettings();
  const [copied, setCopied] = useState(false);
  const [paying, setPaying] = useState(false);
  const [payError, setPayError] = useState("");
  const upiLink = buildUpiLink({ upiId: settings.upiId, businessName: settings.name, amount, note: serviceName || settings.name });

  function copyUpi() {
    if (typeof navigator !== "undefined" && navigator.clipboard) {
      navigator.clipboard.writeText(settings.upiId).catch(() => {});
    }
    setCopied(true);
    setTimeout(() => setCopied(false), 1500);
  }

  async function payNow() {
    if (!taskId) return;
    setPaying(true);
    setPayError("");
    try {
      const orderRes = await fetch(`/api/tasks/${taskId}/payment-order`, { method: "POST" });
      const orderData = await orderRes.json().catch(() => ({}));
      if (!orderRes.ok) throw new Error(orderData.error || "Could not start payment.");

      const scriptOk = await loadRazorpayScript();
      if (!scriptOk || !window.Razorpay) throw new Error("Could not load the payment page. Check your internet connection.");

      const rzp = new window.Razorpay({
        key: orderData.keyId,
        amount: orderData.amount,
        currency: orderData.currency,
        order_id: orderData.orderId,
        name: settings.name,
        description: serviceName || "Payment",
        theme: { color: "#B9832A" },
        modal: {
          ondismiss: () => setPaying(false),
        },
        handler: async (response) => {
          try {
            const verifyRes = await fetch(`/api/tasks/${taskId}/verify-payment`, {
              method: "POST",
              headers: { "Content-Type": "application/json" },
              body: JSON.stringify(response),
            });
            const verifyData = await verifyRes.json().catch(() => ({}));
            if (!verifyRes.ok) throw new Error(verifyData.error || "Could not confirm payment.");
            onPaid?.(verifyData.task);
          } catch (err) {
            setPayError(`Payment went through, but we couldn't confirm it automatically: ${err.message}. Please show your payment confirmation at the counter.`);
          } finally {
            setPaying(false);
          }
        },
      });
      rzp.on("payment.failed", () => {
        setPayError("Payment failed or was cancelled. You can try again, or pay at the counter.");
        setPaying(false);
      });
      rzp.open();
    } catch (err) {
      setPayError(err.message);
      setPaying(false);
    }
  }

  return (
    <div>
      <div style={{ fontSize: 12, fontWeight: 600, color: "var(--nnc-ink-soft)", marginBottom: 8 }}>Payment method</div>
      <div style={{ display: "flex", gap: 8, marginBottom: 10 }}>
        <MethodButton active={method === "upi"} onClick={() => onMethodChange("upi")} icon={<QrCode size={14} />} label="Pay by UPI" />
        <MethodButton active={method === "counter"} onClick={() => onMethodChange("counter")} icon={<Wallet size={14} />} label="Pay at Counter" />
      </div>

      <AnimatePresence initial={false} mode="wait">
        {method === "upi" ? (
          <motion.div
            key="upi"
            initial={{ opacity: 0, height: 0 }}
            animate={{ opacity: 1, height: "auto" }}
            exit={{ opacity: 0, height: 0 }}
            transition={{ duration: 0.2 }}
            style={{ overflow: "hidden" }}
          >
            <div style={{ background: "#fff", border: "1px solid var(--nnc-line)", borderRadius: 10, padding: 16, textAlign: "center" }}>
              {taskId && settings.razorpayEnabled ? (
                <>
                  <button
                    type="button"
                    onClick={payNow}
                    disabled={paying}
                    className="nnc-focus"
                    style={{
                      width: "100%",
                      display: "flex",
                      alignItems: "center",
                      justifyContent: "center",
                      gap: 8,
                      background: "var(--nnc-gold)",
                      color: "var(--nnc-ink)",
                      border: "none",
                      borderRadius: 8,
                      padding: "14px 16px",
                      fontSize: 15,
                      fontWeight: 700,
                      cursor: paying ? "default" : "pointer",
                      opacity: paying ? 0.7 : 1,
                    }}
                  >
                    {paying ? <Loader2 size={16} className="animate-spin" /> : <ShieldCheck size={16} />}
                    {paying ? "Opening payment..." : `Pay ₹${amount} Now`}
                  </button>
                  {payError && (
                    <div style={{ fontSize: 12, color: "var(--nnc-stamp)", marginTop: 12, lineHeight: 1.5 }}>{payError}</div>
                  )}
                  <div style={{ fontSize: 11.5, color: "var(--nnc-muted)", marginTop: 12, lineHeight: 1.5 }}>
                    Pay via any UPI app, card, or netbanking. Your job is marked paid automatically the
                    moment payment completes — no need to show anything at the counter.
                  </div>
                </>
              ) : taskId ? (
                // Post-submit fallback — Razorpay isn't configured, so show the
                // manual QR/UPI-ID so the customer can still pay before pickup.
                <>
                  <div style={{ display: "inline-block", padding: 10, background: "#fff", borderRadius: 8 }}>
                    <QRCodeSVG value={upiLink} size={148} bgColor="#ffffff" fgColor="#22262B" level="M" />
                  </div>
                  <div className="font-mono" style={{ marginTop: 10, fontSize: 13.5, fontWeight: 700 }}>
                    {settings.upiId}
                  </div>
                  {amount > 0 && (
                    <div className="font-mono" style={{ fontSize: 14, color: "var(--nnc-seal)", fontWeight: 700, marginTop: 2 }}>
                      ₹{amount}
                    </div>
                  )}
                  <button
                    type="button"
                    onClick={copyUpi}
                    className="nnc-focus"
                    style={{
                      marginTop: 10,
                      display: "inline-flex",
                      alignItems: "center",
                      gap: 6,
                      background: "none",
                      border: "1px solid var(--nnc-line)",
                      borderRadius: 7,
                      padding: "5px 12px",
                      fontSize: 12,
                      cursor: "pointer",
                      color: "var(--nnc-ink-soft)",
                    }}
                  >
                    {copied ? <Check size={12} /> : <Copy size={12} />} {copied ? "Copied" : "Copy UPI ID"}
                  </button>
                  <div style={{ fontSize: 11.5, color: "var(--nnc-muted)", marginTop: 10, lineHeight: 1.5 }}>
                    Scan with any UPI app (GPay, PhonePe, Paytm, BHIM) or use the ID above. Show your payment
                    confirmation at the counter when you collect your item — otherwise you can simply pay at
                    the counter directly.
                  </div>
                </>
              ) : (
                // Pre-submit preview — no job exists yet, so there's nothing to
                // scan or pay yet. No QR, no UPI ID shown here.
                <div style={{ padding: "8px 4px" }}>
                  <ShieldCheck size={20} style={{ color: "var(--nnc-muted)", marginBottom: 6 }} />
                  {amount > 0 && (
                    <div className="font-mono" style={{ fontSize: 15, color: "var(--nnc-seal)", fontWeight: 700, marginBottom: 4 }}>
                      ₹{amount}
                    </div>
                  )}
                  <div style={{ fontSize: 12, color: "var(--nnc-muted)", lineHeight: 1.5 }}>
                    You&apos;ll get a secure payment link (UPI/cards/netbanking) right after you submit your request.
                  </div>
                </div>
              )}
            </div>
          </motion.div>
        ) : (
          <motion.div
            key="counter"
            initial={{ opacity: 0, height: 0 }}
            animate={{ opacity: 1, height: "auto" }}
            exit={{ opacity: 0, height: 0 }}
            transition={{ duration: 0.2 }}
            style={{ overflow: "hidden" }}
          >
            <div style={{ fontSize: 12.5, color: "var(--nnc-ink-soft)", background: "var(--nnc-card)", border: "1px dashed var(--nnc-line)", borderRadius: 10, padding: "10px 14px" }}>
              You can pay by cash or UPI directly at the counter when you visit.
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}

function MethodButton({ active, onClick, icon, label }) {
  return (
    <button
      type="button"
      onClick={onClick}
      className="nnc-focus"
      style={{
        flex: 1,
        display: "flex",
        alignItems: "center",
        justifyContent: "center",
        gap: 6,
        border: `1px solid ${active ? "var(--nnc-ink)" : "var(--nnc-line)"}`,
        background: active ? "var(--nnc-ink)" : "transparent",
        color: active ? "var(--nnc-card)" : "var(--nnc-ink-soft)",
        borderRadius: 8,
        padding: "8px 10px",
        fontSize: 12.5,
        fontWeight: 700,
        cursor: "pointer",
        transition: "all 0.15s ease",
      }}
    >
      {icon} {label}
    </button>
  );
}