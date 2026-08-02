"use client";
import { motion } from "framer-motion";
import { FileText, FileImage, Download, Megaphone } from "lucide-react";

function fmtDate(ts) {
  try {
    return new Date(ts).toLocaleDateString("en-IN", { day: "2-digit", month: "short", year: "numeric" });
  } catch {
    return "";
  }
}

function fileTypeLabel(fileType) {
  if (!fileType) return "Document";
  if (fileType === "application/pdf") return "PDF";
  if (fileType.startsWith("image/")) return "Image";
  if (fileType.includes("word") || fileType.includes("msword")) return "Word doc";
  return "Document";
}

export default function NoticeBoard({ notices }) {
  if (!notices || notices.length === 0) return null;
  return (
    <div style={{ marginBottom: 22 }}>
      <div style={{ display: "flex", alignItems: "center", gap: 7, marginBottom: 10 }}>
        <Megaphone size={15} color="var(--nnc-gold)" />
        <h3 className="font-display" style={{ fontSize: 15, fontWeight: 700, margin: 0 }}>
          Notices &amp; downloads
        </h3>
      </div>
      <div style={{ display: "flex", flexDirection: "column", gap: 8 }}>
        {notices.map((n, i) => {
          const isImage = (n.file_type || "").startsWith("image/");
          const Icon = isImage ? FileImage : FileText;
          return (
            <motion.a
              key={n.id}
              href={n.file_url}
              target="_blank"
              rel="noopener noreferrer"
              initial={{ opacity: 0, y: 6 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.2, delay: Math.min(i * 0.03, 0.2) }}
              className="nnc-focus"
              style={{
                display: "flex",
                alignItems: "center",
                gap: 10,
                background: "var(--nnc-card)",
                border: "1px solid var(--nnc-line)",
                borderRadius: 10,
                padding: "10px 14px",
                textDecoration: "none",
                color: "var(--nnc-ink)",
              }}
            >
              <div
                style={{
                  width: 32,
                  height: 32,
                  borderRadius: 8,
                  background: "var(--nnc-paper)",
                  display: "flex",
                  alignItems: "center",
                  justifyContent: "center",
                  flexShrink: 0,
                }}
              >
                <Icon size={15} color="var(--nnc-ink-soft)" />
              </div>
              <div style={{ flex: 1, minWidth: 0 }}>
                <div style={{ fontSize: 13, fontWeight: 700, overflow: "hidden", textOverflow: "ellipsis", whiteSpace: "nowrap" }}>
                  {n.title}
                </div>
                <div style={{ fontSize: 11, color: "var(--nnc-muted)" }}>
                  {fileTypeLabel(n.file_type)} · {fmtDate(n.created_at)}
                </div>
              </div>
              <Download size={14} color="var(--nnc-ink-soft)" style={{ flexShrink: 0 }} />
            </motion.a>
          );
        })}
      </div>
    </div>
  );
}

