"use client";
import { motion } from "framer-motion";
import { Check, X, CheckCircle2, Clock, Trash2, MessageCircle, IndianRupee, QrCode, Wallet } from "lucide-react";
import { buildWhatsAppLink, buildTaskWhatsAppMessage } from "@/lib/business";
import { useShopSettings } from "@/components/SettingsProvider";
import Timeline from "./Timeline";

const STATUS_META = {
  pending: { label: "PENDING", color: "var(--nnc-gold)" },
  accepted: { label: "ACCEPTED", color: "var(--nnc-seal)" },
  completed: { label: "COMPLETED", color: "var(--nnc-seal)" },
  denied: { label: "DENIED", color: "var(--nnc-stamp)" },
};

function fmtTime(ts) {
  try {
    return new Date(ts).toLocaleString("en-IN", { day: "2-digit", month: "short", hour: "2-digit", minute: "2-digit" });
  } catch {
    return "";
  }
}

export default function TaskTicket({ task, adminControls, onUpdateStatus, onUpdatePayment, onDelete, etaText, showTimeline }) {
  const { settings } = useShopSettings();
  const meta = STATUS_META[task.status] || STATUS_META.pending;
  const customerPhoneDigits = (task.phone || "").replace(/\D/g, "");
  const whatsappNumber = adminControls
    ? (customerPhoneDigits.length === 10 ? `91${customerPhoneDigits}` : customerPhoneDigits)
    : settings.whatsappNumber;
  const waLink = buildWhatsAppLink({
    number: whatsappNumber,
    text: buildTaskWhatsAppMessage({
      token: task.token,
      customerName: task.customer_name,
      phone: task.phone,
      service: task.service,
      details: task.details,
    }),
  });

  const paymentMethod = task.payment_method || "counter";
  const paymentStatus = task.payment_status || "unpaid";
  const isPaid = paymentStatus === "paid";
  // A verification claim is meaningful only for UPI; counter/COD stays unpaid
  // until the owner explicitly confirms that payment was received.
  const paymentClaimed = paymentMethod === "upi" && Boolean(task.payment_claimed_at) && !isPaid;

  return (
    <motion.div
      layout
      initial={{ opacity: 0, y: 10, scale: 0.98 }}
      animate={{ opacity: 1, y: 0, scale: 1 }}
      exit={{ opacity: 0, scale: 0.96 }}
      transition={{ duration: 0.22 }}
      className="nnc-ticket"
      style={{ border: "1px solid var(--nnc-line)", borderRadius: 12, padding: "16px 20px", position: "relative", background: "var(--nnc-card)" }}
    >
      <div style={{ display: "flex", justifyContent: "space-between", alignItems: "flex-start", gap: 10, flexWrap: "wrap" }}>
        <div style={{ minWidth: 0 }}>
          <div className="font-mono" style={{ fontSize: 13, fontWeight: 600, color: "var(--nnc-ink-soft)" }}>{task.token}</div>
          <div style={{ fontSize: 15.5, fontWeight: 700, marginTop: 2 }}>{task.service}</div>
          <div style={{ fontSize: 13, color: "var(--nnc-ink-soft)", marginTop: 2 }}>{task.customer_name} · {task.phone}</div>
          {task.details && <div style={{ fontSize: 12.5, color: "var(--nnc-ink-soft)", marginTop: 6, fontStyle: "italic" }}>&quot;{task.details}&quot;</div>}
          {task.status === "denied" && task.denial_reason && (
            <div style={{ marginTop: 10, padding: "9px 11px", borderRadius: 8, border: "1px solid var(--nnc-stamp)", background: "var(--nnc-paper)", color: "var(--nnc-ink)", fontSize: 12.5, lineHeight: 1.5 }}>
              <strong>Reason for denial:</strong> {task.denial_reason}
            </div>
          )}
          <div style={{ fontSize: 11, color: "var(--nnc-muted)", marginTop: 8 }}>Received {fmtTime(task.created_at)}</div>
        </div>
        <motion.span
          key={task.status}
          initial={{ scale: 0.6, opacity: 0 }}
          animate={{ scale: 1, opacity: 1 }}
          transition={{ type: "spring", stiffness: 300, damping: 14 }}
          className="nnc-stamp"
          style={{ color: meta.color, flexShrink: 0 }}
        >
          {meta.label}
        </motion.span>
      </div>

      <div style={{ display: "flex", gap: 6, flexWrap: "wrap", marginTop: 12 }}>
        <span
          style={{
            display: "inline-flex",
            alignItems: "center",
            gap: 5,
            fontSize: 11,
            fontWeight: 700,
            borderRadius: 20,
            padding: "3px 9px",
            color: isPaid ? "var(--nnc-seal)" : "var(--nnc-gold)",
            background: isPaid ? "var(--nnc-seal-soft)" : "var(--nnc-gold-soft)",
          }}
        >
          <IndianRupee size={10} /> {isPaid ? "Paid" : paymentClaimed ? "Verification pending — still unpaid" : paymentMethod === "counter" ? "Unpaid — pay at counter" : "Unpaid"}
          {task.payment_amount > 0 ? ` · ₹${task.payment_amount}` : ""}
        </span>
        <span
          style={{
            display: "inline-flex",
            alignItems: "center",
            gap: 5,
            fontSize: 11,
            fontWeight: 600,
            borderRadius: 20,
            padding: "3px 9px",
            color: "var(--nnc-ink-soft)",
            background: "var(--nnc-paper)",
          }}
        >
          {paymentMethod === "upi" ? <QrCode size={10} /> : <Wallet size={10} />} {paymentMethod === "upi" ? "UPI" : "Pay at counter"}
        </span>
        {etaText && (task.status === "pending" || task.status === "accepted") && (
          <span
            style={{
              display: "inline-flex",
              alignItems: "center",
              gap: 5,
              fontSize: 11,
              fontWeight: 600,
              borderRadius: 20,
              padding: "3px 9px",
              color: "var(--nnc-ink-soft)",
              background: "var(--nnc-paper)",
            }}
          >
            <Clock size={10} /> ~{etaText}
          </span>
        )}
      </div>

      {showTimeline && (
        <div style={{ marginTop: 14 }}>
          <Timeline status={task.status} />
        </div>
      )}

      <div className="nnc-perf" style={{ margin: "14px 0" }} />

      <div style={{ display: "flex", gap: 8, flexWrap: "wrap" }}>
        <a
          href={waLink}
          target="_blank"
          rel="noopener noreferrer"
          className="nnc-focus"
          style={{ ...actionStyle("var(--nnc-seal)", false) }}
        >
          <MessageCircle size={13} /> WhatsApp us
        </a>

        {adminControls && task.status === "pending" && (
          <>
            <button onClick={() => onUpdateStatus(task.id, "accepted")} className="nnc-focus" style={actionStyle("var(--nnc-seal)", false)}>
              <Check size={13} /> Accept
            </button>
            <button onClick={() => onUpdateStatus(task.id, "denied")} className="nnc-focus" style={actionStyle("var(--nnc-stamp)", false)}>
              <X size={13} /> Deny
            </button>
          </>
        )}
        {adminControls && task.status === "accepted" && (
          <button onClick={() => onUpdateStatus(task.id, "completed")} className="nnc-focus" style={actionStyle("var(--nnc-seal)", false)}>
            <CheckCircle2 size={13} /> Mark completed
          </button>
        )}
        {adminControls && (task.status === "denied" || task.status === "completed") && (
          <button onClick={() => onUpdateStatus(task.id, "pending")} className="nnc-focus" style={actionStyle("var(--nnc-gold)", false)}>
            <Clock size={13} /> Reopen
          </button>
        )}
        {adminControls && onUpdatePayment && paymentClaimed && (
          <>
            <button onClick={() => onUpdatePayment(task.id, "paid")} className="nnc-focus" style={actionStyle("var(--nnc-seal)", false)}>
              <CheckCircle2 size={13} /> Payment received
            </button>
            <button onClick={() => onUpdatePayment(task.id, "unpaid")} className="nnc-focus" style={actionStyle("var(--nnc-stamp)", true)}>
              <X size={13} /> Payment not received
            </button>
          </>
        )}
        {adminControls && onUpdatePayment && !paymentClaimed && (
          <button
            onClick={() => onUpdatePayment(task.id, isPaid ? "unpaid" : "paid")}
            className="nnc-focus"
            style={actionStyle(isPaid ? "var(--nnc-ink-soft)" : "var(--nnc-gold)", true)}
          >
            <IndianRupee size={13} /> {isPaid ? "Mark unpaid" : "Mark paid"}
          </button>
        )}
        {adminControls && (
          <button onClick={() => onDelete(task.id)} className="nnc-focus" style={actionStyle("var(--nnc-ink-soft)", true)}>
            <Trash2 size={13} /> Delete
          </button>
        )}
        {!adminControls && (task.status === "denied" || task.status === "completed") && onDelete && (
          <button onClick={() => onDelete(task.id)} className="nnc-focus" style={actionStyle("var(--nnc-stamp)", true)}>
            <Trash2 size={13} /> Hide request
          </button>
        )}
      </div>
    </motion.div>
  );
}

function actionStyle(color, ghost) {
  return {
    display: "flex",
    alignItems: "center",
    gap: 6,
    cursor: "pointer",
    border: `1px solid ${color}`,
    background: ghost ? "transparent" : color,
    color: ghost ? color : "var(--nnc-card)",
    borderRadius: 7,
    padding: "6px 12px",
    fontSize: 12.5,
    fontWeight: 600,
    textDecoration: "none",
  };
}
