"use client";
import { useEffect, useState } from "react";
import { motion, AnimatePresence } from "framer-motion";
import Link from "next/link";
import { Lock, MessageCircle, ArrowRight, IndianRupee, Clock } from "lucide-react";
import PublicHeader from "@/components/PublicHeader";
import ServiceCard from "@/components/ServiceCard";
import PaymentSection from "@/components/PaymentSection";
import PamphletSlideshow from "@/components/PamphletSlideshow";
import NoticeBoard from "@/components/NoticeBoard";
import { buildWhatsAppLink, buildTaskWhatsAppMessage } from "@/lib/business";
import { useShopSettings } from "@/components/SettingsProvider";

const inputStyle = {
  width: "100%",
  boxSizing: "border-box",
  border: "1px solid var(--nnc-line)",
  borderRadius: 7,
  padding: "9px 10px",
  fontSize: 13.5,
  background: "#fff",
  color: "var(--nnc-ink)",
};

function Field({ label, children, style }) {
  return (
    <div style={style}>
      <label style={{ display: "block", fontSize: 12, fontWeight: 600, color: "var(--nnc-ink-soft)", marginBottom: 4 }}>{label}</label>
      {children}
    </div>
  );
}

export default function HomePage() {
  const { settings } = useShopSettings();
  const [services, setServices] = useState([]);
  const [pamphlets, setPamphlets] = useState([]);
  const [notices, setNotices] = useState([]);
  const [form, setForm] = useState({ customerName: "", phone: "", serviceId: "", details: "", paymentMethod: "counter" });
  const [confirmTask, setConfirmTask] = useState(null);
  const [error, setError] = useState("");
  const [submitting, setSubmitting] = useState(false);

  async function loadServices() {
    try {
      const res = await fetch("/api/services", { cache: "no-store" });
      const data = await res.json();
      if (data.services) {
        setServices(data.services);
        setForm((f) => (f.serviceId ? f : { ...f, serviceId: data.services.find((s) => s.online_enabled)?.id || "" }));
      }
    } catch {}
  }

  async function loadPamphlets() {
    try {
      const res = await fetch("/api/pamphlets", { cache: "no-store" });
      const data = await res.json();
      setPamphlets(data.pamphlets || []);
    } catch {}
  }

  async function loadNotices() {
    try {
      const res = await fetch("/api/notices", { cache: "no-store" });
      const data = await res.json();
      setNotices(data.notices || []);
    } catch {}
  }

  useEffect(() => {
    loadServices();
    loadPamphlets();
    loadNotices();
    // Poll so price/service/announcement changes made by the owner show up quickly without a refresh.
    const id = setInterval(() => {
      loadServices();
      loadPamphlets();
      loadNotices();
    }, 5000);
    return () => clearInterval(id);
  }, []);

  const onlineServices = services.filter((s) => s.online_enabled);
  const selectedService = services.find((s) => s.id === form.serviceId) || null;

  async function handleSubmit(e) {
    e.preventDefault();
    if (!form.customerName.trim() || !form.phone.trim() || !form.serviceId) {
      setError("Please fill in your name, phone number, and choose a service.");
      return;
    }
    setError("");
    setSubmitting(true);
    try {
      const res = await fetch("/api/tasks", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(form),
      });
      const data = await res.json();
      if (!res.ok) throw new Error(data.error || "Something went wrong.");
      setConfirmTask({ ...data.task, eta_text: selectedService?.eta_text || "" });
      setForm({ customerName: "", phone: "", serviceId: onlineServices[0]?.id || "", details: "", paymentMethod: "counter" });
    } catch (err) {
      setError(err.message);
    } finally {
      setSubmitting(false);
    }
  }

  const currentServiceName = selectedService?.name || "";
  const whatsappDraftLink = buildWhatsAppLink({
    number: settings.whatsappNumber,
    text: buildTaskWhatsAppMessage({
      customerName: form.customerName,
      phone: form.phone,
      service: currentServiceName,
      details: form.details,
    }),
  });

  return (
    <div style={{ minHeight: "100vh" }}>
      <PublicHeader />

      <div style={{ maxWidth: 760, margin: "0 auto", padding: "28px 22px 60px" }}>
        {pamphlets.length > 0 && <PamphletSlideshow pamphlets={pamphlets} />}

        <NoticeBoard notices={notices} />

        <motion.div initial={{ opacity: 0, y: 8 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 0.3, delay: 0.05 }}>
          <h2 className="font-display" style={{ fontSize: 19, fontWeight: 700, marginBottom: 4 }}>
            Services &amp; prices
          </h2>
          <p style={{ fontSize: 13.5, color: "var(--nnc-ink-soft)", marginTop: 0, marginBottom: 16 }}>
            Walk in, or send us your job below and we&apos;ll have it ready for pickup. Hover a card for details.
          </p>
          <div style={{ display: "grid", gridTemplateColumns: "repeat(auto-fill, minmax(230px, 1fr))", gap: 10, marginBottom: 20 }}>
            {services.map((s, i) => (
              <ServiceCard
                key={s.id}
                service={s}
                index={i}
                selected={s.id === form.serviceId}
                onSelect={(id) => setForm((f) => ({ ...f, serviceId: id }))}
              />
            ))}
            {services.length === 0 && <div style={{ color: "var(--nnc-ink-soft)", fontSize: 13.5 }}>No services listed yet — check back soon.</div>}
          </div>
        </motion.div>

        <AnimatePresence mode="wait">
          {confirmTask ? (
            <motion.div
              key="confirm"
              initial={{ opacity: 0, scale: 0.96 }}
              animate={{ opacity: 1, scale: 1 }}
              exit={{ opacity: 0, scale: 0.96 }}
              className="nnc-ticket"
              style={{ border: "2px dashed var(--nnc-seal)", borderRadius: 12, padding: "22px 26px", textAlign: "center" }}
            >
              <div style={{ fontSize: 13, color: "var(--nnc-ink-soft)", marginBottom: 6 }}>Your request has been received. Your token number:</div>
              <div className="font-mono" style={{ fontSize: 30, fontWeight: 700, color: "var(--nnc-seal)", letterSpacing: "0.06em" }}>
                {confirmTask.token}
              </div>

              <div style={{ display: "flex", justifyContent: "center", gap: 8, flexWrap: "wrap", marginTop: 14 }}>
                <span
                  style={{
                    display: "inline-flex",
                    alignItems: "center",
                    gap: 5,
                    fontSize: 11.5,
                    fontWeight: 700,
                    borderRadius: 20,
                    padding: "4px 10px",
                    color: "var(--nnc-gold)",
                    background: "var(--nnc-gold-soft)",
                  }}
                >
                  <IndianRupee size={11} /> {confirmTask.payment_status === "paid" ? "Paid" : confirmTask.payment_method === "counter" ? "Unpaid — pay at counter" : confirmTask.payment_claimed_at ? "Verification pending — still unpaid" : "Unpaid"}
                  {confirmTask.payment_amount > 0 ? ` · ₹${confirmTask.payment_amount}` : ""} ·{" "}
                  {confirmTask.payment_method === "upi" ? "UPI" : "Pay at counter"}
                </span>
                {confirmTask.eta_text && (
                  <span
                    style={{
                      display: "inline-flex",
                      alignItems: "center",
                      gap: 5,
                      fontSize: 11.5,
                      fontWeight: 700,
                      borderRadius: 20,
                      padding: "4px 10px",
                      color: "var(--nnc-ink-soft)",
                      background: "var(--nnc-paper)",
                    }}
                  >
                    <Clock size={11} /> Ready in ~{confirmTask.eta_text}
                  </span>
                )}
              </div>

              {confirmTask.payment_method === "upi" && confirmTask.payment_status !== "paid" && (
                <div style={{ marginTop: 16, textAlign: "left" }}>
                  <PaymentSection
                    amount={confirmTask.payment_amount}
                    serviceName={confirmTask.service}
                    method="upi"
                    onMethodChange={() => {}}
                    taskId={confirmTask.id}
                    taskToken={confirmTask.token}
                    paymentClaimedAt={confirmTask.payment_claimed_at}
                    onPaymentClaimed={(updatedTask) => setConfirmTask((prev) => ({ ...prev, ...updatedTask }))}
                  />
                </div>
              )}

              <div className="nnc-perf" style={{ margin: "16px 0" }} />
              <div style={{ fontSize: 13, color: "var(--nnc-ink-soft)", marginBottom: 14 }}>
                Have a photo or PDF of the document? Send it to us on WhatsApp along with your token number.
              </div>
              <div style={{ display: "flex", gap: 10, justifyContent: "center", flexWrap: "wrap" }}>
                <a
                  href={buildWhatsAppLink({
                    number: settings.whatsappNumber,
                    text: buildTaskWhatsAppMessage({
                      token: confirmTask.token,
                      customerName: confirmTask.customer_name,
                      phone: confirmTask.phone,
                      service: confirmTask.service,
                      details: confirmTask.details,
                    }),
                  })}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="nnc-focus"
                  style={{ background: "var(--nnc-seal)", color: "#fff", borderRadius: 8, padding: "9px 16px", fontSize: 13.5, fontWeight: 700, textDecoration: "none", display: "flex", alignItems: "center", gap: 7 }}
                >
                  <MessageCircle size={15} /> Attach &amp; send on WhatsApp
                </a>
                <button
                  onClick={() => setConfirmTask(null)}
                  className="nnc-focus"
                  style={{ background: "var(--nnc-ink)", color: "var(--nnc-card)", border: "none", borderRadius: 8, padding: "9px 18px", fontSize: 13.5, fontWeight: 600, cursor: "pointer" }}
                >
                  Submit another request
                </button>
              </div>
              <div style={{ marginTop: 16 }}>
                <Link href="/status" className="nnc-focus" style={{ fontSize: 12.5, color: "var(--nnc-ink-soft)" }}>
                  Track this and other requests →
                </Link>
              </div>
            </motion.div>
          ) : (
            <motion.form
              key="form"
              initial={{ opacity: 0, y: 8 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -8 }}
              onSubmit={handleSubmit}
              style={{ background: "var(--nnc-card)", border: "1px solid var(--nnc-line)", borderRadius: 12, padding: 22 }}
            >
              <h3 className="font-display" style={{ fontSize: 17, fontWeight: 700, marginTop: 0, marginBottom: 14 }}>
                Request a service
              </h3>
              <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: 12, marginBottom: 12 }}>
                <Field label="Your name">
                  <input className="nnc-focus" value={form.customerName} onChange={(e) => setForm({ ...form, customerName: e.target.value })} style={inputStyle} placeholder="e.g. Ramesh" />
                </Field>
                <Field label="Phone number">
                  <input className="nnc-focus" value={form.phone} onChange={(e) => setForm({ ...form, phone: e.target.value })} style={inputStyle} placeholder="10-digit mobile" />
                </Field>
              </div>
              <Field label="Service needed" style={{ marginBottom: 12 }}>
                <select className="nnc-focus" value={form.serviceId} onChange={(e) => setForm({ ...form, serviceId: e.target.value })} style={inputStyle}>
                  {onlineServices.length === 0 && <option value="">No services available online right now</option>}
                  {onlineServices.map((s) => (
                    <option key={s.id} value={s.id}>
                      {s.name} — ₹{s.price}
                    </option>
                  ))}
                </select>
                {onlineServices.length < services.length && (
                  <div style={{ fontSize: 11.5, color: "var(--nnc-muted)", marginTop: 4 }}>
                    Some services are in-person only and won&apos;t appear here — see the list above.
                  </div>
                )}
              </Field>
              <Field label="Details (optional)" style={{ marginBottom: 16 }}>
                <textarea
                  className="nnc-focus"
                  value={form.details}
                  onChange={(e) => setForm({ ...form, details: e.target.value })}
                  style={{ ...inputStyle, minHeight: 70, resize: "vertical" }}
                  placeholder="Number of pages, file name, pickup time, etc."
                />
              </Field>

              <div style={{ marginBottom: 16, background: "#fff", border: "1px solid var(--nnc-line)", borderRadius: 10, padding: 14 }}>
                <PaymentSection
                  amount={selectedService?.price || 0}
                  serviceName={currentServiceName}
                  method={form.paymentMethod}
                  onMethodChange={(m) => setForm({ ...form, paymentMethod: m })}
                />
              </div>

              {error && <div style={{ color: "var(--nnc-stamp)", fontSize: 13, marginBottom: 10 }}>{error}</div>}
              <div style={{ display: "flex", gap: 10, flexWrap: "wrap" }}>
                <button
                  type="submit"
                  disabled={submitting || onlineServices.length === 0}
                  className="nnc-focus"
                  style={{ background: "var(--nnc-gold)", color: "var(--nnc-ink)", border: "none", borderRadius: 8, padding: "10px 20px", fontSize: 14, fontWeight: 700, cursor: submitting ? "default" : "pointer", opacity: submitting ? 0.7 : 1 }}
                >
                  {submitting ? "Sending…" : "Submit request"}
                </button>
                <a
                  href={whatsappDraftLink}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="nnc-focus"
                  style={{ border: "1px solid var(--nnc-seal)", color: "var(--nnc-seal)", borderRadius: 8, padding: "10px 18px", fontSize: 13.5, fontWeight: 700, textDecoration: "none", display: "flex", alignItems: "center", gap: 7 }}
                >
                  <MessageCircle size={15} /> Prefer WhatsApp instead
                </a>
              </div>
            </motion.form>
          )}
        </AnimatePresence>

        <div style={{ display: "flex", justifyContent: "center", gap: 20, marginTop: 30, flexWrap: "wrap" }}>
          <Link href="/status" className="nnc-focus" style={{ color: "var(--nnc-ink-soft)", fontSize: 12.5, display: "flex", alignItems: "center", gap: 5, textDecoration: "none" }}>
            Track my requests <ArrowRight size={12} />
          </Link>
          <Link href="/admin" className="nnc-focus" style={{ color: "var(--nnc-ink-soft)", fontSize: 12.5, display: "flex", alignItems: "center", gap: 5, textDecoration: "none" }}>
            <Lock size={12} /> Owner login
          </Link>
        </div>
      </div>
    </div>
  );
}
