import { spawn } from "node:child_process";
import fs from "node:fs";
import os from "node:os";
import path from "node:path";
import { fileURLToPath } from "node:url";

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const ROOT_DIR = path.resolve(__dirname, "..");
const DIST_DIR = path.join(ROOT_DIR, "dist");
const SITEMAP_PATH = path.join(ROOT_DIR, "public", "sitemap.xml");

const PREVIEW_PORT = 4179;
const CDP_PORT = 9229;
const EXCLUDED_ROUTES = new Set(["/admin", "/join-us/register"]);

function escapeHtml(str) {
  return String(str)
    .replace(/&/g, "&amp;")
    .replace(/"/g, "&quot;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;");
}

function getRoutesFromSitemap() {
  const xml = fs.readFileSync(SITEMAP_PATH, "utf8");
  const matches = [...xml.matchAll(/<loc>https?:\/\/[^<]+?(\/[^<]*)<\/loc>/g)];
  const routes = matches
    .map((m) => m[1] || "/")
    .filter((r) => !EXCLUDED_ROUTES.has(r) && !r.startsWith("/admin"));
  return [...new Set(routes)];
}

function findBrowserBinary() {
  const candidates = [
    process.env.CHROME_PATH,
    "C:\\Program Files\\Google\\Chrome\\Application\\chrome.exe",
    "C:\\Program Files (x86)\\Google\\Chrome\\Application\\chrome.exe",
    "C:\\Program Files (x86)\\Microsoft\\Edge\\Application\\msedge.exe",
    "C:\\Program Files\\Microsoft\\Edge\\Application\\msedge.exe",
    "/usr/bin/google-chrome",
    "/usr/bin/chromium",
    "/usr/bin/chromium-browser",
    "/Applications/Google Chrome.app/Contents/MacOS/Google Chrome",
  ].filter(Boolean);

  for (const bin of candidates) {
    if (fs.existsSync(bin)) return bin;
  }
  return null;
}

async function waitForHttp(url, timeoutMs = 15000) {
  const start = Date.now();
  while (Date.now() - start < timeoutMs) {
    try {
      const res = await fetch(url);
      if (res.ok) return;
    } catch {
      // retry
    }
    await new Promise((r) => setTimeout(r, 250));
  }
  throw new Error(`Timed out waiting for ${url}`);
}

function injectIntoTemplate(templateHtml, data) {
  let html = templateHtml;

  html = html.replace(
    /<title>[\s\S]*?<\/title>/i,
    `<title>${escapeHtml(data.title)}</title>`
  );

  html = html.replace(
    /<meta\s+name="description"[^>]*>/i,
    `<meta name="description" content="${escapeHtml(data.description)}" />`
  );

  html = html.replace(
    /<link\s+rel="canonical"[^>]*>/i,
    `<link rel="canonical" href="${escapeHtml(data.canonical)}" />`
  );

  html = html.replace(
    /<meta\s+property="og:url"[^>]*>/i,
    `<meta property="og:url" content="${escapeHtml(data.canonical)}" />`
  );

  html = html.replace(
    /<meta\s+property="og:title"[^>]*>/i,
    `<meta property="og:title" content="${escapeHtml(data.title)}" />`
  );

  html = html.replace(
    /<meta\s+property="og:description"[^>]*>/i,
    `<meta property="og:description" content="${escapeHtml(data.description)}" />`
  );

  html = html.replace(
    /<meta\s+name="twitter:title"[^>]*>/i,
    `<meta name="twitter:title" content="${escapeHtml(data.title)}" />`
  );

  html = html.replace(
    /<meta\s+name="twitter:description"[^>]*>/i,
    `<meta name="twitter:description" content="${escapeHtml(data.description)}" />`
  );

  if (data.jsonLds && data.jsonLds.length > 0) {
    const ldScripts = data.jsonLds
      .map((raw) => `<script type="application/ld+json">${raw}</script>`)
      .join("\n  ");
    html = html.replace(
      /<script\s+type="application\/ld\+json"[^>]*>[\s\S]*?<\/script>/i,
      ldScripts
    );
  }

  html = html.replace(
    /<div\s+id="root"><\/div>/i,
    `<div id="root">${data.rootHtml}</div>`
  );

  return html;
}

async function main() {
  const rawRoutes = getRoutesFromSitemap();
  // Prerender sub-routes before "/" so vite preview serves the clean template dist/index.html for every sub-route
  const routes = [
    ...rawRoutes.filter((r) => r !== "/"),
    ...rawRoutes.filter((r) => r === "/"),
  ];
  const templatePath = path.join(DIST_DIR, "index.html");
  if (!fs.existsSync(templatePath)) {
    throw new Error("dist/index.html not found. Run vite build first.");
  }
  const templateHtml = fs.readFileSync(templatePath, "utf8");

  const browserBin = findBrowserBinary();
  if (!browserBin) {
    throw new Error("No Chrome/Edge binary found for prerendering.");
  }

  const viteBin = path.join(ROOT_DIR, "node_modules", "vite", "bin", "vite.js");
  const previewProc = spawn(
    process.execPath,
    [viteBin, "preview", "--port", String(PREVIEW_PORT), "--strictPort"],
    { cwd: ROOT_DIR, stdio: "ignore" }
  );

  const userDataDir = fs.mkdtempSync(path.join(os.tmpdir(), "vr-prerender-"));
  const chromeProc = spawn(
    browserBin,
    [
      "--headless=new",
      `--remote-debugging-port=${CDP_PORT}`,
      `--user-data-dir=${userDataDir}`,
      "--no-first-run",
      "--no-default-browser-check",
      "about:blank",
    ],
    { stdio: "ignore" }
  );

  let ws;
  try {
    await waitForHttp(`http://localhost:${PREVIEW_PORT}/`);
    await waitForHttp(`http://127.0.0.1:${CDP_PORT}/json/list`);

    const targetsRes = await fetch(`http://127.0.0.1:${CDP_PORT}/json/list`);
    const targets = await targetsRes.json();
    let page = targets.find((t) => t.type === "page");
    if (!page) {
      const cr = await fetch(`http://127.0.0.1:${CDP_PORT}/json/new?about:blank`);
      page = await cr.json();
    }

    ws = new WebSocket(page.webSocketDebuggerUrl);
    let msgId = 1;
    const send = (method, params = {}) =>
      new Promise((resolve, reject) => {
        const cid = msgId++;
        const onMsg = (ev) => {
          const msg = JSON.parse(ev.data);
          if (msg.id === cid) {
            ws.removeEventListener("message", onMsg);
            if (msg.error) reject(msg.error);
            else resolve(msg.result);
          }
        };
        ws.addEventListener("message", onMsg);
        ws.send(JSON.stringify({ id: cid, method, params }));
      });

    await new Promise((r) => ws.addEventListener("open", r));
    await send("Page.enable");
    await send("Runtime.enable");

    const extractFn = function (expectedSuffix) {
      const canonical =
        document.querySelector('link[rel="canonical"]')?.getAttribute("href") || "";
      const h1 = document.querySelector("h1");
      const main = document.querySelector("main");
      const ready =
        document.readyState === "complete" &&
        Boolean(h1 && main) &&
        canonical.endsWith(expectedSuffix);
      if (!ready) return { ready: false };

      return {
        ready: true,
        title: document.title,
        description:
          document
            .querySelector('meta[name="description"]')
            ?.getAttribute("content") || "",
        canonical,
        jsonLds: Array.from(
          document.querySelectorAll('script[type="application/ld+json"]')
        ).map((s) => s.textContent.trim()),
        rootHtml: document.getElementById("root")?.innerHTML || "",
      };
    };

    for (const route of routes) {
      const targetUrl = `http://localhost:${PREVIEW_PORT}${route}`;
      await send("Page.navigate", { url: targetUrl });

      const expectedSuffix = route === "/" ? "/" : route;
      let captured = null;
      const start = Date.now();
      while (Date.now() - start < 8000) {
        const evalRes = await send("Runtime.evaluate", {
          returnByValue: true,
          expression: `(${extractFn.toString()})(${JSON.stringify(expectedSuffix)})`,
        });
        const val = evalRes.result?.value;
        if (val && val.ready) {
          // Allow lazy Suspense sections (e.g. HomeLowerSections) to settle
          await new Promise((r) => setTimeout(r, route === "/" ? 900 : 300));
          const settled = await send("Runtime.evaluate", {
            returnByValue: true,
            expression: `(${extractFn.toString()})(${JSON.stringify(expectedSuffix)})`,
          });
          captured = settled.result?.value || val;
          break;
        }
        await new Promise((r) => setTimeout(r, 150));
      }

      if (!captured || !captured.ready) {
        throw new Error(`Failed to capture prerendered DOM for ${route}`);
      }

      const finalHtml = injectIntoTemplate(templateHtml, captured);
      const outPath =
        route === "/"
          ? templatePath
          : path.join(DIST_DIR, route.slice(1), "index.html");
      fs.mkdirSync(path.dirname(outPath), { recursive: true });
      fs.writeFileSync(outPath, finalHtml, "utf8");
      console.log(`Prerendered ${route} -> ${path.relative(ROOT_DIR, outPath)}`);
    }
  } finally {
    if (ws) ws.close();
    chromeProc.kill("SIGKILL");
    previewProc.kill("SIGKILL");
    await new Promise((r) => setTimeout(r, 250));
    try {
      fs.rmSync(userDataDir, { recursive: true, force: true });
    } catch {
      // Ignore Windows temp file lock during immediate cleanup
    }
  }
}

main().catch((err) => {
  console.error(err);
  process.exit(1);
});
