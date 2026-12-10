import { AnimatePresence, motion, useScroll, useSpring } from "framer-motion";
import { Menu, X, ArrowUpRight, ChevronDown, Mail, MapPin } from "lucide-react";
import { useEffect, useState, type ReactNode } from "react";
import { Link, useLocation } from "react-router-dom";
import { PRIMARY_NAV, FOOTER_NAV, IS_PLACEHOLDER_DOMAIN } from "@/config/site";
import { cn } from "@/utils/cn";
import { Container, LinkButton } from "@/components/ui";
import { useSiteSettings } from "@/lib/siteSettingsStore";

/* ---------------- Brand mark ---------------- */

export function Logo({ compact = false }: { compact?: boolean }) {
  return (
    <Link
      to="/"
      className="group inline-flex shrink-0 items-center gap-2.5"
      aria-label="VorldX Reach — home"
    >
      <img
        src="/logo.png"
        alt="VorldX Reach"
        width={268}
        height={124}
        className={cn(
          compact ? "h-10 sm:h-11 md:h-12 max-w-[120px]" : "h-12 sm:h-14 md:h-16",
          "w-auto shrink-0 object-contain transition-transform duration-300 group-hover:scale-105",
        )}
      />
    </Link>
  );
}

/* ---------------- ambient layered background ---------------- */

export function AmbientBackdrop() {
  return (
    <div aria-hidden className="pointer-events-none fixed inset-0 -z-10 overflow-hidden">
      <div className="absolute inset-0 bg-[#000000]" />
    </div>
  );
}

function ScrollProgress() {
  const { scrollYProgress } = useScroll();
  const width = useSpring(scrollYProgress, { stiffness: 130, damping: 28, restDelta: 0.001 });
  return (
    <motion.div
      aria-hidden
      style={{ scaleX: width }}
      className="fixed inset-x-0 top-0 z-60 h-[2px] origin-left bg-[linear-gradient(90deg,var(--color-gold),var(--color-accent))]"
    />
  );
}

/* ---------------- header ---------------- */

