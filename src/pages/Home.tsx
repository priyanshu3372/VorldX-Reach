import { ArrowUpRight, ShieldCheck } from "lucide-react";
import { lazy, Suspense } from "react";
import { HeroConsole } from "@/components/HeroConsole";
import { Counter, Marquee, Reveal, RevealGroup, Item, Spotlight } from "@/components/motion";
import { Card, Container, Eyebrow, LinkButton, SectionHeading, TextLink } from "@/components/ui";
import { FAQS, LEAK_POINTS, MARQUEE } from "@/data/content";
import { faqPageSchema, softwareApplicationSchema, useSeo } from "@/lib/seo";
import { cn } from "@/utils/cn";

const HomeLowerSections = lazy(() => import("@/components/HomeLowerSections"));

const PAGE = {
  title: "Tech Sales Network & Lead Management | VorldX Reach",
  description:
    "VorldX Reach helps SaaS, software, and hardware brands scale across India with a structured tech sales network and lead management platform. Book a demo.",
  path: "/",
};

export default function Home() {
  useSeo({
    ...PAGE,
    schema: [softwareApplicationSchema(), faqPageSchema(FAQS)],
  });

  return (
    <>
      <Hero />
      <ABCDEApproach />
      <CapabilityBand />
      <LeakGrid />
      <Suspense fallback={<div className="min-h-[4800px] lg:min-h-[2800px]" aria-hidden="true" />}>
        <HomeLowerSections />
      </Suspense>
    </>
  );
}

/* ------------------------------- hero ------------------------------- */

function Hero() {
  return (
    <section className="hero-lighting relative overflow-hidden pt-6 pb-8 sm:pt-8 sm:pb-10 lg:pt-10 lg:pb-12">
      <Container className="relative z-10">
        <div className="grid min-w-0 grid-cols-1 items-center gap-7 sm:gap-12 lg:grid-cols-[minmax(0,1.02fr)_minmax(0,0.98fr)] lg:gap-10">
          <div className="relative z-10 min-w-0">
            <Eyebrow>VorldX Reach</Eyebrow>

            <h1 className="mt-4 font-display text-[clamp(2rem,5vw,4.55rem)] leading-[0.98] font-bold tracking-[-0.03em] text-ink">
              <span className="hero-brand-text">
                India's Tech Sales Network & Lead Management Platform
              </span>
            </h1>

            <p className="mt-6 max-w-[58ch] text-[15px] leading-relaxed text-muted sm:text-[16px]">
              We help technology companies connect with the right customers across India through our nationwide sales network. Our goal is to make sales faster, easier, and more reliable while creating growth opportunities for sales professionals.
            </p>

            <p className="mt-3 max-w-[58ch] text-[14px] leading-relaxed text-muted sm:text-[15px]">
              We connect the people who create technology products with the people who need them. We help turn great ideas into products that reach more users.
            </p>

            <div className="mt-5 flex w-full flex-col gap-3 sm:w-auto sm:flex-row sm:items-center">
              <LinkButton to="/book-demo?source=GET_STARTED" size="lg" withArrow className="min-h-12 w-full sm:w-auto">
                Get started
              </LinkButton>
              <LinkButton to="/book-demo" size="lg" variant="outline" className="min-h-12 w-full sm:w-auto">
                Book a demo
                <ArrowUpRight className="h-4 w-4" aria-hidden />
              </LinkButton>
            </div>

            <ul className="mt-8 grid gap-x-6 gap-y-2 text-[13.5px] text-muted sm:grid-cols-2">
              {[
                "A nationwide sales network for technology companies",
                "Flexible support for startups and growing teams",
                "Request details are stored securely when you submit a form",
                "Works on phone, tablet and desktop",
              ].map((t) => (
                <li key={t} className="flex items-start gap-2">
                  <ShieldCheck className="mt-0.5 h-4 w-4 shrink-0 text-[var(--color-gold)]" aria-hidden />
                  {t}
                </li>
              ))}
            </ul>

            <Reveal delay={0.32}>
              <dl className="mt-9 grid max-w-lg grid-cols-3 gap-2 border-t border-[var(--color-line)] pt-6 sm:gap-4">
                {[
                  { label: "Core platform modules", value: 5, suffix: "" },
                  { label: "ABCDE framework pillars", value: 5, suffix: "" },
                  { label: "Unified lead record", value: 1, suffix: "" },
                ].map((s) => (
                  <div key={s.label}>
                    <dt className="min-h-[4em] font-mono text-[10.5px] leading-tight tracking-wide text-muted uppercase">{s.label}</dt>
                    <dd className="mt-1">
                      <Counter to={s.value} suffix={s.suffix} className="font-display text-[26px] font-bold text-ink" />
                    </dd>
                  </div>
                ))}
              </dl>
            </Reveal>
          </div>

          <Reveal delay={0.12} y={26} className="min-w-0">
            <HeroConsole />
          </Reveal>
        </div>
      </Container>
    </section>
  );
}

