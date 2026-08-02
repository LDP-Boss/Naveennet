"use client";
import { AnimatePresence, motion } from "framer-motion";
import { Bell } from "lucide-react";

export default function Toast({ toast }) {
  return (
    <AnimatePresence>
      {toast && (
        <motion.div
          initial={{ opacity: 0, y: -14, x: "-50%" }}
          animate={{ opacity: 1, y: 0, x: "-50%" }}
          exit={{ opacity: 0, y: -10, x: "-50%" }}
          style={{
            position: "fixed",
            top: 16,
            left: "50%",
            zIndex: 50,
            background: "var(--nnc-ink)",
            color: "var(--nnc-card)",
            padding: "10px 18px",
            borderRadius: 10,
            fontSize: 13.5,
            fontWeight: 600,
            boxShadow: "0 8px 24px rgba(0,0,0,0.25)",
            display: "flex",
            alignItems: "center",
            gap: 8,
          }}
        >
          <Bell size={15} style={{ color: "var(--nnc-gold)" }} />
          {toast.msg}
        </motion.div>
      )}
    </AnimatePresence>
  );
}
