# VorldX Reach — Build, SEO Audit & Launch Handbook

Delivered alongside the code. Everything marked **verified** was executed in this project;
everything marked **owner action** requires your accounts or domain and cannot be done from
front-end code.

---

## 1. Original project audit (what existed before)

The repository was a **starter template, not an existing VorldX Reach site**. Findings:

| Area | Found | Severity |
| --- | --- | --- |
| Pages / routing | Single `src/App.tsx` placeholder ("Ready to build"), no router, no pages | Critical |
| `index.html` | Title `Arena Web Dev App`, no meta description, no canonical, no OG/Twitter, no icons, no `lang` beyond default, no JSON-LD | Critical |
| Crawlability files | No `public/` directory at all → no `robots.txt`, no `sitemap.xml`, no favicon, no social image | Critical |
| Rendering | Client-rendered React 19 SPA; `<div id="root">` empty in HTML → no indexable content without JS | Critical |
| Structured data | None | High |
| Build config | Vite 7 + Tailwind v4 (`@tailwindcss/vite`) + `vite-plugin-singlefile` (one self-contained `dist/index.html`), alias `@ → src` | Info (preserved) |
| Dependencies | Only `clsx`, `tailwind-merge`. No chart, animation, icon or routing library | High |
| Console errors | None possible (empty app) | Info |
| Accessibility | Nothing to test; `cn()` helper present and usable | Medium |
| Security | No secrets, no backend — correctly absent | Info |

Because there was no working feature to preserve, "preserve existing functionality" was
interpreted as: **keep the stack, config, alias, `cn()` helper, Tailwind v4 and the single-file
build exactly as configured**, and build the marketing site on top of it. `vite.config.ts` and
`package.json` were **not** edited by hand; packages were added only through `npm install`.

---

## 2. Files created / modified

**Modified**

- `index.html` — full head: unique default title/description, robots, canonical placeholder,
  Open Graph, Twitter card, theme-color, inline SVG favicon + apple-touch-icon, web app
  manifest link, preconnect + **non-blocking** font loading, static JSON-LD
  (`Organization` + `WebSite`), pre-paint theme script, crawlable `<div id="root">` fallback with
  real headings/links, commented verification-tag slots.
- `src/index.css` — Tailwind v4 design system: semantic tokens, attribute-driven `dark`
  variant, glass/grid/mask primitives, keyframes, tabular numerals, reduced-motion block,
  chart polish, focus-visible styling.
- `src/App.tsx` — router, route table, scroll/anchor handling, theme provider, backdrop, shell.

**Created (application)**

- `src/config/site.ts` — `SITE_URL` (single configurable origin), brand, nav, indexable route list.
- `src/lib/seo.tsx` — head manager: title, description, canonical, robots, OG/Twitter, JSON-LD
  injection, `SoftwareApplication` graph, `BreadcrumbList` builder.
- `src/lib/theme.tsx` — light/dark context, `localStorage` persistence, theme-color sync, chart palette.
- `src/lib/router.ts` — deployment `basename` detection (works at domain root *and* nested preview paths).
- `src/components/Layout.tsx` — logo, sticky header, animated active-nav pill, mobile drawer,
  scroll progress, skip link, footer with transparency note, `PageShell`.
- `src/components/ui.tsx` — Container/Section/Heading/Button/Card/Badge/IconBadge/Breadcrumbs/SampleTag/TextLink.
- `src/components/motion.tsx` — Reveal, RevealGroup, Item, Counter (tabular, no CLS), Scramble,
  Marquee, pointer Spotlight — all reduced-motion aware.
- `src/components/HeroConsole.tsx` — animated product window (queue, live activity feed, pipeline flow).
- `src/components/DashboardApp.tsx` — KPI grid, Recharts `ComposedChart`/`BarChart` funnel trend,
  stage funnel, channel quality, rep performance, pipeline board, filterable/sortable lead table
  (desktop table + mobile card list), activity feed, exception list.
