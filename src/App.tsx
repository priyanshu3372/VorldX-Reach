import { lazy, Suspense, useEffect } from "react";
import { BrowserRouter, Navigate, Route, Routes, useLocation, useNavigate } from "react-router-dom";
import { AmbientBackdrop, PageShell } from "@/components/Layout";
import { ThemeProvider } from "@/lib/theme";
import { initGA, trackPageView } from "@/lib/analytics";
import { detectBasename } from "@/lib/router";
import { loadPublicSystemConfig } from "@/lib/systemConfig";
import Home from "@/pages/Home";
import NotFound from "@/pages/NotFound";

const About = lazy(() => import("@/pages/About"));
const Features = lazy(() => import("@/pages/Features"));
const Solutions = lazy(() => import("@/pages/Solutions"));
const AdminPage = lazy(() => import("@/pages/Admin"));
const BookDemo = lazy(() => import("@/pages/BookDemo"));
const Contact = lazy(() => import("@/pages/Contact"));
const PrivacyPolicy = lazy(() => import("@/pages/Legal").then((m) => ({ default: m.PrivacyPolicy })));
const Terms = lazy(() => import("@/pages/Legal").then((m) => ({ default: m.Terms })));

const AbcdeInfrastructure = lazy(() => import("@/pages/AbcdeInfrastructure"));
const Usp = lazy(() => import("@/pages/Usp"));
const StrategyPlan = lazy(() => import("@/pages/StrategyPlan"));
const HowWeWork = lazy(() => import("@/pages/HowWeWork"));
const MonitoringSystem = lazy(() => import("@/pages/MonitoringSystem"));
const TeamNetwork = lazy(() => import("@/pages/TeamNetwork"));
const JoinUs = lazy(() => import("@/pages/JoinUs"));
const SalesNetworkRegistration = lazy(() => import("@/pages/SalesNetworkRegistration"));
const SupportOrganizations = lazy(() => import("@/pages/SupportOrganizations"));
const Career = lazy(() => import("@/pages/Career"));

function RouteFallback() {
  return <div className="min-h-[60vh]" aria-hidden="true" />;
}

/** Reset scroll on navigation, and honour in-page anchors like /features#follow-up. */
function RouteEffects() {
  const { pathname, search, hash } = useLocation();
  const navigate = useNavigate();
  useEffect(() => {
    initGA();
  }, []);
  useEffect(() => {
    const timer = window.setTimeout(() => {
      trackPageView(`${pathname}${search}`, document.title);
    }, 0);
    return () => window.clearTimeout(timer);
  }, [pathname, search]);
  useEffect(() => {
    const canonicalPath = pathname.replace(/\/+$/, "").toLowerCase() || "/";
    if (pathname !== canonicalPath) {
      navigate(`${canonicalPath}${window.location.search}${hash}`, { replace: true });
      return;
    }
    if (hash) {
      const el = document.getElementById(decodeURIComponent(hash.slice(1)));
      if (el) {
        el.scrollIntoView({ behavior: "smooth", block: "start" });
        return;
      }
    }
    window.scrollTo({ top: 0, left: 0, behavior: "auto" });
  }, [pathname, hash]);
  return null;
}

function PublicSystemBranding() {
  const { pathname } = useLocation();
  const isAdminRoute = pathname.toLowerCase().startsWith("/admin");
  useEffect(() => {
    let active = true;
    const apply = (branding: Record<string, string> | undefined) => {
      if (!active) return;
      const colors: [string, string][] = [["primaryColor", "--color-blue"], ["secondaryColor", "--color-gold"], ["accentColor", "--color-mint"]];
      for (const [key, token] of colors) {
        const value = branding?.[key];
        if (typeof value === "string" && /^#[0-9a-fA-F]{6}$/.test(value)) document.documentElement.style.setProperty(token, value);
      }
      const favicon = branding?.faviconUrl;
      let icon = document.head.querySelector<HTMLLinkElement>('link[rel="icon"]');
      if (!icon) { icon = document.createElement("link"); icon.rel = "icon"; document.head.appendChild(icon); }
      icon.href = isAdminRoute
        ? "data:image/svg+xml,%3Csvg%20xmlns%3D%22http%3A%2F%2Fwww.w3.org%2F2000%2Fsvg%22%20viewBox%3D%220%200%201%201%22%3E%3C%2Fsvg%3E"
        : typeof favicon === "string" && /^https:\/\//i.test(favicon) ? favicon : "/favicon-48x48.png";
    };
    const onUpdate = (event: Event) => apply((event as CustomEvent<Record<string, string>>).detail);
    window.addEventListener("vorldx-system-branding-updated", onUpdate);
    void loadPublicSystemConfig().then(config => {
      if (active && config) apply(config.branding);
    });
    return () => { active = false; window.removeEventListener("vorldx-system-branding-updated", onUpdate); };
  }, [isAdminRoute]);
  return null;
}

export default function App() {
  const basename = detectBasename(window.location.pathname);

  return (
    <ThemeProvider>
      <BrowserRouter basename={basename || undefined}>
        <RouteEffects />
        <PublicSystemBranding />
        <AmbientBackdrop />
        <PageShell>
          <Suspense fallback={<RouteFallback />}>
            <Routes>
              <Route path="/" element={<Home />} />
              <Route path="/index.html" element={<Navigate to="/" replace />} />
              <Route path="/about" element={<About />} />
              <Route path="/infrastructure" element={<AbcdeInfrastructure />} />
              <Route path="/abcde-infrastructure" element={<Navigate to="/infrastructure" replace />} />
              <Route path="/usp" element={<Usp />} />
              <Route path="/strategy" element={<StrategyPlan />} />
              <Route path="/how-we-work" element={<HowWeWork />} />
              <Route path="/monitoring" element={<MonitoringSystem />} />
              <Route path="/team-network" element={<TeamNetwork />} />
              <Route path="/copy-of-our-mission-2" element={<Navigate to="/usp" replace />} />
              <Route path="/copy-of-our-strategy-plan" element={<Navigate to="/strategy" replace />} />
              <Route path="/copy-of-our-mission-1" element={<Navigate to="/how-we-work" replace />} />
              <Route path="/copy-of-our-exeution-plan" element={<Navigate to="/monitoring" replace />} />
              <Route path="/copy-of-our-monitoring-system" element={<Navigate to="/team-network" replace />} />
              <Route path="/join-us" element={<JoinUs />} />
              <Route path="/join-us/register" element={<SalesNetworkRegistration />} />
              <Route path="/support-organizations" element={<SupportOrganizations />} />
              <Route path="/careers" element={<Career />} />
              <Route path="/careers/:jobSlug/apply" element={<Career />} />
              <Route path="/careers/:jobSlug" element={<Career />} />
              <Route path="/career" element={<Navigate to="/careers" replace />} />
              <Route path="/career/:jobId/apply" element={<Career />} />
              <Route path="/career/:jobId" element={<Career />} />
              <Route path="/features" element={<Features />} />
              <Route path="/solutions" element={<Solutions />} />
              <Route path="/admin/*" element={<AdminPage />} />
              <Route path="/contact" element={<Contact />} />
              <Route path="/book-demo" element={<BookDemo />} />
              <Route path="/privacy-policy" element={<PrivacyPolicy />} />
              <Route path="/terms" element={<Navigate to="/terms-and-conditions" replace />} />
              <Route path="/terms-and-conditions" element={<Terms />} />
              <Route path="/404" element={<NotFound />} />
              <Route path="*" element={<NotFound />} />
            </Routes>
          </Suspense>
        </PageShell>
      </BrowserRouter>
    </ThemeProvider>
  );
}
