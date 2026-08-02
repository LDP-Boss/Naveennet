"use client";
import { createContext, useContext, useEffect, useRef, useState } from "react";
import { BUSINESS } from "@/lib/business";
import { applyThemeVars, getTheme, DEFAULT_THEME_ID } from "@/lib/themes";

// Falls back to the static defaults in lib/business.js (env vars) until the
// first fetch resolves, and again if the request ever fails — the site
// never breaks just because Supabase is briefly unreachable.
const FALLBACK = {
  business_name: BUSINESS.name,
  address: BUSINESS.address,
  phone: BUSINESS.phone,
  whatsapp_number: BUSINESS.whatsappNumber,
  email: BUSINESS.email,
  upi_id: BUSINESS.upiId,
  theme: DEFAULT_THEME_ID,
};

const SettingsContext = createContext({ settings: FALLBACK, loaded: false, refresh: () => {} });

export function useShopSettings() {
  return useContext(SettingsContext);
}

export default function SettingsProvider({ children, pollMs = 5000 }) {
  const [settings, setSettings] = useState(FALLBACK);
  const [loaded, setLoaded] = useState(false);
  const lastThemeRef = useRef(null);

  async function load() {
    try {
      const res = await fetch("/api/settings", { cache: "no-store" });
      const data = await res.json();
      if (data.settings) {
        setSettings(data.settings);
        setLoaded(true);
      }
    } catch {
      // Keep showing whatever we already have (or the static fallback).
    }
  }

  useEffect(() => {
    load();
    // Poll so a shop-details or theme change the owner makes in Admin shows
    // up on the live site within seconds, with no rebuild or hard refresh.
    const id = setInterval(load, pollMs);
    return () => clearInterval(id);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  useEffect(() => {
    const theme = settings.theme || DEFAULT_THEME_ID;
    if (theme !== lastThemeRef.current) {
      applyThemeVars(theme);
      lastThemeRef.current = theme;
      const themeObj = getTheme(theme);
      const metaTag = document.querySelector('meta[name="theme-color"]');
      if (metaTag && themeObj) {
        metaTag.setAttribute("content", themeObj.vars["--nnc-ink"]);
      }
    }
  }, [settings.theme]);

  const value = {
    settings: {
      name: settings.business_name,
      address: settings.address,
      phone: settings.phone,
      whatsappNumber: settings.whatsapp_number,
      whatsappDisplay: settings.phone,
      email: settings.email,
      upiId: settings.upi_id,
      theme: settings.theme || DEFAULT_THEME_ID,
      razorpayEnabled: !!settings.razorpay_enabled,
    },
    loaded,
    refresh: load,
  };

  return <SettingsContext.Provider value={value}>{children}</SettingsContext.Provider>;
}
