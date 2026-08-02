"use client";
import { motion } from "framer-motion";
import { Check, X, Clock } from "lucide-react";

const STEPS = [
  { key: "pending", label: "Pending" },
  { key: "accepted", label: "Accepted" },
  { key: "completed", label: "Completed" },
];

export default function Timeline({ status }) {
  if (status === "denied") {
    return (
      <div
        style={{
          display: "flex",
          alignItems: "center",
          gap: 8,
          fontSize: 12.5,
          fontWeight: 700,
          color: "var(--nnc-stamp)",
          background: "var(--nnc-stamp-soft)",
          borderRadius: 8,
          padding: "8px 12px",
        }}
      >
        <X size={14} /> This request was denied
      </div>
    );
  }

  const currentIdx = STEPS.findIndex((s) => s.key === status);
  const idx = currentIdx === -1 ? 0 : currentIdx;

  return (
    <div style={{ display: "flex", alignItems: "flex-start", width: "100%" }}>
      {STEPS.map((step, i) => {
        const done = i <= idx;
        const isLast = i === STEPS.length - 1;
        return (
          <div key={step.key} style={{ display: "flex", alignItems: "flex-start", flex: isLast ? "0 0 auto" : "1 1 auto" }}>
            <div style={{ display: "flex", flexDirection: "column", alignItems: "center", gap: 4, minWidth: 22 }}>
              <motion.div
                animate={{
                  scale: i === idx ? 1.08 : 1,
                  backgroundColor: done ? "var(--nnc-seal)" : "var(--nnc-paper)",
                  borderColor: done ? "var(--nnc-seal)" : "var(--nnc-line)",
                }}
                transition={{ type: "spring", stiffness: 300, damping: 20 }}
                style={{
                  width: 22,
                  height: 22,
                  borderRadius: "50%",
                  display: "flex",
                  alignItems: "center",
                  justifyContent: "center",
                  border: "2px solid",
                  flexShrink: 0,
                }}
              >
                {done ? <Check size={12} color="var(--nnc-card)" /> : <Clock size={11} color="var(--nnc-muted)" />}
              </motion.div>
              <span
                style={{
                  fontSize: 10.5,
                  fontWeight: 700,
                  color: done ? "var(--nnc-ink)" : "var(--nnc-muted)",
                  whiteSpace: "nowrap",
                }}
              >
                {step.label}
              </span>
            </div>
            {!isLast && (
              <div
                style={{
                  flex: 1,
                  height: 2,
                  marginTop: 10,
                  marginLeft: 4,
                  marginRight: 4,
                  background: i < idx ? "var(--nnc-seal)" : "var(--nnc-line)",
                  transition: "background 0.3s ease",
                }}
              />
            )}
          </div>
        );
      })}
    </div>
  );
}
