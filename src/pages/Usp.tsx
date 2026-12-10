import { Globe, DollarSign, Rocket, Zap, BarChart3, Sparkles } from "lucide-react";
import { Breadcrumbs, Card, Container, LinkButton, SectionHeading } from "@/components/ui";
import { RevealGroup, Item } from "@/components/motion";
import { useSeo } from "@/lib/seo";
import { useUspItems } from "@/lib/siteContentStore";

const ICON_LIST = [Globe, DollarSign, Rocket, Zap, BarChart3];
const ACCENTS = [
  { gradient: "from-blue-500/20 via-cyan-500/10 to-transparent", accent: "text-blue-400 border-blue-500/30 bg-blue-500/10" },
  { gradient: "from-emerald-500/20 via-teal-500/10 to-transparent", accent: "text-emerald-400 border-emerald-500/30 bg-emerald-500/10" },
  { gradient: "from-amber-500/20 via-yellow-500/10 to-transparent", accent: "text-amber-400 border-amber-500/30 bg-amber-500/10" },
  { gradient: "from-purple-500/20 via-pink-500/10 to-transparent", accent: "text-purple-400 border-purple-500/30 bg-purple-500/10" },
  { gradient: "from-rose-500/20 via-red-500/10 to-transparent", accent: "text-rose-400 border-rose-500/30 bg-rose-500/10" },
];

const USP_DESCRIPTIONS = [
  "Expand your tech product distribution to early adopters and enterprise buyers across major Indian business hubs and high-growth regional markets.",
  "Avoid heavy fixed agency retainers with a pay-per-performance sales model—aligning spend with qualified demos, adoption milestones, and closed deals.",
  "Flexible engagement terms, structured pilot programs, and practical go-to-market positioning built for early-stage and scaling tech founders.",
  "Skip months of recruiting and training delays by plugging into vetted, field-ready outsourced sales teams prepared to pitch your product fast.",
  "Maintain full sales pipeline visibility through live CRM dashboards tracking outreach activity, demo conversion ratios, deal velocity, and buyer feedback.",
];

