import { ArrowRight, Check } from "lucide-react";
import { RevealGroup, Item } from "@/components/motion";
import { Breadcrumbs, Card, Container, LinkButton, SectionHeading } from "@/components/ui";
import { useSeo } from "@/lib/seo";

const PAGE = {
  title: "ABCDE Sales Infrastructure & Framework | VorldX Reach",
  description:
    "Explore VorldX Reach's 5-pillar ABCDE infrastructure—Administration, Business, Creation, Doing, and Earning—powering structured tech sales across India.",
  path: "/infrastructure",
  breadcrumbs: [{ name: "Home", url: "/" }],
};

const PILLARS = [
  {
    letter: "A",
    title: "A — Administration (Apex Governance)",
    tags: "Compliance • Policy • Legal • Standards",
    desc: "Create a stable and trusted foundation for the company by ensuring professional governance.",
    functions: [
      "Creation and enforcement of company policies, SOPs, protocols, and agreements",
      "Maintaining legal compliance, contracts, MoUs, and seller agreements",
      "Ensuring all sales members follow quality standards",
      "Managing data protection, customer privacy, and ethical guidelines",
      "Maintaining certification standards for sales partners",
    ],
    rolesLabel: "",
    roles: [],
  },
  {
    letter: "B",
    title: "B — Business (Revenue & Partnership Engine)",
    tags: "Finance • Partnerships • Strategic Growth",
    desc: "Build profitable and sustainable revenue models for the company.",
    functions: [
      "Creating commission structures and incentive plans",
      "Managing financial projections, P&L, budgeting, and company sustainability",
      "Building partnerships with tech-based companies, startups, hardware manufacturers, and software firms",
      "Negotiating deals and onboarding new tech-based products",
      "Exploring new revenue streams, franchise models, and network expansions",
    ],
    rolesLabel: "",
    roles: [],
  },
  {
    letter: "C",
    title: "C — Creation (Product, Technology & Innovation)",
    tags: "Tech-Based Products • R&D • Platform Development",
    desc: "Enhance the company’s capability by building tools, resources, and systems that empower sellers and partners.",
    functions: [
      "Developing a centralized sales platform/dashboard",
      "Creating product documentation, training material, and sales scripts",
      "Building tech tools like CRM, seller app, analytics & reporting system",
      "Innovating new revenue models, future expansion plans, and market opportunities",
      "Coordinating with tech-based product companies to understand product depth",
    ],
    rolesLabel: "",
    roles: [],
  },
  {
    letter: "D",
    title: "D — Board of Doing (Execution Network)",
    tags: "Sales Workforce • Operations • On-Ground Execution",
    desc: "Deliver results. This is the operational backbone of the VorldX Reach sales network.",
    functions: [
      "Managing the nationwide sales workforce",
      "Planning and executing sales campaigns and outreach",
      "Training sellers and new recruits",
      "Setting performance standards and monthly targets",
      "Ensuring smooth coordination between clients, customers, and sellers",
    ],
    rolesLabel: "Who belongs here:",
    roles: [
      "Sales Executives",
      "Field Agents",
      "Regional Managers",
      "Territory Leaders",
      "New Joiners & Trainees",
    ],
  },
  {
    letter: "E",
    title: "E — Board of Earning (Economic & Social Reward System)",
    tags: "Incentives • Commissions • Seller Growth Path",
    desc: "Reward contributors who create value in the ecosystem.",
    functions: [
      "Commission payouts to sales members",
      "Performance-based incentives and bonuses",
      "Recognition programs (Top Performer, Region Star, Rising Leader)",
      "Progression path for sellers to build their own teams",
      "Opportunities to become Leaders, Mentors, or Regional Heads",
      "Exclusive benefits for high-value contributors",
    ],
    rolesLabel: "Who belongs here:",
    roles: [
      "Independent Sellers",
      "Partner Sellers",
      "Team Leaders",
      "Affiliate Partners",
      "Influencers who generate leads/sales",
    ],
  },
];

const WHY_FITS = [
  "Supports a scalable, nationwide tech sales and distribution ecosystem",
  "Enables fast scaling across India",
  "Ensures discipline, transparency, and growth",
  "Empowers sellers to grow into leaders",
  "Helps maintain trust with tech-based companies and product owners",
  "Builds long-term sustainability and brand presence",
];