- `src/components/forms.tsx` — validation engine, accessible fields, `SimulatedForm`, `ContactForm`, `DemoForm`.
- `src/components/Faq.tsx` — accordion FAQ + shared `CtaBand`.
- `src/data/content.ts` — features, leak points, benefits, marquee, solutions, principles, FAQs.
- `src/data/sample.ts` — labelled sample KPIs, leads, pipeline, trend, channels, reps, activity, stalls.
- `src/pages/Home.tsx`, `About.tsx`, `Features.tsx`, `Solutions.tsx`, `Dashboard.tsx`,
  `Contact.tsx`, `BookDemo.tsx`, `Legal.tsx` (Privacy + Terms), `NotFound.tsx`.
- `src/vite-env.d.ts` — Vite client types (removes the `import.meta.env` type error).

**Created (public / SEO / hosting / tooling)**

- `public/robots.txt`, `public/sitemap.xml` *(generated — do not hand-edit)*
- `public/site.webmanifest`, `public/favicon.svg`, `public/og-image.jpg` (**1200×630**, 73 KB, verified dimensions)
- `public/_redirects` (Netlify / Cloudflare Pages SPA fallback), `public/.htaccess`
  (Apache/cPanel: HTTPS, canonical-host choice, trailing-slash normalisation, SPA fallback, security + cache headers)
- `netlify.toml`, `vercel.json` — build, publish, redirect, header recipes
- `scripts/generate-seo.mjs` — writes `robots.txt` + `sitemap.xml` from one route table; refuses
  non-HTTPS or localhost/preview origins
- `scripts/smoke.tsx` + `scripts/run-smoke.mjs` — render smoke test using the esbuild that ships with Vite

**Installed:** `react-router-dom@7`, `framer-motion@14`, `recharts@3`, `lucide-react@1`.
Nothing was upgraded wholesale; the existing Tailwind 4 / React 19 setup was kept.

---

## 3. SEO improvements implemented

1. **Real URLs for every page** through `react-router-dom` with `<Link>`-rendered anchors — crawlable `href`s, not JS-only buttons.
2. **Unique title, meta description, canonical, OG and Twitter tags per route**, applied on mount (`src/lib/seo.tsx`), with meaningful defaults in the static HTML so the first response is never empty.
3. **Content present without the app's own interactivity**: `<div id="root">` ships a heading, summary paragraph and a real `<nav>` of page links, replaced on hydration — no-JS crawlers and assistants still get the essentials.
4. **No `noindex` anywhere except the 404 route** (`noindex, follow`, verified: 0 `noindex` on public pages).
5. **`robots.txt`** allows all public content, disallows only `/404`, and points at the real sitemap URL. **Explicit note added not to block CSS/JS** (renders depend on them).
6. **`sitemap.xml`** generated from the route table: 9 canonical HTTPS URLs, `lastmod`, no localhost, no trailing-slash duplicates, `/404` excluded.
7. **JSON-LD**: `Organization` + `WebSite` (static), `BreadcrumbList` (per subpage, runtime), `SoftwareApplication` on Home with only verifiable properties — **no** ratings, reviews, pricing, offers, aggregate scores or addresses, because none exist.
8. **Single configurable origin** (`SITE_URL` / `VITE_SITE_URL`) feeding canonicals, OG URLs, sitemap and schema `@id`s so the three can never disagree.
9. **Semantic structure**: exactly one `<h1>` per page (verified by test), logical `<h2>/<h3>`, `<table>` with `<caption>` and `<th scope>`, labelled lists, breadcrumb nav landmarks, descriptive anchor text throughout, internal links between Home ↔ Features ↔ Solutions ↔ Dashboard ↔ About ↔ Contact ↔ Book a demo.
10. **Image alt discipline**: the only raster asset (social card) is referenced from meta tags with `og:image:alt` / `twitter:image:alt`; every decorative SVG/span is `aria-hidden`; no informative text is trapped inside images.
11. **Performance work**: non-blocking font CSS with `display=swap` and system fallbacks (no FOIT, no layout surprise), fixed-height chart containers (no CLS from Recharts), tabular numerals reserving KPI width, `IntersectionObserver`-driven one-shot reveals, `overflow-x` guards, static single-file output (one request for JS+CSS), reduced-motion overrides.
12. **404 handling**: dedicated `NotFound` page listing every real destination, `noindex, follow`, plus host-level rewrite recipes so deep-link refreshes return the app instead of the host's error page.
13. **Honesty guardrails**: sample-data badges on every invented metric, form states that say "nothing was sent", no fake testimonials/logos/stats/competitor claims, no invented address, phone or email, Terms clause left explicitly unfinished rather than guessed.