export default function Usp() {
  const { items: uspList } = useUspItems();

  useSeo({
    title: "Outsourced Tech Sales Network India | USP | VorldX Reach",
    description:
      "Why tech brands choose VorldX Reach for sales outsourcing in India: pay-per-performance sales, field execution, rapid deployment, and live CRM tracking.",
    path: "/usp",
    breadcrumbs: [{ name: "Home", url: "/" }],
  });

  return (
    <div className="relative overflow-hidden pt-2 pb-8 sm:pt-4 sm:pb-10 lg:pt-8 lg:pb-16">
      {/* Decorative ambient auras */}
      <div
        aria-hidden="true"
        className="pointer-events-none absolute -top-40 right-1/4 h-[500px] w-[800px] rounded-full bg-[radial-gradient(ellipse_at_center,rgba(59,130,246,0.12),transparent_70%)] blur-3xl -z-10"
      />

      <Container>
        <Breadcrumbs
          items={[
            { label: "Home", to: "/" },
            { label: "USP", to: "/usp" },
          ]}
          className="mb-1"
        />

        <div className="mt-1 flex flex-col gap-5 border-b border-[var(--color-glass-line)] pb-5 sm:gap-6 sm:pb-6 md:mt-2 md:flex-row md:items-end md:justify-between">
          <div>
            <SectionHeading
              as="h1"
              eyebrow="Core Differentiators"
              title="Our Sales Outsourcing USP"
            />
            <p className="mt-3 text-[15px] sm:text-[16px] text-muted max-w-2xl leading-relaxed">
              Why software, SaaS, and hardware brands choose VorldX Reach for sales outsourcing in India over traditional agencies and slow in-house hiring.
            </p>
          </div>

          <div className="flex items-center gap-2.5 shrink-0 rounded-2xl border border-[var(--color-glass-line)] bg-[var(--color-glass-panel)] px-4 py-2.5 backdrop-blur-md shadow-sm">
            <Sparkles className="h-4 w-4 text-[var(--color-gold)]" />
            <span className="text-[13px] font-semibold text-ink">Competitive Moat</span>
          </div>
        </div>

        <RevealGroup className="mt-7 grid grid-cols-1 gap-4 sm:mt-10 sm:gap-6 md:grid-cols-2 lg:grid-cols-3" step={0.08}>
          {uspList.map((item, idx) => {
            const Icon = ICON_LIST[idx % ICON_LIST.length];
            const visual = ACCENTS[idx % ACCENTS.length];
            const isFeatured = idx === 0;

            return (
              <Item key={item.id || item.title} className={isFeatured ? "md:col-span-2 lg:col-span-2" : ""}>
                <Card
                  interactive
                  className="group relative h-full flex flex-col justify-between p-4 sm:p-6 lg:p-8 rounded-2xl border border-[var(--color-glass-line)] bg-gradient-to-b from-[var(--color-surface)]/90 to-[var(--color-surface)] transition-all duration-300 hover:-translate-y-1 hover:border-[var(--color-gold)]/40 hover:shadow-[0_12px_36px_-10px_rgba(245,158,11,0.18)] overflow-hidden"
                >
                  <div
                    aria-hidden="true"
                    className={`pointer-events-none absolute inset-x-0 top-0 h-32 bg-gradient-to-b ${visual.gradient} opacity-50 group-hover:opacity-100 transition-opacity duration-500`}
                  />

                  <div className="relative z-10 flex items-center justify-between gap-4">
                    <div className="flex items-center gap-2.5">
                      <span className="inline-flex items-center justify-center h-8 px-2.5 rounded-lg border border-[var(--color-glass-line)] bg-[var(--color-glass-panel)] font-mono text-[13px] font-bold text-[var(--color-gold-deep)] dark:text-[var(--color-gold)] shadow-inner">
                        {item.num || String(idx + 1).padStart(2, "0")}
                      </span>
                      <span className={`text-[11px] font-semibold tracking-wider uppercase px-2.5 py-1 rounded-md border ${visual.accent}`}>
                        {idx === 3 ? "Rapid Deployment" : item.tag}
                      </span>
                    </div>

                    <div className="grid h-11 w-11 place-items-center rounded-xl border border-[var(--color-glass-line)] bg-[var(--color-glass-panel)] text-ink group-hover:text-[var(--color-gold)] group-hover:border-[var(--color-gold)]/30 group-hover:scale-110 transition-all duration-300 shadow-sm">
                      <Icon className="h-5 w-5" />
                    </div>
                  </div>

                  <div className="relative z-10 mt-6">
                    <h2 className="font-display text-[20px] sm:text-[22px] font-bold text-ink tracking-tight group-hover:text-[var(--color-gold)] transition-colors duration-200">
                      {item.title}
                    </h2>
                    <p className="mt-3 text-[14.5px] sm:text-[15px] leading-relaxed text-muted font-normal">
                      {USP_DESCRIPTIONS[idx] ?? item.desc}
                    </p>
                  </div>

                  <div className="relative z-10 mt-6 flex flex-wrap items-start gap-2 border-t border-[var(--color-glass-line)]/60 pt-4 text-[13px] font-medium text-muted">
                    <span className="min-w-0 break-words text-[var(--color-gold-deep)] dark:text-[var(--color-gold)] font-mono text-xs">
                      {item.metric}
                    </span>
                  </div>
                </Card>
              </Item>
            );
          })}
        </RevealGroup>

        {/* Model Comparison Table */}
        <section className="mt-14">
          <SectionHeading
            eyebrow="Model Comparison"
            title="VorldX Reach vs. In-House SDR Team vs. Lead Gen Agencies"
          />
          <Card className="mt-6 overflow-hidden border-[var(--color-glass-line)]">
            <div className="overflow-x-auto">
              <table className="w-full min-w-[640px] border-collapse text-left text-sm">
                <thead>
                  <tr className="border-b border-[var(--color-glass-line)] bg-[var(--color-glass-panel)]">
                    <th className="px-4 py-3.5 font-display text-[13px] font-semibold uppercase tracking-wider text-muted">
                      Dimension
                    </th>
                    <th className="px-4 py-3.5 font-display text-[14px] font-bold text-[var(--color-gold-deep)] dark:text-[var(--color-gold)]">
                      VorldX Reach
                    </th>
                    <th className="px-4 py-3.5 font-display text-[14px] font-semibold text-ink">
                      In-House SDR Team
                    </th>
                    <th className="px-4 py-3.5 font-display text-[14px] font-semibold text-ink">
                      Lead Gen Agencies
                    </th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-[var(--color-glass-line)]">
                  {[
                    {
                      dimension: "Cost Structure",
                      vorldx: "Performance-aligned commissions",
                      inhouse: "High fixed salaries + HR overhead",
                      agency: "Fixed monthly retainer regardless of revenue",
                    },
                    {
                      dimension: "Launch & Ramp-Up Speed",
                      vorldx: "Weeks via active pan-India network",
                      inhouse: "2–4 months hiring & onboarding",
                      agency: "3–6 weeks for basic list outreach",
                    },
                    {
                      dimension: "Sales Execution Scope",
                      vorldx: "Full funnel (outreach, demos, closing)",
                      inhouse: "Full funnel (limited to hired city)",
                      agency: "Top-of-funnel leads only (no demos/closing)",
                    },
                    {
                      dimension: "Pipeline & KPI Visibility",
                      vorldx: "Unified live CRM & stage tracking",
                      inhouse: "Separate internal CRM setup required",
                      agency: "Weekly spreadsheet or email handoffs",
                    },
                  ].map((row) => (
                    <tr key={row.dimension} className="transition-colors hover:bg-[var(--color-glass-panel)]/40">
                      <td className="px-4 py-3.5 font-display font-semibold text-ink">
                        {row.dimension}
                      </td>
                      <td className="px-4 py-3.5 font-medium text-ink">
                        {row.vorldx}
                      </td>
                      <td className="px-4 py-3.5 text-muted">
                        {row.inhouse}
                      </td>
                      <td className="px-4 py-3.5 text-muted">
                        {row.agency}
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </Card>
        </section>

        <div className="mt-10 flex flex-wrap items-center gap-3">
          <LinkButton to="/support-organizations" size="sm" variant="outline" withArrow>
            How we support organizations
          </LinkButton>
          <LinkButton to="/book-demo" size="sm" variant="ghost">
            Book a demo
          </LinkButton>
        </div>
      </Container>
    </div>
  );
}

