"use client";
import { useCallback, useEffect, useRef, useState } from "react";
import { motion, AnimatePresence } from "framer-motion";
import { FileText, Upload, Trash2, ArrowUp, ArrowDown, Eye, EyeOff } from "lucide-react";

const inputStyle = {
  width: "100%",
  boxSizing: "border-box",
  border: "1px solid #C9C2AC",
  borderRadius: 7,
  padding: "9px 10px",
  fontSize: 13.5,
  background: "#fff",
  color: "#22262B",
};

const iconBtnStyle = {
  background: "none",
  border: "1px solid #C9C2AC",
  borderRadius: 6,
  padding: "5px 7px",
  cursor: "pointer",
  color: "#565F66",
  display: "flex",
  alignItems: "center",
  justifyContent: "center",
};

export default function AnnouncementsAdminPanel({ showToast }) {
  return (
    <div style={{ display: "flex", flexDirection: "column", gap: 34 }}>
      <PamphletsPanel showToast={showToast} />
      <div style={{ borderTop: "1px solid #C9C2AC" }} />
      <NoticesPanel showToast={showToast} />
    </div>
  );
}

function PamphletsPanel({ showToast }) {
  const [items, setItems] = useState([]);
  const [caption, setCaption] = useState("");
  const [file, setFile] = useState(null);
  const [busy, setBusy] = useState(false);
  const [err, setErr] = useState("");
  const fileRef = useRef(null);

  const load = useCallback(async () => {
    try {
      const res = await fetch("/api/admin/pamphlets", { cache: "no-store" });
      const data = await res.json();
      setItems(data.pamphlets || []);
    } catch {}
  }, []);

  useEffect(() => {
    load();
  }, [load]);

  async function handleUpload(e) {
    e.preventDefault();
    if (!file) {
      setErr("Choose an image to upload.");
      return;
    }
    setErr("");
    setBusy(true);
    try {
      const fd = new FormData();
      fd.append("file", file);
      fd.append("caption", caption);
      const res = await fetch("/api/admin/pamphlets", { method: "POST", body: fd });
      const data = await res.json();
      if (!res.ok) throw new Error(data.error || "Upload failed.");
      setCaption("");
      setFile(null);
      if (fileRef.current) fileRef.current.value = "";
      load();
    } catch (e2) {
      setErr(e2.message);
    } finally {
      setBusy(false);
    }
  }

  async function patch(id, body) {
    const previous = items;
    setItems((prev) => prev.map((p) => (p.id === id ? { ...p, ...mapPatch(body) } : p)));
    try {
      const res = await fetch(`/api/admin/pamphlets/${id}`, {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(body),
      });
      if (!res.ok) {
        const data = await res.json().catch(() => ({}));
        showToast?.(`Failed to save: ${data.error || "Unknown error"}`);
        setItems(previous); // it never actually saved — put the old value back
        return;
      }
    } catch {
      showToast?.("Network error — change was NOT saved.");
      setItems(previous);
      return;
    }
    load();
  }

  function mapPatch(body) {
    const out = { ...body };
    if ("sortOrder" in out) {
      out.sort_order = out.sortOrder;
      delete out.sortOrder;
    }
    return out;
  }

  async function remove(id) {
    const previous = items;
    setItems((prev) => prev.filter((p) => p.id !== id));
    try {
      const res = await fetch(`/api/admin/pamphlets/${id}`, { method: "DELETE" });
      if (!res.ok) {
        const data = await res.json().catch(() => ({}));
        showToast?.(`Failed to delete: ${data.error || "Unknown error"}`);
        setItems(previous);
      }
    } catch {
      showToast?.("Network error — could not delete.");
      setItems(previous);
    }
  }

  function move(id, dir) {
    const idx = items.findIndex((p) => p.id === id);
    const swapIdx = idx + dir;
    if (swapIdx < 0 || swapIdx >= items.length) return;
    const a = items[idx];
    const b = items[swapIdx];
    patch(a.id, { sortOrder: b.sort_order });
    patch(b.id, { sortOrder: a.sort_order });
  }

  return (
    <div>
      <h3 className="font-display" style={{ fontSize: 16, fontWeight: 700, marginBottom: 4 }}>
        Homepage pamphlet slideshow
      </h3>
      <p style={{ fontSize: 12.5, color: "#565F66", marginTop: 0, marginBottom: 14 }}>
        Upload pamphlet or offer images — they&apos;ll rotate automatically on the customer homepage.
      </p>

      <div style={{ display: "flex", flexDirection: "column", gap: 10, marginBottom: 16 }}>
        <AnimatePresence>
          {items.map((p, i) => (
            <motion.div
              key={p.id}
              layout
              initial={{ opacity: 0, y: 6 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, scale: 0.96 }}
              style={{
                display: "flex",
                alignItems: "center",
                gap: 12,
                background: "#FBF9F3",
                border: "1px solid #C9C2AC",
                borderRadius: 10,
                padding: "10px 14px",
                flexWrap: "wrap",
              }}
            >
              {/* eslint-disable-next-line @next/next/no-img-element */}
              <img src={p.image_url} alt={p.caption || "Pamphlet"} style={{ width: 64, height: 40, objectFit: "cover", borderRadius: 6, flexShrink: 0 }} />
              <div style={{ flex: 1, minWidth: 140, fontSize: 13, fontWeight: 600 }}>
                {p.caption || <span style={{ color: "#8A8F94", fontWeight: 400 }}>No caption</span>}
              </div>
              <button onClick={() => move(p.id, -1)} disabled={i === 0} className="nnc-focus" style={{ ...iconBtnStyle, opacity: i === 0 ? 0.4 : 1 }} title="Move up">
                <ArrowUp size={14} />
              </button>
              <button onClick={() => move(p.id, 1)} disabled={i === items.length - 1} className="nnc-focus" style={{ ...iconBtnStyle, opacity: i === items.length - 1 ? 0.4 : 1 }} title="Move down">
                <ArrowDown size={14} />
              </button>
              <button
                onClick={() => patch(p.id, { active: !p.active })}
                className="nnc-focus"
                style={iconBtnStyle}
                title={p.active ? "Hide from homepage" : "Show on homepage"}
              >
                {p.active ? <Eye size={14} /> : <EyeOff size={14} color="#8A8F94" />}
              </button>
              <button onClick={() => remove(p.id)} className="nnc-focus" style={{ ...iconBtnStyle, color: "#AE3B2E" }} title="Delete">
                <Trash2 size={14} />
              </button>
            </motion.div>
          ))}
        </AnimatePresence>
        {items.length === 0 && (
          <div style={{ textAlign: "center", padding: "24px 10px", color: "#565F66", fontSize: 13, border: "1px dashed #C9C2AC", borderRadius: 12 }}>
            No pamphlets uploaded yet.
          </div>
        )}
      </div>

      <form
        onSubmit={handleUpload}
        style={{ display: "flex", gap: 8, flexWrap: "wrap", alignItems: "flex-end", background: "#FBF9F3", border: "1px dashed #C9C2AC", borderRadius: 10, padding: 14 }}
      >
        <div style={{ flex: 2, minWidth: 180 }}>
          <label style={{ display: "block", fontSize: 12, fontWeight: 600, color: "#565F66", marginBottom: 4 }}>Image file</label>
          <input ref={fileRef} type="file" accept="image/*" onChange={(e) => setFile(e.target.files?.[0] || null)} className="nnc-focus" style={inputStyle} />
        </div>
        <div style={{ flex: 2, minWidth: 180 }}>
          <label style={{ display: "block", fontSize: 12, fontWeight: 600, color: "#565F66", marginBottom: 4 }}>Caption (optional)</label>
          <input
            value={caption}
            onChange={(e) => setCaption(e.target.value)}
            className="nnc-focus"
            style={inputStyle}
            placeholder="e.g. Diwali offer — 10% off printing"
          />
        </div>
        <button
          type="submit"
          disabled={busy}
          className="nnc-focus"
          style={{
            background: "#22262B",
            color: "#FBF9F3",
            border: "none",
            borderRadius: 8,
            padding: "9px 16px",
            fontSize: 13,
            fontWeight: 700,
            cursor: busy ? "default" : "pointer",
            display: "flex",
            alignItems: "center",
            gap: 6,
          }}
        >
          <Upload size={14} /> {busy ? "Uploading…" : "Upload"}
        </button>
      </form>
      {err && <div style={{ color: "#AE3B2E", fontSize: 12.5, marginTop: 8 }}>{err}</div>}
    </div>
  );
}