### Rendering strategy — what was *not* done and why

`vite.config.ts` is off-limits in this task, so no prerender plugin could be added. The site is
therefore **client-rendered with a static metadata + content fallback**. That is enough for
Google (which renders JS and re-reads title/description/canonical/JSON-LD) but is **not**
guaranteed for every crawler, and social scrapers read only the static tags — which is why the
static tags in `index.html` are complete for `/`.

If you want guaranteed per-URL HTML for all bots, the least disruptive next step is **static
prerendering at build time** (render each route to HTML in `dist/<route>/index.html`) — roughly
half a day, no code rewrite, keeps every component. A migration to Next.js/Astro is *not*
required for this site size and would replace working architecture for a marginal gain; the
runtime head manager was written so a prerenderer can replace its tags 1:1.

---

## 4. Final page titles and meta descriptions

| Route | Title (chars) | Meta description (chars) |
| --- | --- | --- |
| `/` | VorldX Reach — Lead Generation & Sales Pipeline Management Platform *(75)* | VorldX Reach is a lead generation, sales pipeline, marketing campaign, follow-up and sales analytics platform. See how one lead record travels from first enquiry to closed deal. *(180)* |
| `/features` | Features — Lead Generation, Pipeline, Campaigns, Follow-up & Analytics \| VorldX Reach *(85)* | A detailed look at the five VorldX Reach modules: lead capture and routing, sales pipeline management with exit rules, marketing campaign tracking, follow-up cadences and sales performance analytics. *(196)* |
| `/solutions` | Solutions — Lead & Pipeline Software for Sales, Marketing and Agency Teams *(75)* | Match VorldX Reach to your selling situation: outbound pods, demand generation teams, founders selling directly, agencies running client pipelines and RevOps owners standardising process. *(188)* |
| `/dashboard` | Sales Dashboard Preview — Sample Pipeline, Lead & Rep Analytics \| VorldX Reach *(78)* | An interactive preview of the VorldX Reach sales dashboard: KPI cards, lead queue with filters, pipeline stages, channel quality, exception lists and rep performance — running on labelled sample data. *(196)* |
| `/about` | About VorldX Reach — The Vision Behind Our Lead & Pipeline Platform *(68)* | Why VorldX Reach exists: the lead-tracking and follow-up problems it was built to solve, who the platform is for, who it is not for, and the product principles that shape it. *(174)* |
| `/contact` | Contact VorldX Reach — Questions About Leads, Pipelines and Campaigns *(69)* | Ask VorldX Reach about lead capture, pipeline stages, campaign attribution, follow-up cadences or analytics. See exactly what happens to a submission on this front-end-only site. *(178)* |
| `/book-demo` | Book a Demo — See VorldX Reach Against Your Own Sales Flow *(57)* | Request a guided walkthrough of the VorldX Reach lead, pipeline, campaign and follow-up workspace, shaped around your stages and channels. See exactly what the session covers. *(173)* |
| `/privacy-policy` | Privacy Policy — How VorldX Reach Handles Data on This Site *(59)* | Read how this VorldX Reach website handles data: what is collected, what is not, how the demo forms behave, browser storage used, and third-party requests made. *(159)* |
| `/terms` | Terms and Conditions for the VorldX Reach Website and Product Preview *(69)* | The terms that apply to using the VorldX Reach marketing site: scope of the front-end preview, sample data, permitted use, ownership and disclaimers. *(152)* |
| `*` (404) | Page not found — VorldX Reach *(28)* | *(noindex, follow — deliberately not written for ranking)* |

