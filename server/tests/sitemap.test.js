import test from "node:test";
import assert from "node:assert/strict";
import { buildSitemapXml, STATIC_SITEMAP_ROUTES } from "../sitemap.js";

test("buildSitemapXml includes static routes and only Published jobs with collision-aware slugs", () => {
  const jobs = [
    { id: "aaaa1111-0000-0000-0000-000000000001", title: "Sales Executive", department: "Growth", location: "Lucknow", status: "Published", publishedAt: "2026-01-01T00:00:00.000Z", updatedAt: "2026-01-05T00:00:00.000Z" },
    { id: "bbbb2222-0000-0000-0000-000000000002", title: "Sales Executive", department: "Growth", location: "Lucknow", status: "Published", publishedAt: "2026-02-01T00:00:00.000Z", updatedAt: "2026-02-02T00:00:00.000Z" },
    { id: "cccc3333-0000-0000-0000-000000000003", title: "Hidden Draft", department: "Ops", location: "Delhi", status: "Draft", createdAt: "2026-03-01T00:00:00.000Z" },
    { id: "dddd4444-0000-0000-0000-000000000004", title: "Closed Role", department: "Ops", location: "Delhi", status: "Closed", createdAt: "2026-03-01T00:00:00.000Z" },
  ];

  const xml = buildSitemapXml(jobs, "https://www.vorldxreach.com/");
  assert.ok(xml.startsWith('<?xml version="1.0" encoding="UTF-8"?>'));
  for (const route of STATIC_SITEMAP_ROUTES) {
    assert.ok(xml.includes(`<loc>https://www.vorldxreach.com${route.path}</loc>`));
  }
  assert.ok(xml.includes("<loc>https://www.vorldxreach.com/careers/sales-executive-growth-lucknow</loc>"));
  assert.ok(xml.includes("<loc>https://www.vorldxreach.com/careers/sales-executive-growth-lucknow--bbbb2222</loc>"));
  assert.ok(xml.includes("<lastmod>2026-02-02</lastmod>"));
  assert.ok(!xml.includes("hidden-draft"));
  assert.ok(!xml.includes("closed-role"));
  assert.ok(!xml.includes("/apply"));
  assert.ok(!xml.includes("/admin"));
  assert.ok(!xml.includes("/404"));
  assert.ok(!xml.includes("/join-us/register"));
});
