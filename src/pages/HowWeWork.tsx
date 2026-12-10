import { Check, UserCheck, MapPin, PlayCircle, BarChart2, TrendingUp, Sparkles, ArrowRight } from "lucide-react";
import { Breadcrumbs, Card, Container, LinkButton, SectionHeading } from "@/components/ui";
import { RevealGroup, Item } from "@/components/motion";
import { useSeo } from "@/lib/seo";
import { useHowWeWorkSteps } from "@/lib/siteContentStore";

const ICON_LIST = [UserCheck, MapPin, PlayCircle, BarChart2, TrendingUp];
const ACCENTS = [
  { gradient: "from-amber-500/20 via-yellow-500/10 to-transparent", accent: "text-amber-400 border-amber-500/30 bg-amber-500/10" },
  { gradient: "from-blue-500/20 via-cyan-500/10 to-transparent", accent: "text-blue-400 border-blue-500/30 bg-blue-500/10" },
  { gradient: "from-emerald-500/20 via-teal-500/10 to-transparent", accent: "text-emerald-400 border-emerald-500/30 bg-emerald-500/10" },
  { gradient: "from-purple-500/20 via-pink-500/10 to-transparent", accent: "text-purple-400 border-purple-500/30 bg-purple-500/10" },
  { gradient: "from-rose-500/20 via-red-500/10 to-transparent", accent: "text-rose-400 border-rose-500/30 bg-rose-500/10" },
];

const STEP_DESCRIPTIONS = [
  "Align on your tech product value proposition, Ideal Customer Profile (ICP), and revenue targets under transparent, performance-aligned partnership terms.",
  "Assign vetted outsourced SDR/BDR and field sales reps across target Indian territories with localized playbooks built for lead qualification and demo booking.",
  "Our sales teams run multichannel prospecting, conduct live product demonstrations, and close deals while logging every follow-up and deal stage in our cloud CRM.",
  "Receive live pipeline dashboards and weekly performance reports alongside ground-level buyer feedback to sharpen your pitch and objection handling.",
  "Optimize conversion funnels using real traction data, then expand outbound sales coverage into new Indian cities, verticals, and enterprise buyer segments.",
];

