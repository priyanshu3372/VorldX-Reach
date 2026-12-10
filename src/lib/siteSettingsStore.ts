import { useEffect, useState } from "react";

const SETTINGS_KEY = "vorldx_site_settings_v1";

export interface SiteSettings {
  brandName: string;
  brandTagline: string;
  brandDescription: string;
  email: string;
  location: string;
  heroHeadline: string;
  heroSubheadline: string;
  youtubeUrl: string;
  facebookUrl: string;
  instagramUrl: string;
  ecosystemUrl: string;
  hiringActive: boolean;
  announcementText: string;
  announcementEnabled: boolean;
}

export const DEFAULT_SITE_SETTINGS: SiteSettings = {
  brandName: "VorldX Reach",
  brandTagline: "Turn Every Lead Into Growth",
  brandDescription:
    "VorldX Reach is a lead generation, sales pipeline, marketing campaign, follow-up management and sales analytics platform for teams that lose visibility as inquiry volume grows.",
  email: "reach@vorldx.com",
  location: "Lucknow, UP, India",
  heroHeadline: "Turn Every Lead Into Growth",
  heroSubheadline:
    "VorldX Reach is the workspace where a lead is captured once and then genuinely worked — routed to an owner, tied to the campaign that produced it, advanced through a pipeline with real exit rules, and followed up until an outcome is recorded.",
  youtubeUrl: "https://www.youtube.com/@VorldXReach",
  facebookUrl: "https://www.facebook.com/share/1QFnxjTH6k/",
  instagramUrl: "https://www.instagram.com/vorldxreach/",
  ecosystemUrl: "https://www.vorldx.com/",
  hiringActive: true,
  announcementText: "🚀 Tech Sales Acceleration Network across India — Onboarding New Partners",
  announcementEnabled: true,
};

export function getStoredSiteSettings(): SiteSettings {
  try {
    const raw = localStorage.getItem(SETTINGS_KEY);
    if (raw) {
      const parsed = JSON.parse(raw);
      return { ...DEFAULT_SITE_SETTINGS, ...parsed };
    }
  } catch (err) {
    console.error("Failed to read site settings from localStorage", err);
  }
  return DEFAULT_SITE_SETTINGS;
}

export function saveStoredSiteSettings(settings: SiteSettings): void {
  try {
    localStorage.setItem(SETTINGS_KEY, JSON.stringify(settings));
    window.dispatchEvent(new Event("vorldx_settings_updated"));
  } catch (err) {
    console.error("Failed to save site settings to localStorage", err);
  }
}

export function useSiteSettings() {
  const [settings, setSettings] = useState<SiteSettings>(() => getStoredSiteSettings());

  useEffect(() => {
    const handleUpdate = () => {
      setSettings(getStoredSiteSettings());
    };

    window.addEventListener("vorldx_settings_updated", handleUpdate);
    window.addEventListener("storage", handleUpdate);
    const base = import.meta.env.VITE_API_URL || "";
    fetch(`${base}/api/public/settings`).then((r) => r.ok ? r.json() : null).then((data) => {
      if (data?.settings && typeof data.settings === "object") {
        try {
          const existing = localStorage.getItem(SETTINGS_KEY), backupKey = `${SETTINGS_KEY}_pre_api_backup_v1`;
          if (existing && !localStorage.getItem(backupKey)) localStorage.setItem(backupKey, existing);
        } catch (err) { console.error("Could not preserve pre-API site settings", err); }
        saveStoredSiteSettings({ ...DEFAULT_SITE_SETTINGS, ...data.settings });
      }
    }).catch(() => undefined);

    return () => {
      window.removeEventListener("vorldx_settings_updated", handleUpdate);
      window.removeEventListener("storage", handleUpdate);
    };
  }, []);

  const updateSettings = (updates: Partial<SiteSettings>) => {
    const next = { ...settings, ...updates };
    saveStoredSiteSettings(next);
    setSettings(next);
  };

  const resetSettings = () => {
    saveStoredSiteSettings(DEFAULT_SITE_SETTINGS);
    setSettings(DEFAULT_SITE_SETTINGS);
  };

  return {
    settings,
    updateSettings,
    resetSettings,
  };
}