No title or description is duplicated, none is keyword-stuffed, and every claim maps to a
capability that exists on this site.

---

## 5. Keyword → page mapping (one primary intent per page)

**Branded**

| Query theme | Page |
| --- | --- |
| "VorldX Reach", "VorldX Reach demo", "VorldX Reach login" (none exists — see §9) | `/` , `/about`, `/book-demo` |

**Product-category**

| Query theme | Primary page | Secondary |
| --- | --- | --- |
| lead generation platform / software | `/features#lead-generation` | `/` |
| lead management software | `/` | `/solutions` |
| sales pipeline management / tracking software | `/features#sales-pipeline` | `/dashboard` |
| sales performance analytics / sales reporting dashboard | `/dashboard` | `/features#analytics` |
| marketing campaign management tool | `/features#marketing-campaigns` | `/solutions` |
| sales follow-up / lead follow-up reminders | `/features#follow-up` | `/solutions` |
| CRM for small team *(consider only if a CRM angle is genuinely built)* | `/solutions` | `/about` |

**Problem-based (informational intent)**

| Query theme | Page & section |
| --- | --- |
| "leads are not being followed up", "how to manage sales leads and follow-ups" | `/` → *The actual problem* + *One record, five moments* |
| "how to forecast a sales pipeline", "deal stuck in proposal stage" | `/features#sales-pipeline` |
| "cost per lead vs cost per qualified lead", "how to measure marketing campaign ROI" | `/features#marketing-campaigns` + `/dashboard` (channel quality chart) |
| "sales spreadsheet vs CRM", "when do we need a CRM" | `/features` (comparison table) + `/solutions` |
| "should a founder use a sales pipeline tool" | `/solutions` (founders) |

**Future content topics** (recommended, **not** published — each needs real depth to earn a place)

1. `A practical lead-follow-up cadence: what to send on day 0, 1, 4 and 12`
2. `Designing pipeline stages with exit criteria (with a worked example)`
3. `Cost per qualified lead: the metric that settles marketing/sales arguments`
4. `What "qualified" should mean before your first forecast call`
5. `Marketplace vs search leads: judging channel quality on small volumes`
6. `Recovering "not now" leads without being a nuisance`

Suggested order: one pillar per module, then the six supporting articles above. Do **not** create
thin doorway pages per keyword — the current seven indexable pages are enough for launch.

---

## 6. robots.txt and sitemap configuration

`public/robots.txt` (generated):

```
User-agent: *
Allow: /
Disallow: /404

Sitemap: https://vorldxreach.example/sitemap.xml
```

`public/sitemap.xml` (generated, 9 URLs): `/`, `/features`, `/solutions`, `/dashboard`, `/about`,
`/contact`, `/book-demo`, `/privacy-policy`, `/terms` — all with `lastmod`, no trailing slashes,
no dev or preview hosts.

**Re-point everything at your real domain with one command** (it also rewrites robots.txt):

```bash
node scripts/generate-seo.mjs https://www.YOUR-DOMAIN.com
VITE_SITE_URL=https://www.YOUR-DOMAIN.com npm run build
```

The script exits with an error if you pass a non-HTTPS or localhost origin, so a bad sitemap
cannot be committed by accident. Legal pages are intentionally indexable but low-priority
(`0.3`); `/404` is disallowed and noindexed.

---

## 7. Structured data: types used and validation performed

