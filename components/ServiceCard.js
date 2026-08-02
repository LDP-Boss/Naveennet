"use client";
import { useState } from "react";
import { motion } from "framer-motion";
import { Clock, Info } from "lucide-react";

export default function ServiceCard({ service, index, selected, onSelect }) {
  const [hover, setHover] = useState(false);
  const clickable = !!onSelect && service.online_enabled;
  const hasDescription = !!(service.description && service.description.trim());

  return (
    <motion.div
      layout
      initial={{ opacity: 0, y: 10 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.25, delay: Math.min((index || 0) * 0.03, 0.3) }}
      whileHover={{ y: -3 }}
      onHoverStart={() => setHover(true)}
      onHoverEnd={() => setHover(false)}
      onClick={() => clickable && onSelect(service.id)}
      className="nnc-focus"
      tabIndex={clickable ? 0 : -1}
      onKeyDown={(e) => {
        if (clickable && (e.key === "Enter" || e.key === " ")) {
          e.preventDefault();
          onSelect(service.id);
        }
      }}
      style={{
        position: "relative",
        background: selected ? "var(--nnc-gold-soft)" : "var(--nnc-card)",
        border: selected ? "2px solid var(--nnc-gold)" : "1px solid var(--nnc-line)",
        borderRadius: 12,
        padding: "13px 15px",
        cursor: clickable ? "pointer" : "default",
        boxShadow: hover ? "0 10px 22px rgba(34,38,43,0.12)" : "0 1px 0 rgba(34,38,43,0.02)",
        transition: "background 0.2s ease, box-shadow 0.2s ease, border-color 0.2s ease",
      }}
    >
      <div style={{ display: "flex", justifyContent: "space-between", alignItems: "flex-start", gap: 8 }}>
        <div style={{ fontSize: 13.5, fontWeight: 700, lineHeight: 1.3 }}>{service.name}</div>
        {hasDescription && <Info size={13} color="var(--nnc-muted)" style={{ flexShrink: 0, marginTop: 2 }} />}
      </div>

      <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", marginTop: 9, gap: 8, flexWrap: "wrap" }}>
        <span className="font-mono" style={{ fontSize: 16, fontWeight: 700, color: "var(--nnc-seal)" }}>
          ₹{service.price}
        </span>
        {service.eta_text && (
          <span
            style={{
              display: "inline-flex",
              alignItems: "center",
              gap: 4,
              fontSize: 10.5,
              fontWeight: 600,
              color: "var(--nnc-ink-soft)",
              background: "var(--nnc-paper)",
              borderRadius: 20,
              padding: "2px 8px",
              whiteSpace: "nowrap",
            }}
          >
            <Clock size={10} /> {service.eta_text}
          </span>
        )}
      </div>

      {!service.online_enabled && (
        <div
          style={{
            marginTop: 8,
            display: "inline-block",
            fontSize: 10.5,
            fontWeight: 700,
            color: "var(--nnc-ink-soft)",
            background: "var(--nnc-paper)",
            borderRadius: 20,
            padding: "2px 8px",
          }}
        >
          In-person only
        </div>
      )}

      {hasDescription && (
        <motion.div
          initial={false}
          animate={{
            maxHeight: hover ? 80 : 0,
            opacity: hover ? 1 : 0,
            marginTop: hover ? 8 : 0,
            paddingTop: hover ? 8 : 0,
          }}
          transition={{ duration: 0.2 }}
          style={{
            overflow: "hidden",
            fontSize: 12,
            color: "var(--nnc-ink-soft)",
            lineHeight: 1.45,
            borderTop: "1px dashed var(--nnc-line)",
          }}
        >
          {service.description}
        </motion.div>
      )}
    </motion.div>
  );
}
