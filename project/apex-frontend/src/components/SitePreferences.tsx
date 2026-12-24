"use client";

import { useEffect } from "react";

export function SitePreferences() {
  useEffect(() => {
    const apply = () => {
      try {
        const settings = JSON.parse(localStorage.getItem("apex_admin_settings") || "null") as { accent?: string; siteName?: string } | null;
        if (settings?.accent && /^#[0-9a-f]{6}$/i.test(settings.accent)) document.documentElement.style.setProperty("--accent-apex", settings.accent);
        if (settings?.siteName) document.title = `${settings.siteName} — Premium Motoring Atelier`;
      } catch { /* Ignore malformed local demo settings. */ }
    };
    apply();
    window.addEventListener("apex-demo-settings-updated", apply);
    window.addEventListener("storage", apply);
    return () => { window.removeEventListener("apex-demo-settings-updated", apply); window.removeEventListener("storage", apply); };
  }, []);
  return null;
}
