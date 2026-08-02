"use client";
import { useEffect, useState } from "react";
import { motion } from "framer-motion";
import { Check, Loader2, Save, Store } from "lucide-react";
import { THEMES } from "@/lib/themes";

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

const labelStyle = {
  display: "block",
  fontSize: 12,
  fontWeight: 600,
  color: "#565F66",
  marginBottom: 4,
};

export default function ShopThemePanel({ showToast }) {
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [savingTheme, setSavingTheme] = useState(false);
  const [form, setForm] = useState({
    businessName: "",
    address: "",
    phone: "",
    whatsappNumber: "",
    email: "",
    upiId: "",
  });
  const [theme, setTheme] = useState("classic");
  const [error, setError] = useState("");

  async function load() {
    try {
      const res = await fetch("/api/admin/settings", { cache: "no-store" });
      const data = await res.json();
      if (res.ok && data.settings) {
        setForm({
          businessName: data.settings.business_name || "",
          address: data.settings.address || "",
          phone: data.settings.phone || "",
          whatsappNumber: data.settings.whatsapp_number || "",
          email: data.settings.email || "",
          upiId: data.settings.upi_id || "",
        });
        setTheme(data.settings.theme || "classic");
      }
    } catch {
    } finally {
      setLoading(false);
    }
  }

  useEffect(() => {
    load();
  }, []);

  function set(field, value) {
    setForm((f) => ({ ...f, [field]: value }));
  }

  async function saveDetails(e) {
    e.preventDefault();
    setSaving(true);
    setError("");
    try {
      const res = await fetch("/api/admin/settings", {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(form),
      });
      const data = await res.json();
      if (!res.ok) throw new Error(data.error || "Could not save shop details.");
      showToast?.("Shop details saved — live on the site within a few seconds");
    } catch (err) {
      setError(err.message);
    } finally {
      setSaving(false);
    }
  }

  async function selectTheme(id) {
    if (id === theme || savingTheme) return;
    const prev = theme;
    setTheme(id); // optimistic
    setSavingTheme(true);
    try {
      const res = await fetch("/api/admin/settings", {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ theme: id }),
      });
      const data = await res.json();
      if (!res.ok) throw new Error(data.error || "Could not switch theme.");
      showToast?.("Theme updated — live on the site within a few seconds");
    } catch (err) {
      setTheme(prev);
      showToast?.(`Failed: ${err.message}`);
    } finally {
      setSavingTheme(false);
    }
  }

  if (loading) {
    return <div style={{ color: "#565F66", fontSize: 13.5 }}>Loading shop settings…</div>;
  }

  return (
    <div style={{ display: "flex", flexDirection: "column", gap: 30 }}>
      <div>
        <div style={{ display: "flex", alignItems: "center", gap: 7, marginBottom: 4 }}>
          <Store size={15} color="#B9832A" />
          <h3 className="font-display" style={{ fontSize: 15.5, fontWeight: 700, margin: 0 }}>
            Shop details
          </h3>
        </div>
        <p style={{ fontSize: 12.5, color: "#8A8F94", marginTop: 0, marginBottom: 14 }}>
          Shown on the homepage header and used for WhatsApp/UPI links. Changes appear on the live site within a
          few seconds — no redeploy needed.
        </p>

        <form
          onSubmit={saveDetails}
          style={{ display: "grid", gridTemplateColumns: "repeat(auto-fit, minmax(220px, 1fr))", gap: 12, background: "#FBF9F3", border: "1px solid #C9C2AC", borderRadius: 10, padding: 16 }}
        >
          <div style={{ gridColumn: "1 / -1" }}>
            <label style={labelStyle}>Business name</label>
            <input className="nnc-focus" style={inputStyle} value={form.businessName} onChange={(e) => set("businessName", e.target.value)} placeholder="e.g. Naveen Net Center" />
          </div>
          <div style={{ gridColumn: "1 / -1" }}>
            <label style={labelStyle}>Address</label>
            <input className="nnc-focus" style={inputStyle} value={form.address} onChange={(e) => set("address", e.target.value)} placeholder="Shop address" />
          </div>
          <div>
            <label style={labelStyle}>Phone (shown, dialed)</label>
            <input className="nnc-focus" style={inputStyle} value={form.phone} onChange={(e) => set("phone", e.target.value)} placeholder="e.g. 9703333921" />
          </div>
          <div>
            <label style={labelStyle}>WhatsApp number</label>
            <input className="nnc-focus" style={inputStyle} value={form.whatsappNumber} onChange={(e) => set("whatsappNumber", e.target.value)} placeholder="e.g. 919703333921 (with country code, digits only)" />
          </div>
          <div>
            <label style={labelStyle}>Email</label>
            <input className="nnc-focus" style={inputStyle} type="email" value={form.email} onChange={(e) => set("email", e.target.value)} placeholder="e.g. shop@example.com" />
          </div>
          <div>
            <label style={labelStyle}>UPI ID</label>
            <input className="nnc-focus" style={inputStyle} value={form.upiId} onChange={(e) => set("upiId", e.target.value)} placeholder="e.g. name@upi" />
          </div>

          {error && <div style={{ gridColumn: "1 / -1", color: "#AE3B2E", fontSize: 12.5 }}>{error}</div>}

          <div style={{ gridColumn: "1 / -1" }}>
            <button
              type="submit"
              disabled={saving}
              className="nnc-focus"
              style={{ background: "#22262B", color: "#FBF9F3", border: "none", borderRadius: 8, padding: "9px 18px", fontSize: 13, fontWeight: 700, cursor: saving ? "default" : "pointer", display: "flex", alignItems: "center", gap: 7, opacity: saving ? 0.7 : 1 }}
            >
              {saving ? <Loader2 size={14} className="animate-spin" /> : <Save size={14} />} {saving ? "Saving…" : "Save shop details"}
            </button>
          </div>
        </form>
      </div>

      <div>
        <h3 className="font-display" style={{ fontSize: 15.5, fontWeight: 700, margin: "0 0 4px" }}>
          Storefront theme
        </h3>
        <p style={{ fontSize: 12.5, color: "#8A8F94", marginTop: 0, marginBottom: 14 }}>
          Pick a color theme for the customer-facing site. It updates live — customers with the page open will see
          it change within a few seconds.
        </p>
        <div style={{ display: "grid", gridTemplateColumns: "repeat(auto-fill, minmax(190px, 1fr))", gap: 10 }}>
          {THEMES.map((t) => (
            <motion.button
              key={t.id}
              type="button"
              whileTap={{ scale: 0.97 }}
              onClick={() => selectTheme(t.id)}
              className="nnc-focus"
              style={{
                textAlign: "left",
                cursor: "pointer",
                border: theme === t.id ? "2px solid #B9832A" : "1px solid #C9C2AC",
                background: "#FBF9F3",
                borderRadius: 10,
                padding: "10px 12px",
                display: "flex",
                flexDirection: "column",
                gap: 8,
              }}
            >
              <div style={{ display: "flex", gap: 5 }}>
                {t.swatch.map((c, i) => (
                  <div key={i} style={{ width: 20, height: 20, borderRadius: 5, background: c, border: "1px solid rgba(0,0,0,0.1)" }} />
                ))}
              </div>
              <div style={{ display: "flex", alignItems: "center", justifyContent: "space-between", gap: 6 }}>
                <span style={{ fontSize: 12.5, fontWeight: 600, color: "#22262B" }}>{t.label}</span>
                {theme === t.id && <Check size={14} color="#B9832A" />}
              </div>
            </motion.button>
          ))}
        </div>
      </div>
    </div>
  );
}
