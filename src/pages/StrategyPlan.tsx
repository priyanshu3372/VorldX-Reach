import { Compass, UserPlus, Flame, ShieldCheck, Rocket, Milestone } from "lucide-react";
import { Breadcrumbs, Card, Container, LinkButton, SectionHeading } from "@/components/ui";
import { RevealGroup, Item } from "@/components/motion";
import { useSeo } from "@/lib/seo";
import { useStrategySteps } from "@/lib/siteContentStore";

const ICON_LIST = [Compass, UserPlus, Flame, ShieldCheck, Rocket];
const ACCENTS = [
  { gradient: "from-amber-500/20 via-yellow-500/10 to-transparent", accent: "text-amber-400 border-amber-500/30 bg-amber-500/10" },
  { gradient: "from-cyan-500/20 via-blue-500/10 to-transparent", accent: "text-cyan-400 border-cyan-500/30 bg-cyan-500/10" },
  { gradient: "from-orange-500/20 via-amber-500/10 to-transparent", accent: "text-orange-400 border-orange-500/30 bg-orange-500/10" },
  { gradient: "from-emerald-500/20 via-teal-500/10 to-transparent", accent: "text-emerald-400 border-emerald-500/30 bg-emerald-500/10" },
  { gradient: "from-purple-500/20 via-pink-500/10 to-transparent", accent: "text-purple-400 border-purple-500/30 bg-purple-500/10" },
];

const PHASE_DESCRIPTIONS = [
  "Define your Ideal Customer Profile (ICP) and buyer personas across SaaS, software, IoT, and hardware to execute a focused market entry strategy with early buyer traction.",
  "Run structured multichannel outbound—combining outsourced sales pods, targeted email, LinkedIn outreach, and live product demos—to build a qualified sales pipeline.",
  "Build buyer trust and category authority through consistent prospect engagement, documented deployment outcomes, and clear product positioning across target markets.",
  "Replace heavy agency retainers with pay-per-performance sales outsourcing—aligning your channel sales and demand generation directly with measurable business outcomes.",
  "Scale repeatable sales playbooks across Tier-1, Tier-2, and Tier-3 Indian cities, expanding regional field sales execution and enterprise distribution as demand matures.",
];