export function Header() {
  const [open, setOpen] = useState(false);
  const [solid, setSolid] = useState(false);
  const { pathname } = useLocation();

  useEffect(() => {
    const onScroll = () => setSolid(window.scrollY > 12);
    onScroll();
    window.addEventListener("scroll", onScroll, { passive: true });
    return () => window.removeEventListener("scroll", onScroll);
  }, []);

  useEffect(() => setOpen(false), [pathname]);

  useEffect(() => {
    if (!open) return;
    const onKey = (e: KeyboardEvent) => e.key === "Escape" && setOpen(false);
    document.addEventListener("keydown", onKey);
    document.body.style.overflow = "hidden";
    return () => {
      document.removeEventListener("keydown", onKey);
      document.body.style.overflow = "";
    };
  }, [open]);

  const isActive = (to: string) => (to === "/" ? pathname === "/" : pathname.startsWith(to));

  const [modelOpen, setModelOpen] = useState(false);
  const [mobileModelOpen, setMobileModelOpen] = useState(false);

  const isModelActive = PRIMARY_NAV.find((item) => item.label === "Our Model")?.children?.some((child) =>
    pathname.startsWith(child.to),
  );

  return (
    <header
      className={cn(
        "sticky top-0 z-50 transition-all duration-500",
        solid ? "border-b border-[var(--color-glass-line)] bg-[color-mix(in_oklab,var(--color-paper)_78%,transparent)] backdrop-blur-xl" : "border-b border-transparent",
      )}
    >
      <Container className="flex h-[76px] sm:h-[84px] items-center justify-between gap-2 lg:gap-3 xl:gap-4 max-w-[1440px]">
        <Logo compact />

        <nav aria-label="Primary" className="hidden items-center gap-1 xl:flex">
          {PRIMARY_NAV.map((item) => {
            if (item.children && item.children.length > 0) {
              return (
                <div
                  key={item.label}
                  className="relative"
                  onMouseEnter={() => setModelOpen(true)}
                  onMouseLeave={() => setModelOpen(false)}
                >
                  <button
                    type="button"
                    onClick={() => setModelOpen((prev) => !prev)}
                    className={cn(
                      "relative inline-flex items-center gap-1 whitespace-nowrap rounded-full px-3 py-1.5 text-[13px] font-semibold transition-colors 2xl:px-3.5 2xl:text-[14px]",
                      isModelActive ? "text-[var(--color-gold)]" : modelOpen ? "text-ink" : "text-muted hover:text-ink",
                    )}
                    aria-expanded={modelOpen}
                    aria-controls="our-model-menu"
                  >
                    {isModelActive ? (
                      <motion.span
                        layoutId="nav-active"
                        aria-hidden
                        className="absolute inset-0 -z-10 rounded-full border border-[color-mix(in_oklab,var(--color-gold)_30%,transparent)] bg-[linear-gradient(135deg,color-mix(in_oklab,var(--color-gold)_19%,transparent),color-mix(in_oklab,var(--color-gold)_8%,transparent))] shadow-[0_3px_14px_color-mix(in_oklab,var(--color-gold)_12%,transparent)] ring-1 ring-[color-mix(in_oklab,var(--color-gold)_18%,transparent)]"
                        transition={{ type: "spring", stiffness: 420, damping: 34 }}
                      />
                    ) : null}
                    <span>{item.label}</span>
                    <ChevronDown
                      className={cn("h-3.5 w-3.5 transition-transform duration-200", modelOpen && "rotate-180")}
                      aria-hidden
                    />
                  </button>

                  <motion.div
                    id="our-model-menu"
                    initial={false}
                    animate={
                      modelOpen
                        ? { opacity: 1, y: 0, scale: 1 }
                        : { opacity: 0, y: 6, scale: 0.96 }
                    }
                    transition={{ duration: 0.18, ease: "easeOut" }}
                    aria-hidden={!modelOpen}
                    className={cn(
                      "absolute top-full left-0 mt-2 w-64 origin-top-left rounded-2xl border border-[var(--color-glass-line)] bg-[color-mix(in_oklab,var(--color-paper)_96%,transparent)] p-2 shadow-2xl backdrop-blur-2xl",
                      modelOpen ? "pointer-events-auto visible" : "pointer-events-none invisible",
                    )}
                  >
                    <div className="space-y-1">
                      {item.children.map((child) => {
                        const childActive = isActive(child.to);
                        return (
                          <Link
                            key={child.to}
                            to={child.to}
                            tabIndex={modelOpen ? 0 : -1}
                            onClick={() => setModelOpen(false)}
                            className={cn(
                              "group flex flex-col rounded-xl px-3 py-2 transition-all",
                              childActive
                                ? "bg-[color-mix(in_oklab,var(--color-gold)_15%,transparent)] text-ink"
                                : "text-muted hover:bg-[color-mix(in_oklab,var(--color-ink)_5%,transparent)] hover:text-ink",
                            )}
                          >
                            <span className="flex items-center justify-between text-[13.5px] font-semibold">
                              <span>{child.label}</span>
                              <ArrowUpRight className="h-3 w-3 opacity-0 transition-opacity group-hover:opacity-100" />
                            </span>
                            <span className="text-[11.5px] text-muted opacity-80">{child.hint}</span>
                          </Link>
                        );
                      })}
                    </div>
                  </motion.div>
                </div>
              );
            }

            return item.external ? (
              <a
                key={item.to || item.label}
                href={item.to}
                target="_blank"
                rel="noopener noreferrer"
                className="relative whitespace-nowrap rounded-full px-3 py-1.5 text-[13px] font-semibold text-muted transition-colors hover:text-ink 2xl:px-3.5 2xl:text-[14px]"
              >
                {item.label}
              </a>
            ) : (
              <Link
                key={item.to || item.label}
                to={item.to || "/"}
                aria-current={isActive(item.to || "/") ? "page" : undefined}
                className={cn(
                  "relative whitespace-nowrap rounded-full px-3 py-1.5 text-[13px] font-semibold transition-colors 2xl:px-3.5 2xl:text-[14px]",
                  isActive(item.to || "/") ? "text-[var(--color-gold)]" : "text-muted hover:text-ink",
                )}
              >
                {isActive(item.to || "/") ? (
                  <motion.span
                    layoutId="nav-active"
                    aria-hidden
                    className="absolute inset-0 -z-10 rounded-full border border-[color-mix(in_oklab,var(--color-gold)_30%,transparent)] bg-[linear-gradient(135deg,color-mix(in_oklab,var(--color-gold)_19%,transparent),color-mix(in_oklab,var(--color-gold)_8%,transparent))] shadow-[0_3px_14px_color-mix(in_oklab,var(--color-gold)_12%,transparent)] ring-1 ring-[color-mix(in_oklab,var(--color-gold)_18%,transparent)]"
                    transition={{ type: "spring", stiffness: 420, damping: 34 }}
                  />
                ) : null}
                {item.label}
              </Link>
            );
          })}
        </nav>

        <div className="flex items-center gap-2 shrink-0">
          <LinkButton to="/join-us" size="sm" variant="gold" className="hidden shrink-0 whitespace-nowrap sm:inline-flex">
            Join Us
          </LinkButton>

          <button
            type="button"
            onClick={() => setOpen((o) => !o)}
            aria-expanded={open}
            aria-controls="mobile-nav"
            className="inline-flex h-9 w-9 shrink-0 items-center justify-center rounded-full border border-[var(--color-line)] text-ink xl:hidden"
          >
            {open ? <X className="h-4.5 w-4.5" aria-hidden /> : <Menu className="h-4.5 w-4.5" aria-hidden />}
            <span className="sr-only">Toggle navigation</span>
          </button>
        </div>
      </Container>

      <AnimatePresence>
        {open ? (
          <motion.div
            id="mobile-nav"
            initial={{ opacity: 0, height: 0 }}
            animate={{ opacity: 1, height: "auto" }}
            exit={{ opacity: 0, height: 0 }}
            transition={{ duration: 0.32, ease: [0.2, 0.7, 0.2, 1] }}
            className="max-h-[calc(100vh-84px)] overflow-y-auto border-y border-[var(--color-glass-line)] bg-[color-mix(in_oklab,var(--color-paper)_94%,transparent)] backdrop-blur-xl xl:hidden"
          >
            <Container className="grid gap-1 py-4">
              {PRIMARY_NAV.map((item, i) => (
                <motion.div
                  key={item.label}
                  initial={{ opacity: 0, x: -8 }}
                  animate={{ opacity: 1, x: 0 }}
                  transition={{ delay: 0.04 + i * 0.045 }}
                >
                  {item.children && item.children.length > 0 ? (
                    <div className="rounded-2xl border border-[var(--color-line)] bg-[color-mix(in_oklab,var(--color-surface)_40%,transparent)] p-1.5">
                      <button
                        type="button"
                        onClick={() => setMobileModelOpen((prev) => !prev)}
                        className="flex min-h-[44px] w-full items-center justify-between px-3 text-ink font-display text-[16px] font-semibold"
                      >
                        <span className={cn(isModelActive && "text-[var(--color-gold-deep)] dark:text-[var(--color-gold)]")}>
                          {item.label}
                        </span>
                        <ChevronDown
                          className={cn("h-4 w-4 transition-transform duration-200 text-muted", mobileModelOpen && "rotate-180")}
                        />
                      </button>

                      {mobileModelOpen ? (
                        <div className="mt-1 space-y-1 border-t border-[var(--color-glass-line)] pt-1 pl-2">
                          {item.children.map((child) => (
                            <Link
                              key={child.to}
                              to={child.to}
                              onClick={() => setOpen(false)}
                              className={cn(
                                "flex min-h-[40px] items-center justify-between rounded-xl px-3 py-2 text-[14.5px] transition-colors",
                                isActive(child.to)
                                  ? "bg-[color-mix(in_oklab,var(--color-gold)_14%,transparent)] text-ink font-semibold"
                                  : "text-muted hover:text-ink",
                              )}
                            >
                              <span>{child.label}</span>
                              <ArrowUpRight className="h-3.5 w-3.5 opacity-60" />
                            </Link>
                          ))}
                        </div>
                      ) : null}
                    </div>
                  ) : item.external ? (
                    <a
                      href={item.to}
                      target="_blank"
                      rel="noopener noreferrer"
                      onClick={() => setOpen(false)}
                      className="flex min-h-[44px] items-center justify-between rounded-2xl px-4 py-2.5 text-ink transition-colors hover:bg-[color-mix(in_oklab,var(--color-ink)_5%,transparent)]"
                    >
                      <span className="font-display text-[16px] font-semibold">{item.label}</span>
                      <ArrowUpRight className="h-4 w-4 text-muted" aria-hidden />
                    </a>
                  ) : (
                    <Link
                      to={item.to || "/"}
                      onClick={() => setOpen(false)}
                      className={cn(
                        "flex min-h-[44px] items-center justify-between rounded-2xl px-4 py-2.5 transition-colors",
                        isActive(item.to || "/")
                          ? "bg-[color-mix(in_oklab,var(--color-gold)_14%,transparent)] text-ink"
                          : "text-ink hover:bg-[color-mix(in_oklab,var(--color-ink)_5%,transparent)]",
                      )}
                    >
                      <span className="font-display text-[16px] font-semibold">{item.label}</span>
                      <ArrowUpRight className="h-4 w-4 text-muted" aria-hidden />
                    </Link>
                  )}
                </motion.div>
              ))}
              <div className="mt-2 px-1">
                <LinkButton
                  to="/join-us"
                  size="sm"
                  variant="gold"
                  className="min-h-[44px] w-full"
                  onClick={() => setOpen(false)}
                >
                  Join Us
                </LinkButton>
              </div>
            </Container>
          </motion.div>
        ) : null}
      </AnimatePresence>
    </header>
  );
}

