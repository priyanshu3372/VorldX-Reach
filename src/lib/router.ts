/**
 * Deployment-path detection for static hosting.
 *
 * The site is a single-page app normally served from a domain root
 * (https://www.vorldxreach.com/about). It may also be opened from a nested
 * static preview index file (e.g. /builds/123/index.html) or built with a
 * non-root Vite BASE_URL.
 *
 * Resolution order:
 *   1. Non-root Vite BASE_URL (if configured) -> base = configured BASE_URL
 *   2. .../index.html                         -> base = containing directory
 *   3. Anything else (including unknown paths)-> base = "" so React Router
 *                                                resolves known routes and
 *                                                sends unknown paths to NotFound
 */

export const ROUTE_SLUGS = [
  "/about",
  "/infrastructure",
  "/usp",
  "/strategy",
  "/how-we-work",
  "/monitoring",
  "/team-network",
  "/abcde-infrastructure",
  "/copy-of-our-mission-2",
  "/copy-of-our-strategy-plan",
  "/copy-of-our-mission-1",
  "/copy-of-our-exeution-plan",
  "/copy-of-our-monitoring-system",
  "/features",
  "/solutions",
  "/admin",
  "/careers",
  "/career",
  "/join-us/register",
  "/join-us",
  "/support-organizations",
  "/contact",
  "/book-demo",
  "/privacy-policy",
  "/terms",
  "/terms-and-conditions",
  "/404",
];

export function detectBasename(pathname: string): string {
  if (!pathname || pathname === "/" || pathname === "/index.html") return "";

  const normalised = pathname.replace(/\/+$/, "");
  if (!normalised) return "";

  const baseEnv = (import.meta as { env?: Record<string, string | undefined> }).env?.BASE_URL;
  const configuredBase = baseEnv ? baseEnv.replace(/\/+$/, "") : "";
  if (configuredBase && (normalised === configuredBase || normalised.startsWith(`${configuredBase}/`))) {
    return configuredBase;
  }

  if (normalised === "/index.html") return "";
  if (normalised.endsWith("/index.html")) return normalised.replace(/\/index\.html$/, "");

  return "";
}
