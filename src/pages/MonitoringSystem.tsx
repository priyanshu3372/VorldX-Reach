import { Activity, LayoutDashboard, FileSpreadsheet, RefreshCw, Target, Radio } from "lucide-react";
import { Breadcrumbs, Card, Container, LinkButton, SectionHeading } from "@/components/ui";
import { RevealGroup, Item } from "@/components/motion";
import { useSeo } from "@/lib/seo";
import { useMonitoringItems } from "@/lib/siteContentStore";

const ICON_LIST = [Activity, LayoutDashboard, FileSpreadsheet, RefreshCw, Target];
const ACCENTS = [
  { gradient: "from-amber-500/20 via-yellow-500/10 to-transparent", accent: "text-amber-400 border-amber-500/30 bg-amber-500/10" },
  { gradient: "from-blue-500/20 via-indigo-500/10 to-transparent", accent: "text-blue-400 border-blue-500/30 bg-blue-500/10" },
  { gradient: "from-emerald-500/20 via-teal-500/10 to-transparent", accent: "text-emerald-400 border-emerald-500/30 bg-emerald-500/10" },
  { gradient: "from-purple-500/20 via-pink-500/10 to-transparent", accent: "text-purple-400 border-purple-500/30 bg-purple-500/10" },
  { gradient: "from-rose-500/20 via-red-500/10 to-transparent", accent: "text-rose-400 border-rose-500/30 bg-rose-500/10" },
];

const MONITORING_DESCRIPTIONS = [
  "Track every lead end-to-end with live CRM tracking—logging follow-up timelines, demo notes, deal stages, and buyer interactions in one place.",
  "Monitor regional revenue, product-line traction, rep activity, and stage-to-stage conversion rates from a unified executive dashboard.",
  "Receive structured weekly sales reporting and monthly executive reviews covering pipeline health, outreach volume, and deal progress.",
  "Capture ground-level buyer objections and market insights from field sales teams to continuously refine your pitch and product positioning.",
  "Measure sales outsourcing KPIs that matter—conversion velocity, qualified demo ratios, regional coverage, and closed revenue attribution.",
];

export default function MonitoringSystem() {
  const { items: monitoringItems } = useMonitoringItems();

  useSeo({
    title: "Sales CRM Tracking & KPI Reporting | VorldX Reach",
    description:
      "Get full sales pipeline visibility with VorldX Reach—live CRM tracking, regional dashboards, weekly sales reporting, and clear conversion KPIs.",
    path: "/monitoring",
    breadcrumbs: [{ name: "Home", url: "/" }],
  });

  return (
    <div className="relative overflow-hidden pt-2 pb-8 sm:pt-4 sm:pb-10 lg:pt-8 lg:pb-16">
      {/* Background ambient lighting */}
      <div
        aria-hidden="true"
        className="pointer-events-none absolute -top-32 left-1/2 -translate-x-1/2 h-[450px] w-[750px] rounded-full bg-[radial-gradient(ellipse_at_center,rgba(59,130,246,0.12),transparent_70%)] blur-3xl -z-10"
      />

      <Container>
        <Breadcrumbs
          items={[
            { label: "Home", to: "/" },
            { label: "Monitoring System", to: "/monitoring" },
          ]}
          className="mb-1"
        />

        <div className="mt-1 flex flex-col gap-5 border-b border-[var(--color-glass-line)] pb-5 sm:gap-6 sm:pb-6 md:mt-2 md:flex-row md:items-end md:justify-between">
          <div>
            <SectionHeading
              as="h1"
              eyebrow="Tracking & Metrics Engine"
              title="Sales Monitoring & CRM"
            />
            <p className="mt-3 text-[15px] sm:text-[16px] text-muted max-w-2xl leading-relaxed">
              Transparent CRM tracking and sales reporting giving tech founders real-time sales pipeline visibility across every outreach, demo, and regional conversion.
            </p>
          </div>

          <div className="flex items-center gap-2.5 shrink-0 rounded-2xl border border-[var(--color-glass-line)] bg-[var(--color-glass-panel)] px-4 py-2.5 backdrop-blur-md shadow-sm">
            <Radio className="h-4 w-4 text-emerald-400 animate-pulse" />
            <span className="text-[13px] font-semibold text-ink">Live Telemetry Active</span>
          </div>
        </div>

        <RevealGroup className="mt-7 grid grid-cols-1 gap-4 sm:mt-10 sm:gap-6 md:grid-cols-2 lg:grid-cols-3" step={0.08}>
          {monitoringItems.map((item, idx) => {
            const Icon = ICON_LIST[idx % ICON_LIST.length];
            const color = ACCENTS[idx % ACCENTS.length];
            const isFeatured = idx === 0;

            return (
              <Item key={item.id || item.title} className={isFeatured ? "md:col-span-2 lg:col-span-2" : ""}>
                <Card
                  interactive
                  className="group relative h-full flex flex-col justify-between p-4 sm:p-6 lg:p-8 rounded-2xl border border-[var(--color-glass-line)] bg-gradient-to-b from-[var(--color-surface)]/90 to-[var(--color-surface)] transition-all duration-300 hover:-translate-y-1 hover:border-[var(--color-gold)]/40 hover:shadow-[0_12px_36px_-10px_rgba(59,130,246,0.18)] overflow-hidden"
                >
                  <div
                    aria-hidden="true"
                    className={`pointer-events-none absolute inset-x-0 top-0 h-32 bg-gradient-to-b ${color.gradient} opacity-50 group-hover:opacity-100 transition-opacity duration-500`}
                  />

                  <div className="relative z-10 flex items-center justify-between gap-4">
                    <div className="flex items-center gap-2.5">
                      <span className="inline-flex items-center justify-center h-8 px-2.5 rounded-lg border border-[var(--color-glass-line)] bg-[var(--color-glass-panel)] font-mono text-[13px] font-bold text-[var(--color-gold-deep)] dark:text-[var(--color-gold)] shadow-inner">
                        {item.num || String(idx + 1).padStart(2, "0")}
                      </span>
                      <span className={`text-[11px] font-semibold tracking-wider uppercase px-2.5 py-1 rounded-md border ${color.accent}`}>
                        {idx === 4 ? "Measurable KPIs" : item.tag}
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
                      {MONITORING_DESCRIPTIONS[idx] ?? item.desc}
                    </p>
                  </div>

                  <div className="relative z-10 mt-6 flex flex-wrap items-start gap-2 border-t border-[var(--color-glass-line)]/60 pt-4 text-[13px] font-medium text-muted">
                    <span className="text-[var(--color-gold-deep)] dark:text-[var(--color-gold)] font-mono font-medium">
                      {item.kpi}
                    </span>
                  </div>
                </Card>
              </Item>
            );
          })}
        </RevealGroup>

        <div className="mt-10 flex flex-wrap items-center gap-3">
          <LinkButton to="/features#analytics" size="sm" variant="outline" withArrow>
            Performance Analytics module
          </LinkButton>
          <LinkButton to="/features#sales-pipeline" size="sm" variant="ghost">
            Sales Pipeline Management
          </LinkButton>
        </div>
      </Container>
    </div>
  );
}