function NoticesPanel({ showToast }) {
  const [items, setItems] = useState([]);
  const [title, setTitle] = useState("");
  const [file, setFile] = useState(null);
  const [busy, setBusy] = useState(false);
  const [err, setErr] = useState("");
  const fileRef = useRef(null);

  const load = useCallback(async () => {
    try {
      const res = await fetch("/api/admin/notices", { cache: "no-store" });
      const data = await res.json();
      setItems(data.notices || []);
    } catch {}
  }, []);

  useEffect(() => {
    load();
  }, [load]);

  async function handleUpload(e) {
    e.preventDefault();
    if (!file) {
      setErr("Choose a PDF or document to upload.");
      return;
    }
    if (!title.trim()) {
      setErr("Give the notice a short title.");
      return;
    }
    setErr("");
    setBusy(true);
    try {
      const fd = new FormData();
      fd.append("file", file);
      fd.append("title", title.trim());
      const res = await fetch("/api/admin/notices", { method: "POST", body: fd });
      const data = await res.json();
      if (!res.ok) throw new Error(data.error || "Upload failed.");
      setTitle("");
      setFile(null);
      if (fileRef.current) fileRef.current.value = "";
      load();
    } catch (e2) {
      setErr(e2.message);
    } finally {
      setBusy(false);
    }
  }

  async function patch(id, body) {
    const previous = items;
    setItems((prev) => prev.map((n) => (n.id === id ? { ...n, ...body } : n)));
    try {
      const res = await fetch(`/api/admin/notices/${id}`, {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(body),
      });
      if (!res.ok) {
        const data = await res.json().catch(() => ({}));
        showToast?.(`Failed to save: ${data.error || "Unknown error"}`);
        setItems(previous);
        return;
      }
    } catch {
      showToast?.("Network error — change was NOT saved.");
      setItems(previous);
      return;
    }
    load();
  }

  async function remove(id) {
    const previous = items;
    setItems((prev) => prev.filter((n) => n.id !== id));
    try {
      const res = await fetch(`/api/admin/notices/${id}`, { method: "DELETE" });
      if (!res.ok) {
        const data = await res.json().catch(() => ({}));
        showToast?.(`Failed to delete: ${data.error || "Unknown error"}`);
        setItems(previous);
      }
    } catch {
      showToast?.("Network error — could not delete.");
      setItems(previous);
    }
  }

  return (
    <div>
      <h3 className="font-display" style={{ fontSize: 16, fontWeight: 700, marginBottom: 4 }}>
        Notices &amp; documents
      </h3>
      <p style={{ fontSize: 12.5, color: "#565F66", marginTop: 0, marginBottom: 14 }}>
        Upload PDFs, Word docs, or scanned notices (price lists, holiday hours, forms) for customers to view or
        download from the homepage.
      </p>

      <div style={{ display: "flex", flexDirection: "column", gap: 10, marginBottom: 16 }}>
        <AnimatePresence>
          {items.map((n) => (
            <motion.div
              key={n.id}
              layout
              initial={{ opacity: 0, y: 6 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, scale: 0.96 }}
              style={{
                display: "flex",
                alignItems: "center",
                gap: 12,
                background: "#FBF9F3",
                border: "1px solid #C9C2AC",
                borderRadius: 10,
                padding: "10px 14px",
                flexWrap: "wrap",
              }}
            >
              <FileText size={18} color="#565F66" style={{ flexShrink: 0 }} />
              <a
                href={n.file_url}
                target="_blank"
                rel="noopener noreferrer"
                style={{ flex: 1, minWidth: 140, fontSize: 13, fontWeight: 600, color: "#22262B" }}
              >
                {n.title}
              </a>
              <button
                onClick={() => patch(n.id, { active: !n.active })}
                className="nnc-focus"
                style={iconBtnStyle}
                title={n.active ? "Hide from homepage" : "Show on homepage"}
              >
                {n.active ? <Eye size={14} /> : <EyeOff size={14} color="#8A8F94" />}
              </button>
              <button onClick={() => remove(n.id)} className="nnc-focus" style={{ ...iconBtnStyle, color: "#AE3B2E" }} title="Delete">
                <Trash2 size={14} />
              </button>
            </motion.div>
          ))}
        </AnimatePresence>
        {items.length === 0 && (
          <div style={{ textAlign: "center", padding: "24px 10px", color: "#565F66", fontSize: 13, border: "1px dashed #C9C2AC", borderRadius: 12 }}>
            No notices uploaded yet.
          </div>
        )}
      </div>

      <form
        onSubmit={handleUpload}
        style={{ display: "flex", gap: 8, flexWrap: "wrap", alignItems: "flex-end", background: "#FBF9F3", border: "1px dashed #C9C2AC", borderRadius: 10, padding: 14 }}
      >
        <div style={{ flex: 2, minWidth: 180 }}>
          <label style={{ display: "block", fontSize: 12, fontWeight: 600, color: "#565F66", marginBottom: 4 }}>Title</label>
          <input value={title} onChange={(e) => setTitle(e.target.value)} className="nnc-focus" style={inputStyle} placeholder="e.g. Holiday hours this week" />
        </div>
        <div style={{ flex: 2, minWidth: 180 }}>
          <label style={{ display: "block", fontSize: 12, fontWeight: 600, color: "#565F66", marginBottom: 4 }}>PDF or document</label>
          <input
            ref={fileRef}
            type="file"
            accept=".pdf,.doc,.docx,image/*"
            onChange={(e) => setFile(e.target.files?.[0] || null)}
            className="nnc-focus"
            style={inputStyle}
          />
        </div>
        <button
          type="submit"
          disabled={busy}
          className="nnc-focus"
          style={{
            background: "#22262B",
            color: "#FBF9F3",
            border: "none",
            borderRadius: 8,
            padding: "9px 16px",
            fontSize: 13,
            fontWeight: 700,
            cursor: busy ? "default" : "pointer",
            display: "flex",
            alignItems: "center",
            gap: 6,
          }}
        >
          <Upload size={14} /> {busy ? "Uploading…" : "Upload"}
        </button>
      </form>
      {err && <div style={{ color: "#AE3B2E", fontSize: 12.5, marginTop: 8 }}>{err}</div>}
    </div>
  );
}
