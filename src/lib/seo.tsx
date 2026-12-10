import { useEffect } from "react";
import { SITE_URL } from "@/config/site";
import { loadPublicSystemConfig, updatePublicSeoConfig, type PublicSystemConfig } from "@/lib/systemConfig";

/**
 * Runtime document-head manager (title, description, canonical, robots,
 * Open Graph, Twitter, JSON-LD).
 *
 * Honest scope note: a client-rendered React app updates the head *after*
 * hydration. Googlebot renders JS and re-reads title/description/canonical,
 * but other crawlers and most social scrapers do not. For guaranteed
 * per-URL HTML for every crawler, add static prerendering at build time
 * (see SEO-AUDIT.md → "Rendering strategy"). The tags below are written so
 * that a prerenderer or an edge renderer can replace them 1:1 unchanged.
 */

export type Crumb = { name: string; url: string };

export type PageSeo = {
  title: string;
  description: string;
  /** Route path, e.g. "/features". Used for the canonical URL. */
  path: string;
  /** Extra JSON-LD graph appended to the page. */
  schema?: Record<string, unknown>[];
  breadcrumbs?: Crumb[];
  robots?: string;
  ogType?: "website" | "article";
  /** Overrides the default summary_large_image card (not used today, kept explicit). */
  imageAlt?: string;
};

export const OG_IMAGE = `${SITE_URL}/og-vorldx-reach.png`;
type PublicSeoDefaults = PublicSystemConfig;

export const DEFAULT_IMAGE_ALT =
  "VorldX Reach — India's Tech Sales Network & Lead Management Platform";

function upsertMeta(kind: "name" | "property", key: string, content: string) {
  let el = document.head.querySelector<HTMLMetaElement>(`meta[${kind}="${key}"]`);
  if (!el) {
    el = document.createElement("meta");
    el.setAttribute(kind, key);
    document.head.appendChild(el);
  }
  el.setAttribute("content", content);
}

function upsertLink(rel: string, href: string) {
  let el = document.head.querySelector<HTMLLinkElement>(`link[rel="${rel}"]`);
  if (!el) {
    el = document.createElement("link");
    el.setAttribute("rel", rel);
    document.head.appendChild(el);
  }
  el.setAttribute("href", href);
}

function setJsonLd(id: string, data: unknown) {
  let el = document.getElementById(id) as HTMLScriptElement | null;
  if (!data) {
    el?.remove();
    return;
  }
  if (!el) {
    el = document.createElement("script");
    el.id = id;
    el.type = "application/ld+json";
    document.head.appendChild(el);
  }
  el.textContent = JSON.stringify(data);
}

export const abs = (path: string) => {
  const canonicalPath = path.replace(/\/+$/, "").toLowerCase() || "/";
  return `${SITE_URL}${canonicalPath === "/" ? "/" : canonicalPath}`;
};

export function breadcrumbGraph(name: string, crumbs: Crumb[], path: string) {
  return {
    "@context": "https://schema.org",
    "@type": "BreadcrumbList",
    itemListElement: crumbs.map((c, i) => ({
      "@type": "ListItem",
      position: i + 1,
      name: c.name,
      item: abs(c.url),
    })).concat({
      "@type": "ListItem",
      position: crumbs.length + 1,
      name,
      item: abs(path),
    } as never),
  };
}

export function applySeo(page: PageSeo, defaults?: PublicSeoDefaults | null) {
  const {
    title,
    description,
    path,
    schema = [],
    breadcrumbs,
    robots,
    ogType = "website",
    imageAlt = DEFAULT_IMAGE_ALT,
  } = page;

  const seo = defaults?.seo;
  const canonicalBase = seo?.defaultCanonicalUrl?.replace(/\/+$/, "");
  const url = canonicalBase ? `${canonicalBase}${abs(path).slice(SITE_URL.length)}` : abs(path);
  const effectiveTitle = title || seo?.defaultMetaTitle || "VorldX Reach";
  const effectiveDescription = description || seo?.defaultMetaDescription || "";
  const effectiveRobots = robots || (seo?.indexingAllowed === false ? "noindex, follow" : "index, follow, max-image-preview:large, max-snippet:-1");
  const image = seo?.defaultOpenGraphImage || OG_IMAGE;
  document.title = effectiveTitle;
  upsertMeta("name", "description", effectiveDescription);
  upsertMeta("name", "robots", effectiveRobots);
  upsertLink("canonical", url);

  upsertMeta("property", "og:url", url);
  upsertMeta("property", "og:title", effectiveTitle);
  upsertMeta("property", "og:description", effectiveDescription);
  upsertMeta("property", "og:type", ogType);
  upsertMeta("property", "og:image", image);
  upsertMeta("property", "og:image:alt", imageAlt);
  upsertMeta("name", "twitter:card", "summary_large_image");
  upsertMeta("name", "twitter:title", effectiveTitle);
  upsertMeta("name", "twitter:description", effectiveDescription);
  upsertMeta("name", "twitter:image", image);
  upsertMeta("name", "twitter:image:alt", imageAlt);

  if (breadcrumbs?.length) {
    setJsonLd("vx-breadcrumbs", breadcrumbGraph(title.split(" — ")[0], breadcrumbs, path));
  } else {
    setJsonLd("vx-breadcrumbs", null);
  }

  setJsonLd("vx-page-graph", schema.length ? { "@context": "https://schema.org", "@graph": schema } : null);
}

export function useSeo(page: PageSeo) {
  const { title, description, path, robots, ogType, imageAlt } = page;
  const key = `${title}|${description}|${path}|${robots}|${ogType}|${imageAlt}`;
  useEffect(() => {
    let active = true;
    const onDefaultsUpdated = (event: Event) => {
      const seo = (event as CustomEvent<NonNullable<PublicSeoDefaults["seo"]>>).detail;
      updatePublicSeoConfig(seo);
      applySeo(page, { seo });
    };
    window.addEventListener("vorldx-seo-defaults-updated", onDefaultsUpdated);
    applySeo(page);
    void loadPublicSystemConfig().then(defaults => { if (active && defaults) applySeo(page, defaults); });
    return () => { active = false; window.removeEventListener("vorldx-seo-defaults-updated", onDefaultsUpdated); };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [key]);
}

/** SoftwareApplication block: only factual, verifiable product properties.
 *  No ratings, reviews, pricing or offerCount are published because none exist. */
export function softwareApplicationSchema() {
  return {
    "@type": "SoftwareApplication",
    name: "VorldX Reach",
    applicationCategory: "BusinessApplication",
    operatingSystem: "Web — any modern desktop or mobile browser",
    url: SITE_URL + "/",
    description:
      "Tech market enablement platform and performance-based sales network connecting innovative software, SaaS, and hardware products with target users across India.",
    featureList: [
      "Nationwide sales execution and representation",
      "Lead generation and pipeline management",
      "Sales performance telemetry and real-time reporting",
      "Market expansion and distribution strategy",
      "Structured 5-pillar operational framework",
    ],
    publisher: { "@id": `${SITE_URL}/#organization` },
  };
}

export function faqPageSchema(items: readonly { q: string; a: string }[]) {
  return {
    "@type": "FAQPage",
    mainEntity: items.map((item) => ({
      "@type": "Question",
      name: item.q,
      acceptedAnswer: {
        "@type": "Answer",
        text: item.a,
      },
    })),
  };
}