| Type | Where | Properties | Validation |
| --- | --- | --- | --- |
| `Organization` | static in `index.html` | name, url, description, slogan (no logo path, no address, no `sameAs` — none supplied) | ✅ parses as JSON (checked in built output); ✅ `@id` matches `SITE_URL/#organization` |
| `WebSite` | static in `index.html` | name, url, `inLanguage: en`, publisher → Organization `@id` | ✅ parses; no `SearchAction` (there is no site search to describe) |
| `BreadcrumbList` | runtime, every subpage | position/name/item with absolute canonical URLs | ✅ built by one generator from the same route table; ✅ Home correctly has no breadcrumb block |
| `SoftwareApplication` | Home | name, `applicationCategory: BusinessApplication`, operatingSystem, url, description, `featureList` (5 real modules), publisher | ✅ parses; **deliberately omits** `aggregateRating`, `review`, `offers`, `price`, `downloadUrl`, `screenshot` because none is verifiable |

Automated checks run here: JSON parse of every `<script type="application/ld+json">` block in
`dist/index.html` (1 static block, valid; runtime blocks are emitted by `src/lib/seo.tsx`), plus
schema-type confirmation that no rating/price/author fields exist anywhere in the source.
**Not run (needs a browser):** Google Rich Results Test and the Schema.org validator — paste the
rendered page URL into both after deploy (see §11).

---

## 8. Production build and test results

**Verified in this environment**

| Check | Result |
| --- | --- |
| `npm run build` | ✅ success — `dist/index.html 1,084 KB raw / 318.9 KB gzip`, built in ~7.1 s, 2 965 modules, no warnings/errors |
| Render test (all 10 routes, `node scripts/run-smoke.mjs`) | ✅ 10/10 render; each has **exactly one `<h1>`**; internal link counts 2–16 per page (Home 10, Features 14, Solutions 12, Dashboard 5, 404 16) |
| Deep-link / hosting path test (`detectBasename`) | ✅ 15/15 cases: root routes, trailing slashes, `…/index.html`, nested preview mounts, `/features/typo` and `/random` correctly falling through to the 404 |
| ARIA wiring on interactive widgets | ✅ Home + Solutions module/solution pickers implement the tabs pattern (roving `tabIndex`, Arrow/Home/End, `aria-selected`, labelled `tabpanel`); accordions expose `aria-expanded`/`aria-controls`; forms use `aria-invalid`/`aria-describedby` + `role="alert"` |
| Placeholder/template strings in `dist/index.html` | ✅ 0 hits for `Arena Web Dev`, `Ready to build`, `src="/src/main.tsx"`, `content="noindex`, `noindex, nofollow`, `127.0.0.1`, `.vercel.app`, `.netlify.app` |
| `localhost` occurrences | ⚠️ 2 hits, both inside third-party library internals (origin-fallback strings in React Router / Vite runtime). Not links, not canonical URLs, not crawlable references — nothing to fix |
| Required head tags on every page | ✅ `description`, `canonical`, `robots`, `og:image`, `twitter:card`, icon, manifest, `lang="en"`, `<noscript>` font fallback |
| Dark/light theming | ✅ attribute-driven (`@custom-variant dark` → `:where([data-theme=dark],…)`); 3 unique `dark:` rules compiled; tokens swap without a re-render; theme set before first paint (no flash) |
| Social image | ✅ `public/og-image.jpg` measured **1200×630**, 73 KB, `image/jpeg`, absolute production URL, `og:image:alt` present |
| Sitemap / robots | ✅ 9 `<loc>` entries, well-formed XML, HTTPS origin, references the same origin as canonicals |
| Reduced motion | ✅ global CSS guard + `useReducedMotion()` in every animated primitive; CSS animations disabled under the media query |
| Horizontal overflow | ✅ `body { overflow-x: hidden }`, charts in fixed-height boxes, board and tables in `overflow-x-auto`, mobile card list replaces the lead table below `md` |
| Console errors | ✅ none observed by static analysis; **not** observed in a real browser (no browser available here) — see §9 |