export default function AbcdeInfrastructure() {
  useSeo(PAGE);

  return (
    <div className="py-16 sm:py-20 lg:py-24">
      <Container>
        <Breadcrumbs items={[{ label: "Home", to: "/" }, { label: "ABCDE Infrastructure", to: "/infrastructure" }]} className="mb-4" />
        <SectionHeading
          as="h1"
          eyebrow="Framework"
          title="ABCDE Sales Infrastructure"
        />

        {/* 5 ABCDE Pillars */}
        <RevealGroup className="mt-12 space-y-6" step={0.07}>
          {PILLARS.map((pillar) => (
            <Item key={pillar.letter}>
              <Card className="p-4 sm:p-6 md:p-8">
                <div className="flex flex-wrap items-baseline justify-between gap-3">
                  <h2 className="font-display text-[20px] font-bold text-ink sm:text-[23px] min-w-0 break-words">
                    {pillar.title}
                  </h2>
                  <span className="font-mono text-[11px] font-semibold tracking-wider text-[var(--color-gold-deep)] dark:text-[var(--color-gold)] uppercase break-words">
                    {pillar.tags}
                  </span>
                </div>

                <p className="mt-4 text-[15px] font-medium leading-relaxed text-ink">
                  {pillar.desc}
                </p>

                {/* Functions */}
                <div className="mt-5 border-t border-[var(--color-glass-line)] pt-4">
                  <ul className="space-y-2.5">
                    {pillar.functions.map((fn) => (
                      <li key={fn} className="flex items-start gap-3 text-[14.5px] leading-relaxed text-muted">
                        <span className="mt-1.5 h-1.5 w-1.5 shrink-0 rounded-full bg-[var(--color-gold)]" aria-hidden />
                        <span>{fn}</span>
                      </li>
                    ))}
                  </ul>
                </div>

                {/* Who belongs here (for D and E) */}
                {pillar.rolesLabel && pillar.roles.length > 0 ? (
                  <div className="mt-6 rounded-2xl bg-[color-mix(in_oklab,var(--color-surface)_70%,transparent)] p-5">
                    <p className="font-display text-[14.5px] font-bold text-ink">
                      {pillar.rolesLabel}
                    </p>
                    <ul className="mt-3 grid gap-2 sm:grid-cols-2">
                      {pillar.roles.map((role) => (
                        <li key={role} className="flex items-center gap-2.5 text-[14px] font-medium text-ink">
                          <Check className="h-4 w-4 text-[var(--color-gold-deep)] dark:text-[var(--color-gold)]" aria-hidden />
                          <span>{role}</span>
                        </li>
                      ))}
                    </ul>
                  </div>
                ) : null}
              </Card>
            </Item>
          ))}
        </RevealGroup>

        {/* Why ABCDE Infrastructure Fits */}
        <div className="mt-16">
          <SectionHeading
            eyebrow="Fit & Alignment"
            title="How Our ABCDE Infrastructure Powers Tech Distribution"
          />
          <div className="mt-8 grid gap-3.5 sm:grid-cols-2 lg:grid-cols-3">
            {WHY_FITS.map((fit) => (
              <Card key={fit} className="flex items-start gap-3 p-4 sm:p-5 min-w-0">
                <span className="mt-0.5 grid h-5 w-5 shrink-0 place-items-center rounded-full bg-[color-mix(in_oklab,var(--color-gold)_20%,transparent)] text-[var(--color-gold-deep)] dark:text-[var(--color-gold)]">
                  <Check className="h-3 w-3" aria-hidden />
                </span>
                <span className="font-display text-[15px] font-medium text-ink">{fit}</span>
              </Card>
            ))}
          </div>
          <div className="mt-10 flex flex-wrap items-center gap-3">
            <LinkButton to="/how-we-work" size="sm" variant="outline">
              See our 5-step execution process
              <ArrowRight className="h-3.5 w-3.5" aria-hidden />
            </LinkButton>
            <LinkButton to="/join-us" size="sm" variant="ghost">
              Join or partner with our network
            </LinkButton>
          </div>
        </div>
      </Container>
    </div>
  );
}
