"use client";
import { useCallback, useEffect, useState } from "react";
import { motion, AnimatePresence } from "framer-motion";
import { ChevronLeft, ChevronRight } from "lucide-react";

export default function PamphletSlideshow({ pamphlets }) {
  const [index, setIndex] = useState(0);
  const count = pamphlets.length;

  const next = useCallback(() => setIndex((i) => (count ? (i + 1) % count : 0)), [count]);
  const prev = useCallback(() => setIndex((i) => (count ? (i - 1 + count) % count : 0)), [count]);

  useEffect(() => {
    if (count <= 1) return;
    const id = setInterval(next, 4500);
    return () => clearInterval(id);
  }, [count, next]);

  useEffect(() => {
    if (index >= count) setIndex(0);
  }, [count, index]);

  if (count === 0) return null;
  const current = pamphlets[Math.min(index, count - 1)];

  return (
    <motion.div
      initial={{ opacity: 0, y: 8 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.3 }}
      style={{
        position: "relative",
        borderRadius: 14,
        overflow: "hidden",
        border: "1px solid var(--nnc-line)",
        marginBottom: 20,
        background: "var(--nnc-ink)",
      }}
    >
      <div style={{ position: "relative", width: "100%", paddingTop: "42%" }}>
        <AnimatePresence mode="wait">
          <motion.img
            key={current.id}
            src={current.image_url}
            alt={current.caption || "Announcement"}
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            transition={{ duration: 0.4 }}
            style={{ position: "absolute", inset: 0, width: "100%", height: "100%", objectFit: "cover" }}
          />
        </AnimatePresence>

        {current.caption && (
          <div
            style={{
              position: "absolute",
              left: 0,
              right: 0,
              bottom: 0,
              background: "linear-gradient(transparent, rgba(0,0,0,0.68))",
              color: "#fff",
              fontSize: 12.5,
              fontWeight: 600,
              padding: "26px 14px 12px",
            }}
          >
            {current.caption}
          </div>
        )}

        {count > 1 && (
          <>
            <button onClick={prev} className="nnc-focus" aria-label="Previous" style={navBtnStyle("left")}>
              <ChevronLeft size={16} />
            </button>
            <button onClick={next} className="nnc-focus" aria-label="Next" style={navBtnStyle("right")}>
              <ChevronRight size={16} />
            </button>
            <div style={{ position: "absolute", bottom: 8, left: "50%", transform: "translateX(-50%)", display: "flex", gap: 5 }}>
              {pamphlets.map((p, i) => (
                <button
                  key={p.id}
                  onClick={() => setIndex(i)}
                  aria-label={`Slide ${i + 1}`}
                  className="nnc-focus"
                  style={{
                    width: i === index ? 16 : 6,
                    height: 6,
                    borderRadius: 4,
                    border: "none",
                    background: i === index ? "var(--nnc-gold)" : "rgba(255,255,255,0.6)",
                    cursor: "pointer",
                    transition: "width 0.2s ease",
                    padding: 0,
                  }}
                />
              ))}
            </div>
          </>
        )}
      </div>
    </motion.div>
  );
}

function navBtnStyle(side) {
  return {
    position: "absolute",
    top: "50%",
    [side]: 8,
    transform: "translateY(-50%)",
    width: 30,
    height: 30,
    borderRadius: "50%",
    border: "none",
    background: "rgba(34,38,43,0.55)",
    color: "#fff",
    display: "flex",
    alignItems: "center",
    justifyContent: "center",
    cursor: "pointer",
  };
}