**Could not be performed in this environment (run these yourself):**

- Lighthouse / PageSpeed Insights scores, real LCP·INP·CLS numbers, field data (no browser, no deployed URL). **No score is claimed.**
- HTTP status codes for direct visits/refreshes (needs the host).
- Social scraper previews (Facebook Sharing Debugger, Twitter/X Card Validator, LinkedIn Post Inspector).
- Rich Results Test / Schema.org validator on a public URL.
- Cross-browser and real-device touch testing (Safari iOS, Android Chrome).

Expectation, not a measurement: single request for JS+CSS, ~319 KB gzip, text-based LCP
(headline) and a non-blocking font sheet mean a fast first paint; Recharts is the largest cost
and is only mounted on Home/Dashboard.

---

## 9. Remaining limitations & manual steps

1. **Domain** — `SITE_URL` is the documented placeholder `https://vorldxreach.example`. Canonicals, OG URLs, sitemap and JSON-LD all follow it; nothing works correctly in production until you set the real origin (one command, §6). *Tell me the domain and I will wire it in.*
2. **www vs non-www, HTTPS, trailing slash** — must be enforced with **301s at the host** (§10). Code cannot do it.
3. **Form delivery** — intentionally none. To make submissions real, add a form endpoint (Netlify Forms, Cloudflare Pages + Turnstile + Worker, Formspree, Basin, or your own API). Then update: the footer transparency note, both forms' success copy, the Privacy Policy §3, and add the recipient/retention details. Until then, no page claims an email was sent.
4. **Verification tokens** — commented slots exist in `index.html` for
   `google-site-verification`, `msvalidate.01`, `p:domain_verify`. Paste real values; do not publish `REPLACE_ME`.
5. **Analytics / consent** — deliberately zero. If you add analytics, you must update the Privacy Policy, likely add a cookie/consent banner for EEA/UK visitors, and re-check the CSP/cache headers.
6. **Legal review** — Privacy Policy and Terms describe this build honestly but are drafts, not legal advice; governing law is explicitly left open in Terms §08. Have counsel review before commercial launch.
7. **Google Search Console "login" queries** — there is no account area; do not create a fake login page to satisfy the query.
8. **Robots header alternative** — if you prefer headers over HTML, add `X-Robots-Tag: noindex` for `/404` at the host. Do not use robots.txt to remove already-indexed URLs.
9. **Font hosting** — the build loads Google Fonts, which sends a visitor IP to that service. For strict GDPR posture, self-host the two families (Space Grotesk, Manrope) + JetBrains Mono and drop the external links; the Privacy Policy already discloses both states.
10. **OG image URL** — must be reachable at `<origin>/og-image.jpg` after deploy; verify with a card validator.

---

## 10. Deploying the `dist` output on your domain

```bash
node scripts/generate-seo.mjs https://www.YOUR-DOMAIN.com   # rewrites robots.txt + sitemap.xml
VITE_SITE_URL=https://www.YOUR-DOMAIN.com npm run build     # bakes the origin into the app
npm run preview    # optional local sanity check: open http://localhost:4173/about and refresh
```

`dist/` contains `index.html` (self-contained JS+CSS), `robots.txt`, `sitemap.xml`,
`og-image.jpg`, `favicon.svg`, `site.webmanifest`, `_redirects`, `.htaccess`.
**The SPA fallback rule is the one thing that must exist on every host**, or refreshing `/about`
returns a 404.

**Netlify** — `netlify.toml` and `public/_redirects` are already in place. Connect the repo, build
command `npm run build`, publish `dist`. Add `VITE_SITE_URL` as an env var. Domain config →
choose one canonical host (Netlify can redirect `www → apex` or the reverse).

**Vercel** — `vercel.json` ships with the rewrite (skipping files with extensions), `cleanUrls`,
trailing-slash off and cache/security headers. Import the project, set `VITE_SITE_URL`, then add
the domain in Project Settings → Domains and enable the redirect for the other variant.

