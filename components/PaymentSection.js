"use client";
import { useState } from "react";
import { motion, AnimatePresence } from "framer-motion";
import { QRCodeSVG } from "qrcode.react";
import { QrCode, Wallet, Copy, Check, Loader2, Smartphone, ShieldCheck } from "lucide-react";
import { buildUpiLink } from "@/lib/business";
import { useShopSettings } from "@/components/SettingsProvider";

export default function PaymentSection({ amount, serviceName, method, onMethodChange, taskId, taskToken, paymentClaimedAt, onPaymentClaimed }) {
  const { settings } = useShopSettings();
  const [copied, setCopied] = useState(false);
  const [claiming, setClaiming] = useState(false);
  const [claimError, setClaimError] = useState("");
  const [claimed, setClaimed] = useState(Boolean(paymentClaimedAt));
  const upiLink = buildUpiLink({
    upiId: settings.upiId,
    businessName: settings.name,
    amount,
    // Keep the recognizable request token first; UPI note fields are commonly limited to ~50 chars.
    note: ((taskToken ? `${taskToken} | ` : "") + (serviceName || settings.name)).slice(0, 50),

  });
  // Keep the QR for scanning, with a separate button to launch a UPI app
  // using the same receiver details and prefilled amount.
  const upiAppLink = upiLink.replace(/^upi:\/\//, "intent://") + "#Intent;scheme=upi;action=android.intent.action.VIEW;category=android.intent.category.BROWSABLE;end";

  async function copyUpi() {
    try {
      await navigator.clipboard.writeText(settings.upiId);
      setCopied(true);
      setTimeout(() => setCopied(false), 1500);
    } catch {
      setClaimError("Couldn't copy the UPI ID. You can select and copy it manually.");
    }
  }

  async function requestVerification() {
    if (!taskId || claimed || claiming) return;
    setClaiming(true);
    setClaimError("");
    try {
      const res = await fetch("/api/tasks/" + taskId + "/claim-payment", { method: "POST" });
      const data = await res.json().catch(() => ({}));
      if (!res.ok) throw new Error(data.error || "Couldn't request payment verification.");
      setClaimed(true);
      onPaymentClaimed?.(data.task);
    } catch (err) {
      setClaimError(err.message || "Couldn't reach the server. Please try again.");
    } finally {
      setClaiming(false);
    }
  }

  const buttonStyle = {
    width: "100%",
    display: "flex",
    alignItems: "center",
    justifyContent: "center",
    gap: 8,
    border: "none",
    borderRadius: 8,
    padding: "13px 16px",
    fontSize: 14,
    fontWeight: 700,
    cursor: "pointer",
  };

  return (
    <div>
      <div style={{ fontSize: 12, fontWeight: 600, color: "var(--nnc-ink-soft)", marginBottom: 8 }}>Payment method</div>
      <div style={{ display: "flex", gap: 8, marginBottom: 10 }}>
        <MethodButton active={method === "upi"} onClick={() => onMethodChange("upi")} icon={<QrCode size={14} />} label="Pay by UPI" />
        <MethodButton active={method === "counter"} onClick={() => onMethodChange("counter")} icon={<Wallet size={14} />} label="Pay at Counter" />
      </div>

      <AnimatePresence initial={false} mode="wait">
        {method === "upi" ? (
          <motion.div key="upi" initial={{ opacity: 0, height: 0 }} animate={{ opacity: 1, height: "auto" }} exit={{ opacity: 0, height: 0 }} transition={{ duration: 0.2 }} style={{ overflow: "hidden" }}>
            <div className="nnc-upi-payment-panel" style={{ background: "#fff", border: "1px solid var(--nnc-line)", borderRadius: 10, padding: 16, textAlign: "center" }}>
              <div className="nnc-upi-qr" style={{ display: "inline-block", padding: 10, background: "#fff", borderRadius: 8 }}>
                <QRCodeSVG value={upiLink} size={148} bgColor="#ffffff" fgColor="#22262B" level="M" />
              </div>
              {amount > 0 && (
                <a href={upiAppLink} className="nnc-focus" style={{ ...buttonStyle, marginTop: 12, background: "var(--nnc-gold)", color: "var(--nnc-ink)", textDecoration: "none", boxSizing: "border-box" }}>
                  <Smartphone size={16} /> Redirect to UPI App — ₹{amount}
                </a>
              )}
              <div className="font-mono" style={{ marginTop: 10, fontSize: 13.5, fontWeight: 700 }}>{settings.upiId}</div>
              {amount > 0 && <div className="font-mono" style={{ fontSize: 14, color: "var(--nnc-seal)", fontWeight: 700, marginTop: 2 }}>₹{amount}</div>}

              <button type="button" onClick={copyUpi} className="nnc-focus" style={{ marginTop: 10, display: "inline-flex", alignItems: "center", gap: 6, background: "none", border: "1px solid var(--nnc-line)", borderRadius: 7, padding: "5px 12px", fontSize: 12, cursor: "pointer", color: "var(--nnc-ink-soft)" }}>
                {copied ? <Check size={12} /> : <Copy size={12} />} {copied ? "Copied" : "Copy UPI ID"}
              </button>

              {taskId && amount > 0 && (
                <div style={{ marginTop: 14, display: "grid", gap: 9 }}>
                  {claimed ? (
                    <div style={{ border: "1px solid var(--nnc-seal)", background: "var(--nnc-seal-soft)", color: "var(--nnc-seal)", borderRadius: 8, padding: "11px 12px", fontSize: 12.5, fontWeight: 700 }}>
                      <Check size={14} style={{ display: "inline", verticalAlign: "middle", marginRight: 5 }} />
                      Verification request sent. Status remains unpaid until the shop confirms the UPI credit.
                    </div>
                  ) : (
                    <button type="button" onClick={requestVerification} disabled={claiming} className="nnc-focus" style={{ ...buttonStyle, background: "var(--nnc-ink)", color: "var(--nnc-card)", opacity: claiming ? 0.7 : 1 }}>
                      {claiming ? <Loader2 size={15} className="animate-spin" /> : <ShieldCheck size={15} />}
                      {claiming ? "Sending request…" : "I've paid — request verification"}
                    </button>
                  )}
                </div>
              )}

              {claimError && <div style={{ fontSize: 12, color: "var(--nnc-stamp)", marginTop: 10, lineHeight: 1.5 }}>{claimError}</div>}
              <div style={{ fontSize: 11.5, color: "var(--nnc-muted)", marginTop: 12, lineHeight: 1.5 }}>
                Open your UPI app and complete the payment. After returning here, tap “I've paid”. Sending a verification request does not mark the payment as paid; it stays unpaid until the shop confirms the actual UPI credit. Cash/pay-at-counter requests remain unpaid until the owner records payment received.
              </div>
            </div>
          </motion.div>
        ) : (
          <motion.div key="counter" initial={{ opacity: 0, height: 0 }} animate={{ opacity: 1, height: "auto" }} exit={{ opacity: 0, height: 0 }} transition={{ duration: 0.2 }} style={{ overflow: "hidden" }}>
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
    <button type="button" onClick={onClick} className="nnc-focus" style={{
      flex: 1, display: "flex", alignItems: "center", justifyContent: "center", gap: 6,
      border: "1px solid " + (active ? "var(--nnc-ink)" : "var(--nnc-line)"),
      background: active ? "var(--nnc-ink)" : "transparent",
      color: active ? "var(--nnc-card)" : "var(--nnc-ink-soft)",
      borderRadius: 8, padding: "8px 10px", fontSize: 12.5, fontWeight: 700,
      cursor: "pointer", transition: "all 0.15s ease",
    }}>
      {icon} {label}
    </button>
  );
}
