export const STATIC_SITEMAP_ROUTES = [
  { path: "/", changefreq: "weekly", priority: "1.0" },
  { path: "/about", changefreq: "monthly", priority: "0.9" },
  { path: "/infrastructure", changefreq: "monthly", priority: "0.85" },
  { path: "/usp", changefreq: "monthly", priority: "0.85" },
  { path: "/strategy", changefreq: "monthly", priority: "0.85" },
  { path: "/how-we-work", changefreq: "monthly", priority: "0.85" },
  { path: "/monitoring", changefreq: "monthly", priority: "0.85" },
  { path: "/team-network", changefreq: "monthly", priority: "0.85" },
  { path: "/join-us", changefreq: "monthly", priority: "0.8" },
  { path: "/support-organizations", changefreq: "monthly", priority: "0.8" },
  { path: "/careers", changefreq: "monthly", priority: "0.8" },
  { path: "/features", changefreq: "monthly", priority: "0.7" },
  { path: "/solutions", changefreq: "monthly", priority: "0.7" },
  { path: "/contact", changefreq: "yearly", priority: "0.6" },
  { path: "/book-demo", changefreq: "yearly", priority: "0.6" },
  { path: "/privacy-policy", changefreq: "yearly", priority: "0.3" },
  { path: "/terms-and-conditions", changefreq: "yearly", priority: "0.3" },
];

export function jobSlugFor(job) {
  return [job.title, job.department, job.location].filter(Boolean).join(" ")
    .normalize("NFD").replace(/[\u0300-\u036f]/g, "")
    .toLowerCase().replace(/[^a-z0-9]+/g, "-").replace(/^-|-$/g, "") || "job-opening";
}

export function uniqueJobSlugFor(job, allJobs) {
  const base = jobSlugFor(job);
  const matches = allJobs.filter((item) => jobSlugFor(item) === base);
  if (matches.length <= 1) return base;
  const ordered = [...matches].sort((a, b) => {
    const da = new Date(a.publishedAt || a.createdAt || 0).getTime() || 0;
    const db = new Date(b.publishedAt || b.createdAt || 0).getTime() || 0;
    return da - db || String(a.id).localeCompare(String(b.id));
  });
  return ordered[0]?.id === job.id ? base : `${base}--${String(job.id).slice(0, 8).toLowerCase()}`;
}

function escapeXml(value) {
  return String(value)
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;")
    .replace(/"/g, "&quot;")
    .replace(/'/g, "&apos;");
}

function formatLastmod(value) {
  if (!value) return undefined;
  const date = new Date(value);
  return Number.isFinite(date.getTime()) ? date.toISOString().slice(0, 10) : undefined;
}

export function buildSitemapXml(jobs = [], siteUrl = "https://www.vorldxreach.com") {
  const origin = String(siteUrl || "https://www.vorldxreach.com").replace(/\/+$/, "");
  const publishedJobs = jobs.filter((job) => job?.status === "Published");

  const entries = [
    ...STATIC_SITEMAP_ROUTES.map((route) => ({
      loc: `${origin}${route.path}`,
      changefreq: route.changefreq,
      priority: route.priority,
    })),
    ...publishedJobs.map((job) => ({
      loc: `${origin}/careers/${encodeURIComponent(uniqueJobSlugFor(job, publishedJobs))}`,
      lastmod: formatLastmod(job.updatedAt || job.publishedAt || job.createdAt),
      changefreq: "weekly",
      priority: "0.75",
    })),
  ];

  const lines = entries.map((entry) => {
    const parts = [`<loc>${escapeXml(entry.loc)}</loc>`];
    if (entry.lastmod) parts.push(`<lastmod>${entry.lastmod}</lastmod>`);
    if (entry.changefreq) parts.push(`<changefreq>${entry.changefreq}</changefreq>`);
    if (entry.priority) parts.push(`<priority>${entry.priority}</priority>`);
    return `  <url>${parts.join("")}</url>`;
  });

  return `<?xml version="1.0" encoding="UTF-8"?>\n<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">\n${lines.join("\n")}\n</urlset>\n`;
}
