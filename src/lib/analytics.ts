const GA_ID = (import.meta.env.VITE_GA_MEASUREMENT_ID || "").trim();

declare global {
  interface Window {
    dataLayer?: unknown[];
    gtag?: (...args: unknown[]) => void;
  }
}

let initialized = false;

export function initGA(): void {
  if (!GA_ID || typeof window === "undefined" || typeof document === "undefined" || initialized) {
    return;
  }
  initialized = true;

  window.dataLayer = window.dataLayer || [];
  if (!window.gtag) {
    window.gtag = function gtag(...args: unknown[]) {
      window.dataLayer!.push(args);
    };
  }

  const existing = document.querySelector(`script[src*="googletagmanager.com/gtag/js?id=${GA_ID}"]`);
  if (!existing) {
    const script = document.createElement("script");
    script.async = true;
    script.src = `https://www.googletagmanager.com/gtag/js?id=${encodeURIComponent(GA_ID)}`;
    document.head.appendChild(script);
  }

  window.gtag("js", new Date());
  window.gtag("config", GA_ID, { send_page_view: false });
}

export function trackPageView(path: string, title?: string): void {
  if (!GA_ID || typeof window === "undefined" || path.toLowerCase().startsWith("/admin")) {
    return;
  }
  if (!initialized) initGA();
  window.gtag?.("event", "page_view", {
    page_path: path,
    page_title: title || document.title,
  });
}

export function trackEvent(eventName: string, params?: Record<string, unknown>): void {
  if (!GA_ID || typeof window === "undefined") {
    return;
  }
  if (window.location.pathname.toLowerCase().startsWith("/admin")) {
    return;
  }
  if (!initialized) initGA();
  window.gtag?.("event", eventName, params);
}
