import { motion, useReducedMotion } from "framer-motion";
import { SearchX } from "lucide-react";
import { Link } from "react-router-dom";
import { Reveal } from "@/components/motion";
import { Container, Eyebrow, LinkButton, SectionHeading } from "@/components/ui";
import { FEATURES } from "@/data/content";
import { useSeo } from "@/lib/seo";

export default function NotFound() {
  useSeo({
    title: "Page not found — VorldX Reach",
    description: "The page you requested does not exist on the VorldX Reach site. Jump back to the platform overview, features, solutions or contact.",
    path: "/404",
    robots: "noindex, follow",
  });
  const reduce = useReducedMotion();

  return (
    <section className="relative overflow-hidden py-16 sm:py-24">
      <Container>
        <div className="grid gap-10 lg:grid-cols-[1.05fr_0.95fr] lg:items-center">
          <div>
            <Eyebrow>Error 404 · page not found</Eyebrow>
            <h1 className="mt-4 font-display text-[clamp(2.4rem,8vw,4.6rem)] leading-[0.95] font-bold tracking-[-0.03em] text-ink">
              This lead hit a{" "}
              <motion.span
                aria-hidden
                initial={reduce ? undefined : { rotate: -2, y: 0 }}
                animate={reduce ? undefined : { rotate: [-2, 1.5, -2] }}
                transition={{ duration: 7, repeat: Infinity, ease: "easeInOut" }}
                className="inline-block bg-[var(--color-gold)] px-2 text-[#141207]"
              >
                dead end
              </motion.span>
            </h1>
            <p className="mt-5 max-w-[52ch] text-[15.5px] leading-relaxed text-muted">
              The URL you requested has no page on this site — and we would rather show you this than pretend a page
              exists. Nothing was lost: every real destination is one click below. If you followed a link from our own
              navigation, return to the platform overview and try another destination.
            </p>
            <div className="mt-8 flex flex-wrap gap-3">
              <LinkButton to="/" size="lg" withArrow>
                Back to the platform overview
              </LinkButton>
            </div>
          </div>

          <Reveal>
            <div className="glass rounded-[24px] p-6">
              <div className="flex items-center gap-3">
                <SearchX className="h-5 w-5 text-[var(--color-gold-deep)] dark:text-[var(--color-gold)]" aria-hidden />
                <SectionHeading as="h2" title="All reachable pages" className="[&_h2]:text-[19px]" />
              </div>
              <ul className="mt-5 grid gap-2 sm:grid-cols-2">
                {[
                  { to: "/", label: "Home — platform overview" },
                  { to: "/about", label: "About — vision and mission" },
                  { to: "/features", label: "Features — five modules" },
                  { to: "/solutions", label: "Solutions — by team and goal" },
                  { to: "/book-demo", label: "Book a demo — guided walkthrough" },
                  { to: "/privacy-policy", label: "Privacy Policy" },
                  { to: "/terms-and-conditions", label: "Terms and Conditions" },
                ].map((p) => (
                  <li key={p.to}>
                    <Link
                      to={p.to}
                      className="group flex items-center justify-between gap-3 rounded-xl border border-[var(--color-glass-line)] px-3.5 py-2.5 transition-all duration-400 hover:-translate-y-0.5 hover:border-[color-mix(in_oklab,var(--color-gold)_50%,transparent)]"
                    >
                      <span className="text-[13.5px] font-medium text-ink">{p.label}</span>
                      <span className="font-mono text-[10.5px] text-muted transition-colors group-hover:text-[var(--color-gold-deep)] dark:group-hover:text-[var(--color-gold)]">
                        {p.to}
                      </span>
                    </Link>
                  </li>
                ))}
              </ul>
              <div className="mt-5 border-t border-[var(--color-glass-line)] pt-4">
                <p className="font-mono text-[10.5px] tracking-[0.14em] text-muted uppercase">Module shortcuts</p>
                <div className="mt-2 flex flex-wrap gap-1.5">
                  {FEATURES.map((f) => (
                    <Link
                      key={f.id}
                      to={`/features#${f.id}`}
                      className="rounded-full border border-[var(--color-line)] px-2.5 py-1 text-[12px] text-muted transition-colors hover:border-[var(--color-gold)] hover:text-ink"
                    >
                      {f.name}
                    </Link>
                  ))}
                </div>
              </div>
            </div>
          </Reveal>
        </div>
      </Container>
    </section>
  );
}
