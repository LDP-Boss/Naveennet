"use client";
import { useEffect, useRef, useState } from "react";
import { motion, AnimatePresence } from "framer-motion";
import Link from "next/link";
import { ArrowLeft, Search, RefreshCw } from "lucide-react";
import PublicHeader from "@/components/PublicHeader";
import TaskTicket from "@/components/TaskTicket";

export default function StatusPage() {
  const [phone, setPhone] = useState("");
  const [activePhone, setActivePhone] = useState("");
  const [tasks, setTasks] = useState([]);
  const [services, setServices] = useState([]);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");
  const pollRef = useRef(null);

  async function fetchTasks(p) {
    try {
      const res = await fetch(`/api/tasks?phone=${encodeURIComponent(p)}`, { cache: "no-store" });
      const data = await res.json();
      if (!res.ok) throw new Error(data.error || "Could not load your requests.");
      setTasks(data.tasks || []);
      setError("");
    } catch (err) {
      setError(err.message);
    }
  }

  async function handleDeleteTask(taskId) {
    const confirmed = window.confirm("Hide this request from your tracking page? The shop will keep its record.");
    if (!confirmed) return;

    try {
      const res = await fetch("/api/tasks", {
        method: "DELETE",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ taskId, phone: activePhone }),
      });
      const data = await res.json().catch(() => ({}));
      if (!res.ok) throw new Error(data.error || "Could not hide this request.");
      setTasks((prev) => prev.filter((task) => task.id !== taskId));
      setError("");
    } catch (err) {
      setError(err.message || "Could not hide this request.");
    }
  }

  async function fetchServices() {
    try {
      const res = await fetch("/api/services", { cache: "no-store" });
      const data = await res.json();
      setServices(data.services || []);
    } catch {}
  }

  async function handleSearch(e) {
    e.preventDefault();
    const p = phone.trim();
    if (!p) {
      setError("Enter the phone number you used when submitting a request.");
      return;
    }
    setLoading(true);
    await Promise.all([fetchTasks(p), fetchServices()]);
    setLoading(false);
    setActivePhone(p);
  }

  useEffect(() => {
    if (!activePhone) return;
    pollRef.current = setInterval(() => {
      fetchTasks(activePhone);
      fetchServices();
    }, 4000);
    return () => clearInterval(pollRef.current);
  }, [activePhone]);

  const etaByService = Object.fromEntries(services.map((s) => [s.name, s.eta_text]));

  return (
    <div style={{ minHeight: "100vh" }}>
      <PublicHeader />
      <div style={{ maxWidth: 640, margin: "0 auto", padding: "28px 22px 60px" }}>
        <Link href="/" className="nnc-focus" style={{ display: "flex", alignItems: "center", gap: 6, fontSize: 12.5, color: "var(--nnc-ink-soft)", textDecoration: "none", marginBottom: 16 }}>
          <ArrowLeft size={13} /> Back to home
        </Link>

        <motion.div initial={{ opacity: 0, y: 8 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 0.3 }}>
          <h2 className="font-display" style={{ fontSize: 19, fontWeight: 700, marginBottom: 4 }}>Track your requests</h2>
          <p style={{ fontSize: 13.5, color: "var(--nnc-ink-soft)", marginTop: 0, marginBottom: 18 }}>
            Enter the phone number you used, from any device — no account or password needed.
          </p>

          <form onSubmit={handleSearch} style={{ display: "flex", gap: 8, marginBottom: 22 }}>
            <input
              className="nnc-focus"
              value={phone}
              onChange={(e) => setPhone(e.target.value)}
              placeholder="Your 10-digit phone number"
              style={{ flex: 1, border: "1px solid var(--nnc-line)", borderRadius: 7, padding: "10px 12px", fontSize: 14 }}
            />
            <button
              type="submit"
              disabled={loading}
              className="nnc-focus"
              style={{ background: "var(--nnc-ink)", color: "var(--nnc-card)", border: "none", borderRadius: 8, padding: "0 18px", fontSize: 13.5, fontWeight: 700, cursor: "pointer", display: "flex", alignItems: "center", gap: 6 }}
            >
              <Search size={14} /> {loading ? "Looking…" : "Find"}
            </button>
          </form>

          {error && <div style={{ color: "var(--nnc-stamp)", fontSize: 13, marginBottom: 14 }}>{error}</div>}

          {activePhone && (
            <div style={{ fontSize: 11.5, color: "var(--nnc-muted)", marginBottom: 12, display: "flex", alignItems: "center", gap: 5 }}>
              <RefreshCw size={11} /> Updates automatically every few seconds
            </div>
          )}

          <AnimatePresence>
            <div style={{ display: "flex", flexDirection: "column", gap: 12 }}>
              {tasks.map((t) => (
                <TaskTicket key={t.id} task={t} adminControls={false} onDelete={handleDeleteTask} showTimeline etaText={etaByService[t.service]} />
              ))}
            </div>
          </AnimatePresence>

          {activePhone && tasks.length === 0 && !error && (
            <div style={{ textAlign: "center", padding: "30px 10px", color: "var(--nnc-ink-soft)", fontSize: 13.5, border: "1px dashed var(--nnc-line)", borderRadius: 12 }}>
              No requests found for that number yet.
            </div>
          )}
        </motion.div>
      </div>
    </div>
  );
}
