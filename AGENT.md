# AGENT Guidelines & Instruction Manual (AGENT.md)

Follow the rules in this document for every task. Always read this file completely before starting any work.

---

## 1. Scope Rules (Highest Priority)

- **Do only what the user has requested.** Nothing more, nothing less.
- Do not add any extra features, extra pages, extra components, or extra animations.
- Do not refactor, rename, clean up, or make "improvements" unless explicitly requested.
- **Maintain design, layout, styling, and code structure exactly as they are.** Only update content.
- Do not add incorrect, redundant, or untested code.
- Do not install new dependencies or packages unless explicitly instructed by the user.
- Do not modify or touch files that do not strictly require changes.
- If anything is unclear, **do not guess; ask the user first.**
- If you notice any additional work that seems necessary, suggest it to the user first—do not perform it on your own.

---

## 2. Reference Websites

| # | Website | Status |
|---|---------|--------|
| 1 | https://www.vorldxreach.com/ | Active |
| 2 | _(Add secondary website URL here)_ | Pending |

> When docs/links for the secondary website are provided, add them to this table. Do not assume anything about it until the link is provided.

**Brand:** VorldX Reach  
**Tagline:** Helping tech creators reach target users faster through a nationwide performance-based sales network.  
**Logo:** https://www.vorldxreach.com/logo2.png  

---

## 3. Main Task

The website has already been built. Update it with the **complete content** from the reference website.

### Execution Steps

1. Open **all pages and sections** of the reference website:
   - Home, About, Services, How it works, Pricing/Plans, Contact, FAQ, Footer, etc.
2. Extract the complete content: headings, paragraphs, bullet points, CTA button text, testimonials, stats, FAQs, contact details, and navigation links.
3. Compare extracted content with the current website and **only add/update missing or differing content**.
4. **Preserve the new website's design, layout, and code structure.** Do not copy the old reference site's styling or layout.
5. Update SEO meta tags (title, description, keywords, Open Graph, Twitter card) according to the reference site.
6. Use the exact logo: `https://www.vorldxreach.com/logo2.png`
7. Maintain the **exact same page URLs / slugs** as the reference site.
8. Ensure the website remains fully responsive with no broken links.

---

## 4. Content Rules

- **Do not invent or alter any company information.**
- Extract text **word-for-word** from the reference site. Do not rephrase or rewrite in your own words.
- Do not alter the text of legal pages (Privacy Policy, Terms and Conditions).
- Extract company details (name, email, phone, links) strictly from the reference site.
- If any content is unreachable or inaccessible, mark it as **"MISSING"** and notify the user. Never guess.

---

## 5. Standard Operating Procedure (Workflow)

1. **Plan First:** Provide a clear list of files to be updated and confirm with the user.
2. **Page-by-Page Execution:** Complete one page fully before moving on to the next.
3. **Build Validation:** Run `npm install` and `npm run build` after changes. Resolve any build errors.
4. If Node/npm is missing or unavailable, notify the user immediately. Do not guess or create makeshift workarounds.

---

## 6. Final Report Template (Required After Every Task)

Provide the completion report in the following structured format:

- **What was changed:** File-by-file breakdown of changes.
- **What was not changed:** Sections/files intentionally skipped and rationale.
- **MISSING content:** Content items that could not be retrieved from the reference site.
- **Build status:** Pass / Fail.
- **Manual verification needed:** Specific items the user should review or verify themselves.

---

## 7. Strict Prohibitions (Do NOT)

- Do not add extra code or unnecessary files.
- Do not alter the existing layout, styles, or visual architecture.
- Do not fabricate or speculate on company information.
- Do not install third-party packages without prior confirmation.
- Do not perform unrequested refactoring or cleanup.
- Do not mark a task as completed without successful build and verification.
