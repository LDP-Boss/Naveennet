"use client";
import { useEffect } from "react";

export default function PwaRegister() {
  useEffect(() => {
    if (typeof window === "undefined" || !("serviceWorker" in navigator)) return;
    navigator.serviceWorker.register("/sw.js").catch(() => {
      // Non-fatal — the site works fine without the service worker, it just
      // won't be installable or able to receive push notifications.
    });
  }, []);

  return null;
}