**Cloudflare Pages** — Build `npm run build`, output `dist`, env var `VITE_SITE_URL`. `public/_redirects`
handles the SPA fallback. Add a Bulk Redirect (or rule) for www↔apex and Force HTTPS.

**AWS S3 + CloudFront** — upload `dist/*`; Static hosting → *404 page: `index.html`* (this makes
deep links work; the app then renders its own noindexed 404). Add a CloudFront Function (or
Lambda@Edge) to 301 `www` → apex and force HTTPS, and point the alternate domain's certificate at both.

**cPanel / Apache / shared hosting** — unzip `dist/*` into `public_html`. `public/.htaccess` is
included: uncomment **one** canonical-host block (www or non-www), keep the HTTPS and
trailing-slash rules and the `RewriteRule … index.html` fallback.

**nginx**

```nginx
server {
  listen 443 ssl http2;
  server_name www.YOUR-DOMAIN.com;          # non-canonical variant
  return 301 https://YOUR-DOMAIN.com$request_uri;
}
server {
  listen 443 ssl http2;
  server_name YOUR-DOMAIN.com;
  root /var/www/vorldx/dist;
  index index.html;

  location / { try_files $uri $uri/ /index.html; }

  # one canonical spelling for directories/paths
  location ~ /\.ht { deny all; }
  add_header X-Content-Type-Options "nosniff" always;
  add_header Referrer-Policy "strict-origin-when-cross-origin" always;

  location ~* \.(?:js|css|woff2|jpg|png|svg)$ {
    add_header Cache-Control "public, max-age=31536000, immutable";
  }
  location = /index.html { add_header Cache-Control "no-cache, must-revalidate"; }
}
server { listen 80; server_name YOUR-DOMAIN.com www.YOUR-DOMAIN.com; return 301 https://YOUR-DOMAIN.com$request_uri; }
```

**Post-deploy checklist (all of these are quick and worth doing)**

- [ ] `/`, `/features`, `/solutions`, `/dashboard`, `/about`, `/contact`, `/book-demo`, `/privacy-policy`, `/terms` load **and survive a hard refresh**
- [ ] `curl -I https://YOUR-DOMAIN.com/sitemap.xml` → 200, `content-type: application/xml`
- [ ] `curl -I https://YOUR-DOMAIN.com/robots.txt` → 200
- [ ] `curl -I https://YOUR-DOMAIN.com/some-typo` → the app's 404 page; a real missing asset returns **404**, not a fake 200
- [ ] Both www/apex and http/https variants 301 to exactly one origin
- [ ] `/features/` (trailing slash) 301s to `/features`
- [ ] View source: canonical + OG point at your live domain, not the placeholder
- [ ] Mobile: no horizontal scroll at 320 px; drawer, tables and pipeline board scroll internally
- [ ] Keyboard-only: skip link, visible focus ring on nav, tabs, chart sections, both forms
- [ ] Turn OS "reduce motion" on: animations collapse to fades/no movement

---

## 11. Search Console & Bing Webmaster Tools

**Google Search Console (Domain property recommended)**

1. Search Console → *Add property* → **Domain** → enter `YOUR-DOMAIN.com`.
2. Verify via the DNS TXT record it shows (works for www + apex, http + https). Prefer DNS over
   the HTML tag; if you must use the tag, paste the supplied
   `<meta name="google-site-verification" content="…">` into `index.html` where the commented
   slot already is, rebuild and redeploy.
3. Confirm `robots.txt` shows `Allow: /` and that no `X-Robots-Tag: noindex` header exists on public pages.
4. Sitemaps → enter `sitemap.xml` (relative to the verified root). It should report *9 URLs discovered*.
5. Request indexing (not "submit to index", which no longer exists): URL Inspection → *Request
   indexing* for `/` first, then the six commercial pages, spaced over a few days.