export default function StrategyPlan() {
  const { items: strategySteps } = useStrategySteps();

  useSeo({
    title: "Go-to-Market (GTM) & Sales Strategy India | VorldX Reach",
    description:
      "Explore VorldX Reach's 5-phase Go-to-Market (GTM) strategy for tech brands in India—covering market entry, multichannel outbound, and pan-India scaling.",
    path: "/strategy",
    breadcrumbs: [{ name: "Home", url: "/" }],
  });

  return (
    <div className="relative overflow-hidden pt-2 pb-8 sm:pt-4 sm:pb-10 lg:pt-8 lg:pb-16">
      {/* Decorative ambient auras */}
      <div
        aria-hidden="true"
        className="pointer-events-none absolute -top-40 left-1/3 -translate-x-1/2 h-[500px] w-[800px] rounded-full bg-[radial-gradient(ellipse_at_center,rgba(245,158,11,0.12),transparent_70%)] blur-3xl -z-10"
      />

      <Container>
        <Breadcrumbs
          items={[
            { label: "Home", to: "/" },
            { label: "Strategy Plan", to: "/strategy" },
          ]}
          className="mb-1"
        />

        <div className="mt-1 flex flex-col gap-5 border-b border-[var(--color-glass-line)] pb-5 sm:gap-6 sm:pb-6 md:mt-2 md:flex-row md:items-end md:justify-between">
          <div>
            <SectionHeading
              as="h1"
              eyebrow="Execution Roadmap"
              title="Go-to-Market (GTM) Strategy"
            />
            <p className="mt-3 text-[15px] sm:text-[16px] text-muted max-w-2xl leading-relaxed">
              A structured 5-phase Go-to-Market (GTM) blueprint helping software, SaaS, and hardware brands execute market entry, multichannel outbound, and pan-India sales scaling.
            </p>
          </div>

          <div className="flex items-center gap-2.5 shrink-0 rounded-2xl border border-[var(--color-glass-line)] bg-[var(--color-glass-panel)] px-4 py-2.5 backdrop-blur-md shadow-sm">
            <Milestone className="h-4 w-4 text-[var(--color-gold)]" />
            <span className="text-[13px] font-semibold text-ink">5-Stage Execution</span>
          </div>
        </div>

        <RevealGroup className="mt-7 grid grid-cols-1 gap-4 sm:mt-10 sm:gap-6 md:grid-cols-2 lg:grid-cols-3" step={0.08}>
          {strategySteps.map((step, idx) => {
            const Icon = ICON_LIST[idx % ICON_LIST.length];
            const color = ACCENTS[idx % ACCENTS.length];
            const isFeatured = idx === 0;

            return (
              <Item key={step.id || step.title} className={isFeatured ? "md:col-span-2 lg:col-span-2" : ""}>
                <Card
                  interactive
                  className="group relative h-full flex flex-col justify-between p-4 sm:p-6 lg:p-8 rounded-2xl border border-[var(--color-glass-line)] bg-gradient-to-b from-[var(--color-surface)]/90 to-[var(--color-surface)] transition-all duration-300 hover:-translate-y-1 hover:border-[var(--color-gold)]/40 hover:shadow-[0_12px_36px_-10px_rgba(245,158,11,0.18)] overflow-hidden"
                >
                  <div
                    aria-hidden="true"
                    className={`pointer-events-none absolute inset-x-0 top-0 h-32 bg-gradient-to-b ${color.gradient} opacity-50 group-hover:opacity-100 transition-opacity duration-500`}
                  />

                  <div className="relative z-10 flex items-center justify-between gap-4">
                    <div className="flex items-center gap-2.5">
                      <span className="inline-flex items-center justify-center h-8 px-2.5 rounded-lg border border-[var(--color-glass-line)] bg-[var(--color-glass-panel)] font-mono text-[13px] font-bold text-[var(--color-gold-deep)] dark:text-[var(--color-gold)] shadow-inner">
                        {step.num || String(idx + 1).padStart(2, "0")}
                      </span>
                      <span className={`text-[11px] font-semibold tracking-wider uppercase px-2.5 py-1 rounded-md border ${color.accent}`}>
                        {step.phase || `Phase ${String(idx + 1).padStart(2, "0")}`}
                      </span>
                    </div>

                    <div className="grid h-11 w-11 place-items-center rounded-xl border border-[var(--color-glass-line)] bg-[var(--color-glass-panel)] text-ink group-hover:text-[var(--color-gold)] group-hover:border-[var(--color-gold)]/30 group-hover:scale-110 transition-all duration-300 shadow-sm">
                      <Icon className="h-5 w-5" />
                    </div>
                  </div>

                  <div className="relative z-10 mt-6">
                    <h2 className="font-display text-[20px] sm:text-[22px] font-bold text-ink tracking-tight group-hover:text-[var(--color-gold)] transition-colors duration-200">
                      {step.title}
                    </h2>
                    <p className="mt-3 text-[14.5px] sm:text-[15px] leading-relaxed text-muted font-normal">
                      {PHASE_DESCRIPTIONS[idx] ?? step.desc}
                    </p>
                  </div>

                  <div className="relative z-10 mt-6 flex flex-wrap items-start gap-2 border-t border-[var(--color-glass-line)]/60 pt-4 text-[13px] font-medium text-muted">
                    <span className="min-w-0 break-words text-[var(--color-gold-deep)] dark:text-[var(--color-gold)] font-mono text-xs">
                      {step.deliverable}
                    </span>
                  </div>
                </Card>
              </Item>
            );
          })}
        </RevealGroup>

        <div className="mt-10 flex flex-wrap items-center gap-3">
          <LinkButton to="/how-we-work" size="sm" variant="outline" withArrow>
            See how we work
          </LinkButton>
          <LinkButton to="/support-organizations" size="sm" variant="ghost">
            Explore organizational support
          </LinkButton>
        </div>
      </Container>
    </div>
  );
}

