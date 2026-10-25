"use client";
import Link from "next/link";
import { Phone, MessageCircle, Mail, MapPin, Printer, ClipboardList } from "lucide-react";
import { motion } from "framer-motion";
import { useShopSettings } from "@/components/SettingsProvider";

export default function PublicHeader() {
  const { settings } = useShopSettings();

  return (
    <motion.div
      initial={{ opacity: 0, y: -10 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.35 }}
      style={{ padding: "26px 22px", background: "var(--nnc-ink)", color: "var(--nnc-card)" }}
    >
      <div style={{ maxWidth: 760, margin: "0 auto" }}>
        <div style={{ display: "flex", alignItems: "center", gap: 10, marginBottom: 6 }}>
          <div
            style={{
              width: 40,
              height: 40,
              borderRadius: 10,
              background: "var(--nnc-gold)",
              display: "flex",
              alignItems: "center",
              justifyContent: "center",
              flexShrink: 0,
            }}
          >
            <Printer size={20} color="var(--nnc-ink)" />
          </div>
          <h1 className="font-display" style={{ fontSize: 24, fontWeight: 800, margin: 0, color: "var(--nnc-card)" }}>
            {settings.name}
          </h1>
        </div>

        <div style={{ fontSize: 13, color: "var(--nnc-on-ink-soft)", display: "flex", gap: 5, alignItems: "center", marginBottom: 6 }}>
          <MapPin size={13} /> {settings.address}
        </div>

        <div style={{ fontSize: 13, color: "var(--nnc-on-ink-soft)", display: "flex", gap: 16, flexWrap: "wrap" }}>
          {/* tel: link - if the device has multiple calling apps (dialer, WhatsApp calling, etc)
              the OS itself will show a chooser. That's native browser/OS behavior. */}
          <a href={`tel:+${settings.whatsappNumber}`} className="nnc-focus" style={contactLinkStyle}>
            <Phone size={13} /> {settings.phone}
          </a>
          <a
            href={`https://wa.me/${settings.whatsappNumber}`}
            target="_blank"
            rel="noopener noreferrer"
            className="nnc-focus"
            style={contactLinkStyle}
          >
            <MessageCircle size={13} /> WhatsApp
          </a>
          <a href={`mailto:${settings.email}`} className="nnc-focus" style={contactLinkStyle}>
            <Mail size={13} /> {settings.email}
          </a>
        </div>

        <div style={{ marginTop: 16 }}>
          <Link
            href="/status"
            className="nnc-focus"
            style={{
              display: "inline-flex",
              alignItems: "center",
              justifyContent: "center",
              gap: 8,
              background: "var(--nnc-gold)",
              color: "var(--nnc-ink)",
              textDecoration: "none",
              borderRadius: 9,
              padding: "10px 15px",
              fontSize: 13.5,
              fontWeight: 800,
              boxShadow: "0 2px 8px rgba(0,0,0,0.16)",
            }}
          >
            <ClipboardList size={16} /> Track My Order
          </Link>
        </div>
      </div>
    </motion.div>
  );
}

const contactLinkStyle = {
  display: "flex",
  alignItems: "center",
  gap: 5,
  color: "var(--nnc-on-ink-soft)",
  textDecoration: "none",
};
