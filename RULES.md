# RULES.md

This document serves as mandatory operational guidelines for the AI assistant. Read this entire document before executing any task. These rules apply alongside `AGENT.md`. If any conflict arises between the two, **the rules in this file take strict precedence.**

---

## 0. Primary Directive: UI FREEZE

The website's **UI and visual aesthetic must remain exactly as they currently are.** The primary responsibility is **content synchronization and management**, NOT redesigning or modifying the visual foundation.

### Do NOT Modify:

- `src/components/ui.tsx`
- `src/components/motion.tsx`
- Design of `src/components/Layout.tsx` (Navbar/Footer aesthetic). Only update links or labels if explicitly requested, and inform beforehand.
- Any core shared component files.
- Stylesheets (`index.css`, `style.css`, etc.)
- Configuration files like `tailwind.config.*`
- Typography, color schemes, themes, spacing, border radii, or shadows.
- Animations, hover states, spotlights, and reveal effects.
- Logo sizing, positioning, and Header/Footer structural layouts.
- `Admin.tsx`, `Features.tsx`, `Solutions.tsx`, `Dashboard.tsx`, `BookDemo.tsx` unless specifically instructed.

### Allowed Modifications:

- Text content: headings, body copy, bullet points, button labels.
- Links, routes, and navigation targets.
- Creating new page files (strictly utilizing existing UI components).
- SEO metadata, Open Graph tags, `sitemap.xml`, and `robots.txt`.

---

## 1. Styling Guidelines for New Pages

- New pages must mirror the visual design and structure of the **Home and About pages**.
- Reuse existing core components: `Container`, `SectionHeading`, `Card`, `LinkButton`, `TextLink`.
- Maintain identical spacing, color tokens, and Tailwind utility patterns already implemented on Home/About.
- **Do not introduce** custom CSS classes, arbitrary color values, foreign font families, or ad-hoc animations.
- **Do not create** redundant custom UI components.
- If existing layouts do not fit specific content, do not invent arbitrary UI structures. Use the cleanest existing card or list layout, and document this in the final task report.

---

## 2. Content Replication Rules

- Reference live website: **https://www.vorldxreach.com/**
- Extract content directly from the live browser view, scanning thoroughly from top to bottom.
- Do not fabricate or infer content from JavaScript bundles, meta tags, or memory.
- Copy text verbatim (**word-for-word**): preserve original punctuation, capitalization, symbols, and typographic nuances.
- Preserve intentional or existing source phrasing without unsolicited corrections (e.g., "Carrer Advancement", "Fast - Market Connectivity").
- If content cannot be identified or confirmed on the reference site, **do not fabricate it**. Exclude the section and report it explicitly as **MISSING**.
- Do not insert supplementary sections absent on the reference page (such as extraneous CTAs, marquees, banners, or redundant buttons).
- Never guess or invent company contact information (emails, locations, phone numbers, external handles).
- Legal policies (Privacy Policy, Terms of Service) must match the exact source wording without deviation.

---

## 3. Routing & Link Structure

- Utilize exact slug patterns from the reference website (e.g., `/copy-of-our-mission-1`, `/copy-of-our-exeution-plan`).
- Ensure backward compatibility; do not break pre-existing routes (configure redirects or aliases where necessary).
- Keep administrative routes strictly non-public: **do not expose Admin or Login links** in the Navbar, Footer, or Mobile Menu.
- `/admin` must remain accessible only via direct URL entry.
- Preserve reference site navigation labels across Navbar and Footer.
- Ensure routes like `/contact`, `/features`, `/solutions`, `/dashboard`, and `/book-demo` remain intact at the router level, but keep them unlisted in standard navigation and public sitemaps unless specified.

---

## 4. SEO & Metadata Standards

