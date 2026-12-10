export type PublicSeoConfig = {
  defaultMetaTitle?: string;
  defaultMetaDescription?: string;
  defaultCanonicalUrl?: string;
  defaultOpenGraphImage?: string;
  indexingAllowed?: boolean;
};

export type PublicSystemConfig = {
  general?: Record<string, unknown>;
  branding?: Record<string, string>;
  seo?: PublicSeoConfig;
};

let inFlightRequest: Promise<PublicSystemConfig | null> | null = null;
let cachedConfig: PublicSystemConfig | null = null;

/**
 * Deduplicate concurrent `/api/public/system-config` requests across consumers
 * (e.g., PublicSystemBranding and useSeo) while allowing failed requests to retry.
 */
export function loadPublicSystemConfig(): Promise<PublicSystemConfig | null> {
  if (cachedConfig) return Promise.resolve(cachedConfig);
  if (!inFlightRequest) {
    const apiBase = (import.meta as { env?: Record<string, string | undefined> }).env?.VITE_API_URL || "";
    inFlightRequest = fetch(`${apiBase}/api/public/system-config`)
      .then((response) => (response.ok ? (response.json() as Promise<PublicSystemConfig>) : null))
      .then((data) => {
        if (data) cachedConfig = data;
        return data;
      })
      .catch(() => null)
      .finally(() => {
        inFlightRequest = null;
      });
  }
  return inFlightRequest;
}

export function updatePublicSeoConfig(seo: PublicSeoConfig) {
  cachedConfig = { ...(cachedConfig || {}), seo };
}

export function resetPublicSystemConfigCache() {
  inFlightRequest = null;
  cachedConfig = null;
}
