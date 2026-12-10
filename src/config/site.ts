/**
 * Single source of truth for brand + deployment configuration.
 *
 * SITE_URL is the ONE place the production origin is defined.
 * It is intentionally a clearly-marked placeholder until the owner confirms
 * the real host: set VITE_SITE_URL at build time (e.g.
 * `VITE_SITE_URL=https://www.example.com npm run build`) and every canonical
 * URL, Open Graph tag, sitemap entry and JSON-LD id follows automatically.
 */
const envUrl = (import.meta.env as Record<string, string | undefined>)?.VITE_SITE_URL;

/** OWNER ACTION: replace with the real production origin (HTTPS, one host only). */
export const SITE_URL = (envUrl && envUrl.trim().replace(/\/+$/, "")) || "https://www.vorldxreach.com";

/** True while the placeholder host is still in use — surfaced in the SEO notes banner. */
export const IS_PLACEHOLDER_DOMAIN = SITE_URL.includes("vorldxreach.example");

export const BRAND = {
  name: "VorldX Reach",
  short: "VorldX",
  tagline: "Turn Every Lead Into Growth",
  description:
    "VorldX Reach is a tech-based market enablement company building India's first structured, multi-tier sales network for tech product creators.",
  language: "en",
  /** Only channels that genuinely exist are listed. */
  contact: {
    demoPath: "/book-demo",
    email: "reach@vorldx.com",
    location: "Lucknow, UP, India",
    responseExpectation:
      "Messages are saved securely for the VorldX Reach team to review and follow up.",
  },
} as const;

export type NavItem = {
  label: string;
  to?: string;
  hint?: string;
  external?: boolean;
  children?: { label: string; to: string; hint: string }[];
};

export const PRIMARY_NAV: NavItem[] = [
  { label: "Home", to: "/", hint: "VorldX Reach home" },
  { label: "About Us", to: "/about", hint: "Our vision & mission" },
  {
    label: "Our Model",
    hint: "Execution architecture & plans",
    children: [
      { label: "ABCDE Structure", to: "/infrastructure", hint: "Operational framework" },
      { label: "USP", to: "/usp", hint: "Unique selling proposition" },
      { label: "Strategy Plan", to: "/strategy", hint: "Market strategy" },
      { label: "How We Work", to: "/how-we-work", hint: "5-step execution model" },
      { label: "Monitoring System", to: "/monitoring", hint: "CRM & tracking" },
      { label: "Features", to: "/features", hint: "Lead & pipeline modules" },
      { label: "Solutions", to: "/solutions", hint: "Team playbooks" },
    ],
  },
  { label: "Team & Network", to: "/team-network", hint: "Network opportunities" },
  { label: "How to Join us", to: "/join-us", hint: "Partner & join network" },
  { label: "VorldX.Store", to: "https://vorldx.store/", hint: "VorldX ecosystem store", external: true },
];

export type FooterNavItem = { label: string; to: string; hint: string };

export const SECONDARY_NAV: NavItem[] = [];

export const FOOTER_NAV: { title: string; items: FooterNavItem[] }[] = [
  {
    title: "Product",
    items: [
      { label: "Platform overview", to: "/", hint: "Home" },
      { label: "Features", to: "/features", hint: "Modules" },
      { label: "Solutions", to: "/solutions", hint: "Team playbooks" },
      { label: "Support Organizations", to: "/support-organizations", hint: "How we support companies" },
    ],
  },
  {
    title: "Company",
    items: [
      { label: "About VorldX Reach", to: "/about", hint: "Vision and mission" },
      { label: "Careers", to: "/careers", hint: "Current openings" },
      { label: "Book a demo", to: "/book-demo", hint: "Walkthrough" },
      { label: "Contact", to: "/contact", hint: "Questions & inquiries" },
    ],
  },
  {
    title: "Legal",
    items: [
      { label: "Privacy Policy", to: "/privacy-policy", hint: "Data handling" },
      { label: "Terms and Conditions", to: "/terms-and-conditions", hint: "Use of this site" },
    ],
  },
];

/** Routes that search engines should index. Keep in sync with sitemap.xml. */
export const INDEXABLE_ROUTES = [
  "/",
  "/about",
  "/infrastructure",
  "/usp",
  "/strategy",
  "/how-we-work",
  "/monitoring",
  "/team-network",
  "/join-us",
  "/support-organizations",
  "/careers",
  "/features",
  "/solutions",
  "/contact",
  "/book-demo",
  "/privacy-policy",
  "/terms-and-conditions",
] as const;

export const NOINDEX_ROUTES = ["/admin", "/404"] as const;