- Page titles, descriptions, and keywords must precisely reflect the source reference content. Do not formulate arbitrary marketing copy.
- Canonical and Open Graph base URLs: `https://www.vorldxreach.com/`
- `sitemap.xml` must index only legitimate, publicly visible reference pages.
- Exclude `/admin` from the sitemap. Maintain `Disallow: /admin` in `robots.txt`.
- Ensure brand logos load reliably from the local path `/logo2.png`.

---

## 5. Code Integrity & Scope

- Execute only the precise scope requested in the user prompt. Avoid unwarranted refactoring, unsolicited feature additions, or invasive cleanups.
- Do not install extraneous npm packages unless explicitly instructed.
- Legacy placeholder SaaS copy ("Lead gen", "Book a demo", "190+ countries", etc.) must not remain in the rendered views. De-render obsolete copy cleanly without deleting reference files.
- Ensure clean, lint-free, and thoroughly validated TypeScript code.

---

## 6. Git & Version Control

- Maintain clear, modular commits corresponding to each discrete task or phase.
- **Never execute `git push`** under any circumstance without explicit user authorization. Force-pushes are strictly forbidden.
- Avoid rewriting commit history (`git commit --amend`, `rebase`, `reset --hard`) on tracked branches.
- Remote repository pushes must only take place when directly requested by the user.

---

## 7. Post-Phase Quality Verification

Follow this verification pipeline after completing major changes:

1. Execute `npm run build`. If errors occur, diagnose and resolve them independently (up to 3 resolution iterations).
2. Review file modifications via `git diff --stat`.
3. **UI Integrity Audit:** Verify that visual foundational assets remain unmodified:
   ```bash
   git diff e2ea7af --stat -- "src/components" "src/index.css" "tailwind.config.*" "src/styles"
   ```
   If unintentional changes appear in `ui.tsx`, `motion.tsx`, core CSS, or Tailwind config, revert them immediately using `git checkout`. If a modification is strictly necessary for content rendering, notify the user before committing.
4. Stage and commit verified changes with descriptive commit messages.

---

## 8. Escalation & Intervention Triggers

Pause execution and prompt the user for direction only under the following conditions:

- The Node/npm runtime environment is missing or inaccessible.
- The build pipeline continuously fails after 3 consecutive troubleshooting attempts.
- The reference URL is unreachable or returning persistent network errors.
- Implementing requested content genuinely requires modifying core frozen UI infrastructure.

In all standard scenarios, proceed autonomously through task execution without unnecessary interruptions.

---

## 9. Final Reporting Structure

Upon completing execution, provide a concise structured summary including:

1. **Phase / Status Overview:** Scope table with Phase name, Status, Commit hash, and Build health.
2. **Git Proof:** Output of `git log -n 5 --oneline`, `git status`, and `git diff --stat`.
3. **Page Audit Matrix:** Route | Associated file | Exact copy match / Partial / MISSING | Browser verified (Yes/No).
4. **Missing Content Log:** Explicit list of items missing from the reference site.
5. **Decisions & Assumptions:** Transparent documentation of any necessary choices made during implementation.
6. **UI File Status:** `None modified` or detailed breakdown of approved exceptions.
7. **Obsolete Copy Verification:** Confirmation that legacy SaaS placeholder text has been completely cleared.
8. **Manual Testing Instructions:** Key verification steps for the user to inspect locally.
9. **Push Safety Confirmation:** Explicit confirmation that no remote `git push` was performed.

---

## 10. Strict Prohibitions (Summary Checklist)

- **Do NOT** alter core UI designs, CSS styling, color palettes, fonts, or animations.
- **Do NOT** create redundant UI components when existing primitives suffice.
- **Do NOT** invent copy, paraphrase live content, or alter deliberate source text.
- **Do NOT** inject sections, banners, or CTAs that do not exist on the live reference website.
- **Do NOT** link or expose the `/admin` portal in public navigation bars or menus.
- **Do NOT** run `git push` or force-push to any remote branches.
- **Do NOT** introduce external dependencies or packages without permission.
- **Do NOT** claim completion without verifying that the TypeScript compiler and production build succeed.
