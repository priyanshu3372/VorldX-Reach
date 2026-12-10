import { Users, GraduationCap, TrendingUp, Coins, Award, Sparkles } from "lucide-react";
import { Breadcrumbs, Card, Container, LinkButton, SectionHeading } from "@/components/ui";
import { RevealGroup, Item } from "@/components/motion";
import { useSeo } from "@/lib/seo";
import { useTeamOpportunities } from "@/lib/siteContentStore";

const ICON_LIST = [Users, GraduationCap, TrendingUp, Coins, Award];
const ACCENTS = [
  { gradient: "from-amber-500/20 via-yellow-500/10 to-transparent", accent: "text-amber-400 border-amber-500/30 bg-amber-500/10" },
  { gradient: "from-blue-500/20 via-cyan-500/10 to-transparent", accent: "text-cyan-400 border-cyan-500/30 bg-cyan-500/10" },
  { gradient: "from-emerald-500/20 via-teal-500/10 to-transparent", accent: "text-emerald-400 border-emerald-500/30 bg-emerald-500/10" },
  { gradient: "from-yellow-500/20 via-orange-500/10 to-transparent", accent: "text-yellow-400 border-yellow-500/30 bg-yellow-500/10" },
  { gradient: "from-purple-500/20 via-pink-500/10 to-transparent", accent: "text-purple-400 border-purple-500/30 bg-purple-500/10" },
];

export default function TeamNetwork() {
  const { items: opportunities } = useTeamOpportunities();

  useSeo({
    title: "Tech Sales Network & Partner Opportunities | VorldX Reach",
    description:
      "Join VorldX Reach's India tech sales network. Explore sales partner opportunities with structured training, revenue sharing, and leadership growth paths.",
    path: "/team-network",
    breadcrumbs: [{ name: "Home", url: "/" }],
  });

  return (
    <div className="relative overflow-hidden pt-2 pb-8 sm:pt-4 sm:pb-10 lg:pt-8 lg:pb-16">
      {/* Decorative ambient auras */}
      <div
        aria-hidden="true"
        className="pointer-events-none absolute -top-40 left-1/2 -translate-x-1/2 h-[500px] w-[800px] rounded-full bg-[radial-gradient(ellipse_at_center,rgba(245,158,11,0.12),transparent_70%)] blur-3xl -z-10"
      />
      <div
        aria-hidden="true"
        className="pointer-events-none absolute top-1/2 -right-40 h-[400px] w-[500px] rounded-full bg-[radial-gradient(ellipse_at_center,rgba(59,130,246,0.08),transparent_70%)] blur-3xl -z-10"
      />

      <Container>
        <Breadcrumbs
          items={[
            { label: "Home", to: "/" },
            { label: "Team & Network", to: "/team-network" },
          ]}
          className="mb-1"
        />

        <div className="mt-1 flex flex-col gap-5 border-b border-[var(--color-glass-line)] pb-5 sm:gap-6 sm:pb-6 md:mt-2 md:flex-row md:items-end md:justify-between">
          <div>
            <SectionHeading
              as="h1"
              eyebrow="Careers & Ecosystem Growth"
              title="Team & Network Opportunities"
            />
            <p className="mt-3 text-[15px] sm:text-[16px] text-muted max-w-2xl leading-relaxed">
              Empowering sales leaders and ambitious professionals across India with high-yield compensation, structured mentorship, and enterprise-grade tools.
            </p>
          </div>

          <div className="flex items-center gap-3 shrink-0 rounded-2xl border border-[var(--color-glass-line)] bg-[var(--color-glass-panel)] px-4 py-2.5 backdrop-blur-md shadow-sm">
            <span className="flex h-2.5 w-2.5 rounded-full bg-emerald-400 animate-ping" />
            <span className="text-[13px] font-semibold text-ink flex items-center gap-1.5">
              <Sparkles className="h-3.5 w-3.5 text-[var(--color-gold)]" /> Active Hiring Network
            </span>
          </div>
        </div>

        {/* Dynamic Card Grid */}
        <RevealGroup className="mt-7 grid grid-cols-1 gap-4 sm:mt-10 sm:gap-6 md:grid-cols-2 lg:grid-cols-3" step={0.08}>
          {opportunities.map((item, idx) => {
            const Icon = ICON_LIST[idx % ICON_LIST.length];
            const visual = ACCENTS[idx % ACCENTS.length];
            const isFeatured = idx === 0;

            return (
              <Item key={item.id || item.title} className={isFeatured ? "md:col-span-2 lg:col-span-2" : ""}>
                <Card
                  interactive
                  className={`group relative h-full flex flex-col justify-between p-4 sm:p-6 lg:p-8 rounded-2xl border border-[var(--color-glass-line)] bg-gradient-to-b from-[var(--color-surface)]/90 to-[var(--color-surface)] transition-all duration-300 hover:-translate-y-1 hover:border-[var(--color-gold)]/40 hover:shadow-[0_12px_36px_-10px_rgba(245,158,11,0.18)] overflow-hidden`}
                >
                  {/* Subtle Top Gradient glow */}
                  <div
                    aria-hidden="true"
                    className={`pointer-events-none absolute inset-x-0 top-0 h-32 bg-gradient-to-b ${visual.gradient} opacity-50 group-hover:opacity-100 transition-opacity duration-500`}
                  />

                  {/* Header row: Number + Tag + Icon */}
                  <div className="relative z-10 flex items-center justify-between gap-4">
                    <div className="flex items-center gap-2.5">
                      <span className="inline-flex items-center justify-center h-8 px-2.5 rounded-lg border border-[var(--color-glass-line)] bg-[var(--color-glass-panel)] font-mono text-[13px] font-bold text-[var(--color-gold-deep)] dark:text-[var(--color-gold)] shadow-inner">
                        {item.num || String(idx + 1).padStart(2, "0")}
                      </span>
                      <span className={`text-[11px] font-semibold tracking-wider uppercase px-2.5 py-1 rounded-md border ${visual.accent}`}>
                        {item.tag}
                      </span>
                    </div>

                    <div className="grid h-11 w-11 place-items-center rounded-xl border border-[var(--color-glass-line)] bg-[var(--color-glass-panel)] text-ink group-hover:text-[var(--color-gold)] group-hover:border-[var(--color-gold)]/30 group-hover:scale-110 transition-all duration-300 shadow-sm">
                      <Icon className="h-5 w-5" />
                    </div>
                  </div>

                  {/* Content */}
                  <div className="relative z-10 mt-6">
                    <h2 className="font-display text-[20px] sm:text-[22px] font-bold text-ink tracking-tight group-hover:text-[var(--color-gold)] transition-colors duration-200">
                      {item.title}
                    </h2>
                    <p className="mt-3 text-[14.5px] sm:text-[15px] leading-relaxed text-muted font-normal">
                      {item.desc}
                    </p>
                  </div>

                  {/* Bottom footer subtle link hint */}
                  <div className="relative z-10 mt-6 pt-4 border-t border-[var(--color-glass-line)]/60 flex items-center justify-between text-[13px] font-medium text-muted group-hover:text-ink transition-colors">
                    <span className="flex items-center gap-1">VorldX Partner Program</span>
                  </div>
                </Card>
              </Item>
            );
          })}
        </RevealGroup>

        <div className="mt-10 flex flex-wrap items-center gap-3">
          <LinkButton to="/careers" size="sm" variant="outline" withArrow>
            Browse current openings
          </LinkButton>
          <LinkButton to="/join-us" size="sm" variant="ghost">
            Join the sales network
          </LinkButton>
        </div>
      </Container>
    </div>
  );
}