export default function HowWeWork() {
  const { items: steps } = useHowWeWorkSteps();

  useSeo({
    title: "Outsourced Sales Execution Process | VorldX Reach",
    description:
      "See VorldX Reach's 5-step outsourced sales process in India: client onboarding, SDR/BDR deployment, lead qualification, demo booking, and CRM tracking.",
    path: "/how-we-work",
    breadcrumbs: [{ name: "Home", url: "/" }],
  });

  return (
    <div className="relative overflow-hidden pt-2 pb-8 sm:pt-4 sm:pb-10 lg:pt-8 lg:pb-16">
      {/* Decorative ambient auras */}
      <div
        aria-hidden="true"
        className="pointer-events-none absolute -top-40 left-1/2 -translate-x-1/2 h-[500px] w-[800px] rounded-full bg-[radial-gradient(ellipse_at_center,rgba(245,158,11,0.12),transparent_70%)] blur-3xl -z-10"
      />

      <Container>
        <Breadcrumbs
          items={[
            { label: "Home", to: "/" },
            { label: "How We Work", to: "/how-we-work" },
          ]}
          className="mb-1"
        />

        <div className="mt-1 flex flex-col gap-5 border-b border-[var(--color-glass-line)] pb-5 sm:gap-6 sm:pb-6 md:mt-2 md:flex-row md:items-end md:justify-between">
          <div>
            <SectionHeading
              as="h1"
              eyebrow="Proven Methodology"
              title="How Our Sales Process Works"
            />
            <p className="mt-3 text-[15px] sm:text-[16px] text-muted max-w-2xl leading-relaxed">
              Our structured 5-step outsourced sales process turns your tech product into a predictable revenue engine—from ICP onboarding and SDR/BDR deployment to qualified demos and closed deals.
            </p>
          </div>

          <div className="flex items-center gap-2.5 shrink-0 rounded-2xl border border-[var(--color-glass-line)] bg-[var(--color-glass-panel)] px-4 py-2.5 backdrop-blur-md shadow-sm">
            <Sparkles className="h-4 w-4 text-[var(--color-gold)]" />
            <span className="text-[13px] font-semibold text-ink">Turnkey Execution</span>
          </div>
        </div>

        <RevealGroup className="mt-7 grid grid-cols-1 gap-4 sm:mt-10 sm:gap-6 md:grid-cols-2 lg:grid-cols-3" step={0.08}>
          {steps.map((step, idx) => {
            const Icon = ICON_LIST[idx % ICON_LIST.length];
            const color = ACCENTS[idx % ACCENTS.length];
            const isFeatured = idx === 0;

            return (
              <Item key={step.id || step.num || step.title} className={isFeatured ? "md:col-span-2 lg:col-span-2" : ""}>
                <Card
                  interactive
                  className="group relative h-full flex flex-col justify-between p-4 sm:p-6 lg:p-8 rounded-2xl border border-[var(--color-glass-line)] bg-gradient-to-b from-[var(--color-surface)]/90 to-[var(--color-surface)] transition-all duration-300 hover:-translate-y-1 hover:border-[var(--color-gold)]/40 hover:shadow-[0_12px_36px_-10px_rgba(245,158,11,0.18)] overflow-hidden"
                >
                  <div
                    aria-hidden="true"
                    className={`pointer-events-none absolute inset-x-0 top-0 h-32 bg-gradient-to-b ${color.gradient} opacity-50 group-hover:opacity-100 transition-opacity duration-500`}
                  />

                  {/* Header Row */}
                  <div className="relative z-10 flex items-center justify-between gap-4">
                    <div className="flex items-center gap-2.5">
                      <span className="inline-flex items-center justify-center h-8 px-2.5 rounded-lg border border-[var(--color-glass-line)] bg-[var(--color-glass-panel)] font-mono text-[13px] font-bold text-[var(--color-gold-deep)] dark:text-[var(--color-gold)] shadow-inner">
                        {step.num || String(idx + 1).padStart(2, "0")}
                      </span>
                      <span className={`text-[11px] font-semibold tracking-wider uppercase px-2.5 py-1 rounded-md border ${color.accent}`}>
                        {step.tag}
                      </span>
                    </div>

                    <div className="grid h-11 w-11 place-items-center rounded-xl border border-[var(--color-glass-line)] bg-[var(--color-glass-panel)] text-ink group-hover:text-[var(--color-gold)] group-hover:border-[var(--color-gold)]/30 group-hover:scale-110 transition-all duration-300 shadow-sm">
                      <Icon className="h-5 w-5" />
                    </div>
                  </div>

                  {/* Title & Bullets */}
                  <div className="relative z-10 mt-6">
                    <h2 className="font-display text-[20px] sm:text-[22px] font-bold text-ink tracking-tight group-hover:text-[var(--color-gold)] transition-colors duration-200">
                      {step.title}
                    </h2>
                    <ul className="mt-5 space-y-3">
                      {(STEP_DESCRIPTIONS[idx] ? [STEP_DESCRIPTIONS[idx]] : step.bullets || []).map((b) => (
                        <li key={b} className="flex items-start gap-3 text-[14px] sm:text-[14.5px] leading-relaxed text-muted">
                          <span className="mt-1 grid h-5 w-5 shrink-0 place-items-center rounded-full bg-[color-mix(in_oklab,var(--color-gold)_18%,transparent)] text-[var(--color-gold-deep)] dark:text-[var(--color-gold)]">
                            <Check className="h-3 w-3" aria-hidden />
                          </span>
                          <span>{b}</span>
                        </li>
                      ))}
                    </ul>
                  </div>

                  {/* Footer hint */}
                  <div className="relative z-10 mt-6 flex flex-wrap items-start justify-between gap-2 border-t border-[var(--color-glass-line)]/60 pt-4 text-[13px] font-medium text-muted">
                    <span className="text-[var(--color-gold-deep)] dark:text-[var(--color-gold)] font-mono text-xs">
                      Step {idx + 1} of {steps.length}
                    </span>
                    <ArrowRight className="h-4 w-4 text-muted group-hover:text-[var(--color-gold)] group-hover:translate-x-1 transition-transform duration-200" />
                  </div>
                </Card>
              </Item>
            );
          })}
        </RevealGroup>

        <div className="mt-10 flex flex-wrap items-center gap-3">
          <LinkButton to="/monitoring" size="sm" variant="outline" withArrow>
            Explore our monitoring system
          </LinkButton>
          <LinkButton to="/book-demo" size="sm" variant="ghost">
            Schedule a walkthrough
          </LinkButton>
        </div>
      </Container>
    </div>
  );
}