function ABCDEApproach() {
  const principles = [
    ["Administration", "Building governance, territory discipline, and smooth sales operations."],
    ["Business", "Creating high-trust B2B partnerships between tech brands and buyers."],
    ["Creation", "Crafting repeatable outbound playbooks and go-to-market positioning."],
    ["Doing", "Turning sales strategy into daily demos, follow-ups, and pipeline results."],
    ["Earning", "Rewarding verified sales milestones and partner performance transparently."],
  ];

  return (
    <section className="relative py-8 sm:py-10 lg:py-12">
      <Container>
        <Reveal>
          <SectionHeading
            title={<span className="text-[#1685e8]">ABCDE Approach</span>}
            lead="Through our ABCDE approach, we make business growth simple and organised:"
          />
        </Reveal>
        <div className="mt-8 grid gap-4 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-5">
          {principles.map(([name, description], index) => (
            <Reveal key={name} delay={index * 0.06} className="h-full">
              <article className="h-full rounded-2xl border border-[var(--color-glass-line)] bg-[color-mix(in_oklab,var(--color-surface)_75%,transparent)] p-5 transition-colors duration-300 hover:border-[color-mix(in_oklab,var(--color-accent)_42%,var(--color-glass-line))]">
                <span className="inline-flex h-9 w-9 items-center justify-center rounded-full border border-[color-mix(in_oklab,var(--color-gold)_45%,transparent)] font-mono text-[12px] font-semibold text-[var(--color-gold)]">
                  {String(index + 1).padStart(2, "0")}
                </span>
                <h3 className="mt-5 font-display text-[17px] font-semibold text-[#1685e8]">{name}</h3>
                <p className="mt-2 text-[13.5px] leading-relaxed text-muted">{description}</p>
              </article>
            </Reveal>
          ))}
        </div>
      </Container>
    </section>
  );
}

/* ------------------------------- marquee ------------------------------- */

function CapabilityBand() {
  return (
    <div className="border-y border-[var(--color-glass-line)] bg-[color-mix(in_oklab,var(--color-surface)_60%,transparent)] py-4">
      <Container>
        <Marquee items={MARQUEE} />
      </Container>
    </div>
  );
}

/* ------------------------------- problem framing ------------------------------- */

function LeakGrid() {
  return (
    <section className="py-8 sm:py-10 lg:py-12">
      <Container>
        <div className="grid gap-6 lg:grid-cols-[0.9fr_1.1fr] lg:gap-14">
          <div className="lg:pt-4">
            <SectionHeading
              eyebrow="The actual problem"
              title={
                <>
                  Deals rarely die from rejection.
                  <br />
                  <span className="text-muted">They die from silence.</span>
                </>
              }
              lead="Four leaks account for most of the revenue a growing team cannot explain at quarter end. VorldX Reach is built around closing those four, in order."
            />
            <div className="mt-7 flex flex-wrap gap-3">
              <LinkButton to="/features" variant="outline" size="sm" withArrow>
                See how each module closes a leak
              </LinkButton>
              <TextLink to="/solutions">Match it to your team</TextLink>
            </div>
          </div>

          <RevealGroup className="grid gap-3 sm:grid-cols-2" step={0.09}>
            {LEAK_POINTS.map((leak, i) => (
              <Item key={leak.n} className={cn(i % 2 === 1 && "sm:mt-8")}>
                <Spotlight className="h-full">
                  <Card className="relative z-10 h-full p-5">
                    <div className="flex items-center justify-between">
                      <span className="num text-[12px] font-semibold text-[var(--color-gold-deep)] dark:text-[var(--color-gold)]">{leak.n}</span>
                      <leak.icon className="h-4 w-4 text-muted" aria-hidden />
                    </div>
                    <h3 className="relative z-10 mt-3 font-display text-[18px] leading-snug font-semibold text-ink">{leak.title}</h3>
                    <p className="relative z-10 mt-2 text-[14px] leading-relaxed text-muted">{leak.body}</p>
                  </Card>
                </Spotlight>
              </Item>
            ))}
          </RevealGroup>
        </div>
      </Container>
    </section>
  );
}