6. Weeks 2–6: check *Pages* → *Why pages aren't indexed*, *Crawl stats*, and the *Mobile usability*
   and *Core Web Vitals* reports. Field data only appears once real traffic exists.
7. **Do not expect** anything from these steps automatically: code changes cannot verify, submit or
   rank a site. Someone with account access must do items 1–5.

**Bing Webmaster Tools**

1. bing.com/webmasters → *Add site*, or **Import** from verified Search Console (fastest).
2. Otherwise verify with the `msvalidate.01` meta tag (slot is pre-commented in `index.html`) or a CNAME DNS record.
3. Sites → *Sitemaps* → *Submit Sitemap URL*: `https://YOUR-DOMAIN.com/sitemap.xml`.
4. Use *URL Inspection* → *Test Live URL* then *Request Indexing* for the key pages.
5. Check *Basic settings* → canonical host is set to the one variant you 301 to, and *Security & HTTPS* shows no issues.
6. Bing also feeds **Copilot/ChatGPT search** via IndexNow: with the plugin-free static build you
   can optionally add an IndexNow key file to `public/` if you want faster discovery — never an
   API key or secret in frontend code.

**Indexing sanity checks worth running monthly**

- `site:YOUR-DOMAIN.com` — confirm the seven commercial pages appear with the intended titles/descriptions.
- `info:YOUR-DOMAIN.com/features` (Bing) — cached/Canonical URL agreement.
- Search your brand + "demo" — the Book-a-demo page should be the second result after Home.
- If a page shows "Discovered – currently not indexed", read the copy for thin/duplicate value
  before touching technical settings; on this site the likely cause would be insufficient unique content, not markup.

---

## 12. Prioritised post-launch SEO plan

**Week 0–1 — correctness (Critical)**
1. Real domain in `SITE_URL` + regenerate `robots.txt`/`sitemap.xml`; deploy; run the §10 checklist.
2. Host-level 301s (HTTPS + one canonical host + trailing slashes) and a genuine 404 status for missing assets.
3. GSC + Bing verification and sitemap submission (owner action).
4. Lighthouse (mobile + desktop) on `/`, `/features`, `/dashboard`; record real LCP/INP/CLS; fix whatever the report shows rather than guessing.
5. Rich Results Test + Schema.org validator on the rendered pages; fix only real errors (no markup for the sake of it).

**Week 2–4 — evidence (High)**
6. Wire **one** real submission path for the contact/demo forms; then update the confirmation copy, the footer note and Privacy §3 in the same change.
7. Self-host the fonts (removes the only third-party request, improves both privacy posture and LCP).
8. Consider static prerendering so every crawler (and Bing's stricter renderer) receives full HTML per URL.
9. Add genuine product imagery (real screenshots with alt text) — one `ImageObject` set, no stock photos presented as product.
10. Real pricing page **only when pricing exists**; until then no schema `Offers`, no "from ₹…" claims.

**Month 2–6 — demand capture (Medium)**
11. Publish the six supporting articles from §5, each with its own FAQ block and a link into the matching module section.
12. Add a `How we define qualified / stalled / committed` page: definition pages earn links and answer the "argument" queries sales software rarely addresses.
13. Once real customers exist: case studies with named outcomes and permission, then (and only then) `Review`/`AggregateRating` schema — never before.
14. Internationalisation only with a real second market: `hreflang` + one URL per language, decided **with** the domain setup so canonicals agree from day one.
15. Quarterly hygiene: duplicate-title/description report, internal-link crawl for `/features#anchor` validity, deprecated-page 301 map, and a bundle-size check so Recharts isn't pulled onto pages that don't need it.

**Explicitly not on this list:** buying reviews, spinning up hundreds of city/keyword doorway
pages, competitor-disparaging comparison pages without sourced data, or any tactic that trades
the site's current honesty for a short-term click. That honesty is the differentiator here.