/* ---------------- footer ---------------- */

export function Footer() {
  const year = new Date().getFullYear();
  const { settings } = useSiteSettings();

  return (
    <footer className="relative mt-8 border-t border-[var(--color-glass-line)] bg-[color-mix(in_oklab,var(--color-surface)_70%,transparent)]">
      <Container className="py-12 sm:py-14">
        <div className="flex flex-col gap-10 lg:grid lg:grid-cols-[1.35fr_repeat(3,minmax(0,1fr))]">
          <div>
            <Logo />
            <div className="mt-4 space-y-2">
              <a
                href={`mailto:${settings.email}`}
                className="group flex items-center gap-2.5 text-[15px] font-semibold text-ink transition-colors hover:text-[var(--color-gold-deep)] dark:hover:text-[var(--color-gold)]"
              >
                <Mail className="h-4 w-4 text-[var(--color-gold-deep)] dark:text-[var(--color-gold)] shrink-0" />
                <span className="tracking-tight">{settings.email}</span>
              </a>

              <div className="flex items-center gap-2.5 text-[14.5px] font-medium text-ink/90">
                <MapPin className="h-4 w-4 text-muted shrink-0" />
                <span>{settings.location}</span>
              </div>
            </div>

            {/* Social Icons dynamically loaded from Admin settings */}
            <div className="mt-5 flex items-center gap-3">
              {/* YouTube */}
              <a
                href={settings.youtubeUrl}
                target="_blank"
                rel="noopener noreferrer"
                aria-label="YouTube"
                className="grid h-10 w-10 place-items-center rounded-xl bg-[#FF0000] text-white shadow-md shadow-red-500/20 transition-all hover:scale-110 hover:brightness-110"
              >
                <svg className="h-5 w-5 fill-current" viewBox="0 0 24 24">
                  <path d="M23.498 6.186a3.016 3.016 0 0 0-2.122-2.136C19.505 3.545 12 3.545 12 3.545s-7.505 0-9.377.505A3.017 3.017 0 0 0 .502 6.186C0 8.07 0 12 0 12s0 3.93.502 5.814a3.016 3.016 0 0 0 2.122 2.136c1.871.505 9.376.505 9.376.505s7.505 0 9.377-.505a3.015 3.015 0 0 0 2.122-2.136C24 15.93 24 12 24 12s0-3.93-.502-5.814zM9.545 15.568V8.432L15.818 12l-6.273 3.568z" />
                </svg>
              </a>

              {/* Facebook */}
              <a
                href={settings.facebookUrl}
                target="_blank"
                rel="noopener noreferrer"
                aria-label="Facebook"
                className="grid h-10 w-10 place-items-center rounded-xl bg-[#1877F2] text-white shadow-md shadow-blue-500/20 transition-all hover:scale-110 hover:brightness-110"
              >
                <svg className="h-5 w-5 fill-current" viewBox="0 0 24 24">
                  <path d="M24 12.073c0-6.627-5.373-12-12-12s-12 5.373-12 12c0 5.99 4.388 10.954 10.125 11.854v-8.385H7.078v-3.47h3.047V9.43c0-3.007 1.792-4.669 4.533-4.669 1.312 0 2.686.235 2.686.235v2.953H15.83c-1.491 0-1.956.925-1.956 1.874v2.25h3.328l-.532 3.47h-2.796v8.385C19.612 23.027 24 18.062 24 12.073z" />
                </svg>
              </a>

              {/* Instagram */}
              <a
                href={settings.instagramUrl}
                target="_blank"
                rel="noopener noreferrer"
                aria-label="Instagram"
                className="grid h-10 w-10 place-items-center rounded-xl bg-gradient-to-tr from-[#f09433] via-[#dc2743] to-[#bc1888] text-white shadow-md shadow-pink-500/20 transition-all hover:scale-110 hover:brightness-110"
              >
                <svg className="h-5 w-5 fill-current" viewBox="0 0 24 24">
                  <path d="M12 2.163c3.204 0 3.584.012 4.85.07 3.252.148 4.771 1.691 4.919 4.919.058 1.265.069 1.645.069 4.849 0 3.205-.012 3.584-.069 4.849-.149 3.225-1.664 4.771-4.919 4.919-1.266.058-1.644.07-4.85.07-3.204 0-3.584-.012-4.849-.07-3.26-.149-4.771-1.699-4.919-4.92-.058-1.265-.07-1.644-.07-4.849 0-3.204.013-3.583.07-4.849.149-3.227 1.664-4.771 4.919-4.919 1.266-.057 1.645-.069 4.849-.069zm0-2.163c-3.259 0-3.667.014-4.947.072-4.358.2-6.78 2.618-6.98 6.98-.059 1.281-.073 1.689-.073 4.948 0 3.259.014 3.668.072 4.948.2 4.358 2.618 6.78 6.98 6.98 1.281.058 1.689.072 4.948.072 3.259 0 3.668-.014 4.948-.072 4.354-.2 6.782-2.618 6.979-6.98.059-1.28.073-1.689.073-4.948 0-3.259-.014-3.667-.072-4.947-.196-4.354-2.617-6.78-6.979-6.98-1.281-.059-1.69-.073-4.949-.073zm0 5.838c-3.403 0-6.162 2.759-6.162 6.162s2.759 6.163 6.162 6.163 6.162-2.759 6.162-6.163c0-3.403-2.759-6.162-6.162-6.162zm0 10.162c-2.209 0-4-1.79-4-4 0-2.209 1.791-4 4-4s4 1.791 4 4c0 2.21-1.791 4-4 4zm6.406-11.845c-.796 0-1.441.645-1.441 1.44s.645 1.44 1.441 1.44c.795 0 1.439-.645 1.439-1.44s-.644-1.44-1.439-1.44z" />
                </svg>
              </a>
            </div>

            <p className="mt-5 max-w-sm text-[14px] leading-relaxed break-words text-muted">{settings.brandDescription}</p>
            <div className="mt-5 flex flex-wrap gap-2">
              <LinkButton to="/book-demo" size="sm" withArrow>
                Book Now
              </LinkButton>
            </div>
          </div>

          <div className="grid grid-cols-2 sm:grid-cols-3 gap-6 sm:gap-8 lg:contents">
            {FOOTER_NAV.map((col) => (
              <nav key={col.title} aria-label={col.title} className="min-w-0 lg:pt-12">
                <h2 className="font-mono text-[11px] sm:text-[11.5px] font-semibold tracking-[0.14em] sm:tracking-[0.18em] text-muted uppercase truncate">{col.title}</h2>
                <ul className="mt-4 space-y-2.5">
                  {col.items.map((it) => (
                    <li key={it.to + it.label}>
                      <Link
                        to={it.to}
                        className="group inline-flex flex-col text-[13.5px] sm:text-[14.5px] font-medium text-ink transition-colors hover:text-[var(--color-gold-deep)] dark:hover:text-[var(--color-gold)]"
                      >
                        <span className="flex items-center gap-1">
                          <span className="leading-tight">{it.label}</span>
                          <ArrowUpRight className="h-3 w-3 shrink-0 opacity-0 transition-all duration-300 group-hover:translate-x-0.5 group-hover:opacity-100 hidden sm:inline-block" aria-hidden />
                        </span>
                        <span className="text-[11.5px] sm:text-[12px] text-muted leading-tight">{it.hint}</span>
                      </Link>
                    </li>
                  ))}
                </ul>
              </nav>
            ))}
          </div>
        </div>

        <div className="mt-12 border-t border-[var(--color-glass-line)] pt-8">
          <div className="flex flex-col items-center justify-between gap-6 sm:flex-row">
            <p className="text-center font-display text-[15px] sm:text-[16px] font-medium text-ink sm:text-left">
              {settings.brandName} is a Division of VorldX Industries Pvt. Ltd
            </p>
            <a
              href={settings.ecosystemUrl}
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex shrink-0 items-center justify-center rounded-full bg-[var(--color-gold)] px-6 py-2.5 text-[14px] font-semibold text-[#141207] shadow-[0_10px_36px_-18px_var(--color-gold)] transition-all hover:brightness-105"
            >
              Visit Our Ecosystem
            </a>
          </div>

          <div className="mt-8 pt-4 text-center text-[13px] text-muted">
            <p>© {year} by VorldX Industries Pvt. Ltd</p>
          </div>
        </div>
      </Container>
    </footer>
  );
}

export function PageShell({ children }: { children: ReactNode }) {
  const { pathname } = useLocation();
  const isAdmin = pathname.startsWith("/admin");

  return (
    <div className="flex min-h-screen flex-col">
      <a
        href="#main"
        className="sr-only focus:not-sr-only focus:fixed focus:top-3 focus:left-3 focus:z-70 focus:rounded-full focus:bg-[var(--color-gold)] focus:px-4 focus:py-2 focus:text-[13px] focus:font-semibold focus:text-[#141207]"
      >
        Skip to main content
      </a>
      <ScrollProgress />
      {IS_PLACEHOLDER_DOMAIN && import.meta.env.DEV ? (
        <div className="bg-[var(--color-accent)] px-4 py-1.5 text-center font-mono text-[11px] tracking-wide text-[var(--color-accent-ink)] uppercase">
          Dev notice — SITE_URL is still the placeholder domain. Set VITE_SITE_URL before deploying.
        </div>
      ) : null}
      {!isAdmin ? <Header /> : null}
      <main id="main" className="flex-1">
        {children}
      </main>
      {!isAdmin ? <Footer /> : null}
    </div>
  );
}
