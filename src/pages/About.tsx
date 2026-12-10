import { CheckCircle2, Shield, TrendingUp, Users, Zap, Award, Sparkles, Target, Compass } from "lucide-react";
import { RevealGroup, Item } from "@/components/motion";
import { Badge, Breadcrumbs, Card, Container, LinkButton, SectionHeading } from "@/components/ui";
import { useSeo } from "@/lib/seo";

const PRODUCT_ACCESS_POINTS = [
  "Local, regional, and national sales presence",
  "On-ground and digital outreach",
  "A performance-based commission model",
  "Zero fixed hiring cost",
  "Real-time execution and accountability",
  "Professional product representation",
];

const SELLER_EMPOWERMENT_POINTS = [
  "A professional environment",
  "Learning and earning opportunities",
  "Career expansion through team-building",
  "A transparent growth path",
  "Long-term association possibilities",
];

const CORE_VALUES = [
  {
    num: "01",
    tag: "ETHICS",
    title: "Integrity & Transparency",
    desc: "Honest and clear dealings with clients and the sales network.",
    icon: Shield,
    gradient: "from-amber-500/20 via-yellow-500/10 to-transparent",
    accent: "text-amber-400 border-amber-500/30 bg-amber-500/10",
  },
  {
    num: "02",
    tag: "OUTCOMES",
    title: "Performance-Oriented",
    desc: "Results-driven approach; measurable outcomes matter most.",
    icon: TrendingUp,
    gradient: "from-blue-500/20 via-cyan-500/10 to-transparent",
    accent: "text-blue-400 border-blue-500/30 bg-blue-500/10",
  },
  {
    num: "03",
    tag: "CLIENT FIRST",
    title: "Client Success First",
    desc: "Helping clients bring their technology to users efficiently.",
    icon: Users,
    gradient: "from-emerald-500/20 via-teal-500/10 to-transparent",
    accent: "text-emerald-400 border-emerald-500/30 bg-emerald-500/10",
  },
  {
    num: "04",
    tag: "ADAPTATION",
    title: "Innovation & Agility",
    desc: "Adaptable strategies for fast-changing technology markets.",
    icon: Zap,
    gradient: "from-purple-500/20 via-pink-500/10 to-transparent",
    accent: "text-purple-400 border-purple-500/30 bg-purple-500/10",
  },
  {
    num: "05",
    tag: "GROWTH",
    title: "Empowerment",
    desc: "Supporting sales professionals in skill growth and career development.",
    icon: Award,
    gradient: "from-rose-500/20 via-red-500/10 to-transparent",
    accent: "text-rose-400 border-rose-500/30 bg-rose-500/10",
  },
];

const SHORT_TERM_GOALS = [
  "Build a strong, nationwide sales network across major Indian regions.",
  "Acquire 5–10 initial tech-based clients and deliver measurable results.",
  "Establish brand presence online (website, LinkedIn) and offline (startup events).",
  "Create initial case studies highlighting fast market reach and product adoption.",
];

const LONG_TERM_GOALS = [
  "Become the preferred nationwide partner for tech-based companies and startups seeking fast market connectivity.",
  "Expand into Tier 2 & Tier 3 cities for comprehensive coverage.",
  "Offer additional services: product launch support, marketing campaigns, and market research.",
  "Achieve a sustainable, scalable revenue model with recurring clients and strong retention.",
];

export default function About() {
  useSeo({
    title: "About VorldX Reach | Tech Sales Network in India",
    description:
      "Learn about VorldX Reach, a division of VorldX Industries Pvt. Ltd. in Lucknow powering India's tech sales network for software and hardware brands.",
    path: "/about",
    breadcrumbs: [{ name: "Home", url: "/" }],
  });

  return (
    <div className="relative overflow-hidden pt-0 pb-8 sm:pb-10 lg:pb-16">
      {/* Decorative ambient auras */}
      <div
        aria-hidden="true"
        className="pointer-events-none absolute -top-40 left-1/4 h-[550px] w-[850px] rounded-full bg-[radial-gradient(ellipse_at_center,rgba(245,158,11,0.12),transparent_70%)] blur-3xl -z-10"
      />
      <div
        aria-hidden="true"
        className="pointer-events-none absolute top-1/3 -right-40 h-[500px] w-[600px] rounded-full bg-[radial-gradient(ellipse_at_center,rgba(59,130,246,0.1),transparent_70%)] blur-3xl -z-10"
      />
      <div
        aria-hidden="true"
        className="pointer-events-none absolute bottom-10 left-1/3 h-[500px] w-[700px] rounded-full bg-[radial-gradient(ellipse_at_center,rgba(16,185,129,0.08),transparent_70%)] blur-3xl -z-10"
      />

      <Container>
        <Breadcrumbs items={[{ label: "Home", to: "/" }, { label: "About Us", to: "/about" }]} className="mb-1" />
        
        {/* Header Hero Section */}
        <div className="mt-0 flex min-w-0 flex-col gap-5 border-b border-[var(--color-glass-line)] pb-5 sm:gap-6 sm:pb-6 md:flex-row md:items-end md:justify-between">
          <div>
            <h1 className="font-display text-[clamp(2rem,4.5vw,3.4rem)] leading-[1.06] font-bold tracking-tight text-ink">About VorldX Reach — India&apos;s Tech Sales &amp; Distribution Network</h1>
            <p className="mt-3 max-w-2xl text-[15px] leading-relaxed text-muted sm:text-[16px]">
              Pioneering India&apos;s first structured, multi-tier sales network for tech creators and high-velocity technology startups.
            </p>
          </div>

          <div className="flex items-center gap-2.5 shrink-0 rounded-2xl border border-[var(--color-glass-line)] bg-[var(--color-glass-panel)] px-4 py-2.5 backdrop-blur-md shadow-sm">
            <Sparkles className="h-4 w-4 text-[var(--color-gold)]" />
            <span className="text-[13px] font-semibold text-ink">Turnkey Reach</span>
          </div>
        </div>

        {/* Vision Quote & Core Mission Cards */}
        <div className="mt-6 grid gap-4 sm:mt-8 sm:gap-6 lg:mt-10 lg:grid-cols-12">
          <div className="lg:col-span-8">
            <Card
              interactive
              className="group relative h-full flex flex-col justify-between p-4 sm:p-6 lg:p-8 rounded-2xl border border-[var(--color-glass-line)] bg-gradient-to-b from-[var(--color-surface)]/90 to-[var(--color-surface)] transition-all duration-300 hover:-translate-y-1 hover:border-[var(--color-gold)]/40 hover:shadow-[0_12px_36px_-10px_rgba(245,158,11,0.18)] overflow-hidden"
            >
              <div
                aria-hidden="true"
                className="pointer-events-none absolute inset-x-0 top-0 h-36 bg-gradient-to-b from-amber-500/20 via-yellow-500/10 to-transparent opacity-60 group-hover:opacity-100 transition-opacity duration-500"
              />

              <div className="relative z-10 flex items-center justify-between gap-4">
                <div className="flex items-center gap-2.5">
                  <span className="inline-flex items-center justify-center h-8 px-2.5 rounded-lg border border-[var(--color-glass-line)] bg-[var(--color-glass-panel)] font-mono text-[12px] font-bold text-[var(--color-gold-deep)] dark:text-[var(--color-gold)] shadow-inner">
                    VISION
                  </span>
                  <span className="text-[11px] font-semibold tracking-wider uppercase px-2.5 py-1 rounded-md border text-amber-400 border-amber-500/30 bg-amber-500/10">
                    OUR PURPOSE
                  </span>
                </div>
                <div className="grid h-10 w-10 place-items-center rounded-xl border border-[var(--color-glass-line)] bg-[var(--color-glass-panel)] text-[var(--color-gold)] group-hover:scale-110 transition-transform">
                  <Compass className="h-5 w-5" />
                </div>
              </div>

              <div className="relative z-10 mt-6">
                <p className="font-display text-[19px] sm:text-[23px] font-medium leading-relaxed text-ink italic">
                  &ldquo;To empower tech-based companies to connect with users seamlessly, accelerating the adoption of innovative technology and creating a smarter, more connected future.&rdquo;
                </p>
              </div>

              <div className="relative z-10 mt-6 flex flex-wrap items-start gap-3 border-t border-[var(--color-glass-line)]/60 pt-4">
                <Badge tone="gold">Division</Badge>
                <p className="text-[13.5px] font-medium text-muted">
                  VorldX Reach brand division of VorldX Industries Pvt. Ltd
                </p>
              </div>
            </Card>
          </div>

          <div className="lg:col-span-4">
            <Card
              interactive
              className="group relative h-full flex flex-col justify-between p-4 sm:p-6 lg:p-8 rounded-2xl border border-[var(--color-glass-line)] bg-gradient-to-b from-[var(--color-surface)]/90 to-[var(--color-surface)] transition-all duration-300 hover:-translate-y-1 hover:border-[var(--color-gold)]/40 hover:shadow-[0_12px_36px_-10px_rgba(59,130,246,0.18)] overflow-hidden"
            >
              <div
                aria-hidden="true"
                className="pointer-events-none absolute inset-x-0 top-0 h-36 bg-gradient-to-b from-blue-500/20 via-cyan-500/10 to-transparent opacity-60 group-hover:opacity-100 transition-opacity duration-500"
              />

              <div className="relative z-10 flex items-center justify-between gap-4">
                <div className="flex items-center gap-2">
                  <span className="inline-flex items-center justify-center h-8 px-2.5 rounded-lg border border-[var(--color-glass-line)] bg-[var(--color-glass-panel)] font-mono text-[12px] font-bold text-blue-400 shadow-inner">
                    CORE
                  </span>
                  <span className="text-[11px] font-semibold tracking-wider uppercase px-2.5 py-1 rounded-md border text-blue-400 border-blue-500/30 bg-blue-500/10">
                    MISSION
                  </span>
                </div>
                <div className="grid h-10 w-10 place-items-center rounded-xl border border-[var(--color-glass-line)] bg-[var(--color-glass-panel)] text-blue-400 group-hover:scale-110 transition-transform">
                  <Target className="h-5 w-5" />
                </div>
              </div>

              <div className="relative z-10 mt-6">
                <p className="text-[14px] leading-relaxed text-muted">
                  We are a tech-based market enablement company built to solve one core problem in the industry:
                </p>
                <p className="mt-3 font-display text-[17px] font-semibold leading-snug text-ink group-hover:text-[var(--color-gold)] transition-colors">
                  Great tech-based products often fail because they lack the right sales reach.
                </p>
                <p className="mt-3 text-[14px] font-semibold text-[var(--color-gold-deep)] dark:text-[var(--color-gold)]">
                  Our company exists to change that.
                </p>
              </div>

              <div className="relative z-10 mt-6 pt-4 border-t border-[var(--color-glass-line)]/60 flex items-center justify-between text-xs font-mono text-muted">
                <span>Nationwide Scope</span>
              </div>
            </Card>
          </div>
        </div>

        {/* Model & Value Proposition */}
        <div className="mt-10 sm:mt-14 lg:mt-20">
          <div className="max-w-3xl">
            <SectionHeading
              eyebrow="Market Enablement"
              title="India's First Structured, Multi-Tier Sales Network"
              lead="We are creating India's first structured, multi-tier sales network dedicated purely to helping tech-based product creators—software companies, tech innovators, hardware manufacturers, SaaS startups—reach the market faster, wider, and without the cost of building their own sales teams."
            />
          </div>

          <div className="mt-5 relative overflow-hidden sm:mt-8 rounded-2xl border border-[var(--color-glass-line)] bg-gradient-to-b from-[var(--color-surface)]/95 to-[var(--color-surface)] p-4 sm:p-6 lg:p-8 backdrop-blur-md shadow-lg">
            <div
              aria-hidden="true"
              className="pointer-events-none absolute inset-x-0 top-0 h-32 bg-gradient-to-b from-amber-500/15 via-yellow-500/5 to-transparent opacity-70"
            />
            <div className="relative z-10">
              <h3 className="font-display text-[19px] sm:text-[20px] font-bold text-ink">
                How Our Sales Model Works
              </h3>
              <div className="mt-5 grid gap-4 sm:grid-cols-2">
                <div className="group relative rounded-xl border border-[var(--color-glass-line)] bg-[var(--color-glass-panel)] p-5 hover:border-blue-500/30 transition-colors">
                  <span className="text-[11px] font-semibold font-mono uppercase tracking-wider text-blue-400">
                    Creators
                  </span>
                  <p className="mt-2 text-[15px] font-semibold text-ink">
                    Tech-based companies focus on building great products.
                  </p>
                </div>

                <div className="group relative rounded-xl border border-[var(--color-glass-line)] bg-[var(--color-glass-panel)] p-5 hover:border-[var(--color-gold)]/40 transition-colors">
                  <span className="text-[11px] font-semibold font-mono uppercase tracking-wider text-[var(--color-gold-deep)] dark:text-[var(--color-gold)]">
                    VorldX Reach
                  </span>
                  <p className="mt-2 text-[15px] font-semibold text-ink">
                    We take full responsibility for taking those products to the market.
                  </p>
                </div>
              </div>
            </div>
          </div>

          {/* Access & Empowerment Grid */}
          <div className="mt-5 grid gap-4 sm:mt-8 sm:gap-6 lg:grid-cols-2">
            <Card
              interactive
              className="group relative h-full flex flex-col justify-between p-4 sm:p-6 lg:p-8 rounded-2xl border border-[var(--color-glass-line)] bg-gradient-to-b from-[var(--color-surface)]/90 to-[var(--color-surface)] transition-all duration-300 hover:-translate-y-1 hover:border-[var(--color-gold)]/40 hover:shadow-[0_12px_36px_-10px_rgba(245,158,11,0.18)] overflow-hidden"
            >
              <div
                aria-hidden="true"
                className="pointer-events-none absolute inset-x-0 top-0 h-32 bg-gradient-to-b from-amber-500/20 via-yellow-500/10 to-transparent opacity-50 group-hover:opacity-100 transition-opacity duration-500"
              />

              <div className="relative z-10">
                <div className="flex items-center justify-between gap-4 border-b border-[var(--color-glass-line)]/60 pb-4">
                  <div className="flex items-center gap-2">
                    <span className="inline-flex items-center justify-center h-8 px-2.5 rounded-lg border border-[var(--color-glass-line)] bg-[var(--color-glass-panel)] font-mono text-[12px] font-bold text-[var(--color-gold-deep)] dark:text-[var(--color-gold)] shadow-inner">
                      01
                    </span>
                    <span className="text-[11px] font-semibold tracking-wider uppercase px-2.5 py-1 rounded-md border text-amber-400 border-amber-500/30 bg-amber-500/10">
                      Product Access
                    </span>
                  </div>
                  <Users className="h-5 w-5 text-muted group-hover:text-[var(--color-gold)] transition-colors" />
                </div>

                <h3 className="mt-5 font-display text-[18px] sm:text-[19px] font-bold text-ink leading-snug">
                  Value for Tech Product Creators
                </h3>
                <ul className="mt-6 space-y-3">
                  {PRODUCT_ACCESS_POINTS.map((pt) => (
                    <li key={pt} className="flex items-start gap-3 text-[14px] leading-relaxed text-muted">
                      <span className="mt-1 grid h-5 w-5 shrink-0 place-items-center rounded-full bg-[color-mix(in_oklab,var(--color-gold)_18%,transparent)] text-[var(--color-gold-deep)] dark:text-[var(--color-gold)]">
                        <CheckCircle2 className="h-3.5 w-3.5" aria-hidden />
                      </span>
                      <span>{pt}</span>
                    </li>
                  ))}
                </ul>
              </div>

              <div className="relative z-10 mt-6 pt-4 border-t border-[var(--color-glass-line)]/60 flex items-center justify-between text-xs font-mono text-muted">
                <span className="text-[var(--color-gold-deep)] dark:text-[var(--color-gold)]">Full Accountability</span>
              </div>
            </Card>

            <Card
              interactive
              className="group relative h-full flex flex-col justify-between p-4 sm:p-6 lg:p-8 rounded-2xl border border-[var(--color-glass-line)] bg-gradient-to-b from-[var(--color-surface)]/90 to-[var(--color-surface)] transition-all duration-300 hover:-translate-y-1 hover:border-emerald-500/40 hover:shadow-[0_12px_36px_-10px_rgba(16,185,129,0.18)] overflow-hidden"
            >
              <div
                aria-hidden="true"
                className="pointer-events-none absolute inset-x-0 top-0 h-32 bg-gradient-to-b from-emerald-500/20 via-teal-500/10 to-transparent opacity-50 group-hover:opacity-100 transition-opacity duration-500"
              />

              <div className="relative z-10">
                <div className="flex items-center justify-between gap-4 border-b border-[var(--color-glass-line)]/60 pb-4">
                  <div className="flex items-center gap-2">
                    <span className="inline-flex items-center justify-center h-8 px-2.5 rounded-lg border border-[var(--color-glass-line)] bg-[var(--color-glass-panel)] font-mono text-[12px] font-bold text-emerald-400 shadow-inner">
                      02
                    </span>
                    <span className="text-[11px] font-semibold tracking-wider uppercase px-2.5 py-1 rounded-md border text-emerald-400 border-emerald-500/30 bg-emerald-500/10">
                      Seller Community
                    </span>
                  </div>
                  <Award className="h-5 w-5 text-muted group-hover:text-emerald-400 transition-colors" />
                </div>

                <h3 className="mt-5 font-display text-[18px] sm:text-[19px] font-bold text-ink leading-snug">
                  Opportunities for Sales Professionals
                </h3>
                <ul className="mt-6 space-y-3">
                  {SELLER_EMPOWERMENT_POINTS.map((pt) => (
                    <li key={pt} className="flex items-start gap-3 text-[14px] leading-relaxed text-muted">
                      <span className="mt-1 grid h-5 w-5 shrink-0 place-items-center rounded-full bg-emerald-500/15 text-emerald-400">
                        <CheckCircle2 className="h-3.5 w-3.5" aria-hidden />
                      </span>
                      <span>{pt}</span>
                    </li>
                  ))}
                </ul>
              </div>

              <div className="relative z-10 mt-6 pt-4 border-t border-[var(--color-glass-line)]/60 flex items-center justify-between text-xs font-mono text-muted">
                <span className="text-emerald-400">Growth Path</span>
              </div>
            </Card>
          </div>
        </div>

        {/* ABCDE Infrastructure & Bridge */}
        <div className="mt-10 sm:mt-14 lg:mt-20">
          <div className="grid gap-6 lg:grid-cols-2">
            <Card
              interactive
              className="group relative h-full flex flex-col justify-between p-4 sm:p-6 lg:p-8 rounded-2xl border border-[var(--color-glass-line)] bg-gradient-to-b from-[var(--color-surface)]/90 to-[var(--color-surface)] transition-all duration-300 hover:-translate-y-1 hover:border-cyan-500/40 hover:shadow-[0_12px_36px_-10px_rgba(6,182,212,0.18)] overflow-hidden"
            >
              <div
                aria-hidden="true"
                className="pointer-events-none absolute inset-x-0 top-0 h-32 bg-gradient-to-b from-cyan-500/20 via-blue-500/10 to-transparent opacity-50 group-hover:opacity-100 transition-opacity duration-500"
              />

              <div className="relative z-10">
                <div className="flex items-center gap-2">
                  <span className="inline-flex items-center justify-center h-8 px-2.5 rounded-lg border border-[var(--color-glass-line)] bg-[var(--color-glass-panel)] font-mono text-[12px] font-bold text-cyan-400 shadow-inner">
                    FRAMEWORK
                  </span>
                  <span className="text-[11px] font-semibold tracking-wider uppercase px-2.5 py-1 rounded-md border text-cyan-400 border-cyan-500/30 bg-cyan-500/10">
                    5 PILLARS
                  </span>
                </div>

                <h3 className="mt-5 font-display text-[21px] font-bold text-ink">
                  ABCDE Infrastructure
                </h3>
                <p className="mt-4 text-[14.5px] leading-relaxed text-muted font-normal">
                  To maintain discipline and scalability, our entire operation is built on our ABCDE Infrastructure—a system that defines Administration, Business growth, Creation and innovation, Doing (execution), and Earning (rewards). This ensures that our company runs with clarity, structure, fairness, and speed.
                </p>
              </div>

              <div className="relative z-10 mt-6 pt-4 border-t border-[var(--color-glass-line)]/60 flex items-center justify-between text-xs font-mono text-muted">
                <span className="min-w-0 whitespace-normal break-words text-cyan-400">Administration • Business • Creation • Doing • Earning</span>
              </div>
            </Card>

            <Card
              interactive
              className="group relative h-full flex flex-col justify-between p-4 sm:p-6 lg:p-8 rounded-2xl border border-[var(--color-glass-line)] bg-gradient-to-b from-[var(--color-surface)]/90 to-[var(--color-surface)] transition-all duration-300 hover:-translate-y-1 hover:border-purple-500/40 hover:shadow-[0_12px_36px_-10px_rgba(168,85,247,0.18)] overflow-hidden"
            >
              <div
                aria-hidden="true"
                className="pointer-events-none absolute inset-x-0 top-0 h-32 bg-gradient-to-b from-purple-500/20 via-pink-500/10 to-transparent opacity-50 group-hover:opacity-100 transition-opacity duration-500"
              />

              <div className="relative z-10">
                <div className="flex items-center gap-2">
                  <span className="inline-flex items-center justify-center h-8 px-2.5 rounded-lg border border-[var(--color-glass-line)] bg-[var(--color-glass-panel)] font-mono text-[12px] font-bold text-purple-400 shadow-inner">
                    ECOSYSTEM
                  </span>
                  <span className="text-[11px] font-semibold tracking-wider uppercase px-2.5 py-1 rounded-md border text-purple-400 border-purple-500/30 bg-purple-500/10">
                    OUR PURPOSE
                  </span>
                </div>

                <h3 className="mt-5 font-display text-[21px] font-bold text-ink">
                  A Bridge for the Tech Ecosystem
                </h3>
                <p className="mt-4 text-[14.5px] leading-relaxed text-muted">
                  But at our heart, we are more than an organization:
                </p>
                <ul className="mt-4 space-y-2.5 border-l-2 border-purple-400/80 pl-4">
                  <li className="text-[14.5px] font-semibold text-ink">we are a bridge between innovation and adoption,</li>
                  <li className="text-[14.5px] font-semibold text-ink">between creators and users,</li>
                  <li className="text-[14.5px] font-semibold text-ink">between opportunity and growth.</li>
                </ul>
              </div>

              <div className="relative z-10 mt-6 pt-4 border-t border-[var(--color-glass-line)]/60 flex items-center justify-between text-xs font-mono text-muted">
                <span className="text-purple-400">Tech Market Bridge</span>
              </div>
            </Card>
          </div>

          {/* Ultimate Vision Callout */}
          <div className="mt-5 relative overflow-hidden sm:mt-8 rounded-2xl border border-[var(--color-glass-line)] bg-gradient-to-b from-[var(--color-surface)]/95 to-[var(--color-surface)] p-4 sm:p-6 lg:p-8 backdrop-blur-md shadow-lg">
            <div
              aria-hidden="true"
              className="pointer-events-none absolute inset-x-0 top-0 h-32 bg-gradient-to-b from-amber-500/15 via-yellow-500/5 to-transparent opacity-70"
            />
            <div className="relative z-10">
              <p className="text-[15px] sm:text-[15.5px] leading-relaxed text-muted">
                Our goal is to become India&apos;s most trusted network for future tech-based connectivity, where any company can approach us with a new product, and we provide the power, people, and processes needed to take that product to the market successfully.
              </p>
              <p className="mt-4 text-[15px] sm:text-[15.5px] leading-relaxed text-muted">
                We are building a future where launching a tech-based product is no longer difficult — because the market and the manpower will already be waiting.
              </p>
              <div className="mt-6 border-t border-[var(--color-glass-line)] pt-4 flex flex-col sm:flex-row sm:items-center sm:justify-between gap-2">
                <p className="font-display text-[16px] font-semibold text-ink">
                  This is not just a company.
                </p>
                <p className="font-display text-[16px] font-bold text-[var(--color-gold-deep)] dark:text-[var(--color-gold)]">
                  This is the infrastructure for the future of tech-based distribution.
                </p>
              </div>
            </div>
          </div>
        </div>

        {/* Core Values Section with Glow Cards */}
        <div className="mt-10 sm:mt-14 lg:mt-24">
          <div className="flex flex-col md:flex-row md:items-end md:justify-between gap-6 pb-6 border-b border-[var(--color-glass-line)]">
            <div>
              <SectionHeading
                eyebrow="Guiding Principles"
                title="Core Values"
              />
              <p className="mt-3 text-[15px] sm:text-[16px] text-muted max-w-2xl leading-relaxed">
                The foundational standards and ethics that govern every partnership, seller interaction, and client deal.
              </p>
            </div>

            <div className="flex items-center gap-2.5 shrink-0 rounded-2xl border border-[var(--color-glass-line)] bg-[var(--color-glass-panel)] px-4 py-2.5 backdrop-blur-md shadow-sm">
              <Sparkles className="h-4 w-4 text-[var(--color-gold)]" />
              <span className="text-[13px] font-semibold text-ink">5 Pillars of Culture</span>
            </div>
          </div>

          <RevealGroup className="mt-6 grid gap-4 sm:mt-10 sm:gap-6 sm:grid-cols-2 lg:grid-cols-3" step={0.08}>
            {CORE_VALUES.map((cv) => (
              <Item key={cv.num}>
                <Card
                  interactive
                  className="group relative h-full flex flex-col justify-between p-4 sm:p-6 lg:p-8 rounded-2xl border border-[var(--color-glass-line)] bg-gradient-to-b from-[var(--color-surface)]/90 to-[var(--color-surface)] transition-all duration-300 hover:-translate-y-1 hover:border-[var(--color-gold)]/40 hover:shadow-[0_12px_36px_-10px_rgba(245,158,11,0.18)] overflow-hidden"
                >
                  <div
                    aria-hidden="true"
                    className={`pointer-events-none absolute inset-x-0 top-0 h-32 bg-gradient-to-b ${cv.gradient} opacity-50 group-hover:opacity-100 transition-opacity duration-500`}
                  />

                  {/* Header Row */}
                  <div className="relative z-10 flex items-center justify-between gap-4">
                    <div className="flex items-center gap-2.5">
                      <span className="inline-flex items-center justify-center h-8 px-2.5 rounded-lg border border-[var(--color-glass-line)] bg-[var(--color-glass-panel)] font-mono text-[13px] font-bold text-[var(--color-gold-deep)] dark:text-[var(--color-gold)] shadow-inner">
                        {cv.num}
                      </span>
                      <span className={`text-[11px] font-semibold tracking-wider uppercase px-2.5 py-1 rounded-md border ${cv.accent}`}>
                        {cv.tag}
                      </span>
                    </div>

                    <div className="grid h-11 w-11 place-items-center rounded-xl border border-[var(--color-glass-line)] bg-[var(--color-glass-panel)] text-ink group-hover:text-[var(--color-gold)] group-hover:border-[var(--color-gold)]/30 group-hover:scale-110 transition-all duration-300 shadow-sm">
                      <cv.icon className="h-5 w-5" />
                    </div>
                  </div>

                  {/* Title & Desc */}
                  <div className="relative z-10 mt-6">
                    <h3 className="font-display text-[19px] sm:text-[20px] font-bold text-ink tracking-tight group-hover:text-[var(--color-gold)] transition-colors duration-200">
                      {cv.title}
                    </h3>
                    <p className="mt-3 text-[14px] sm:text-[14.5px] leading-relaxed text-muted font-normal">
                      {cv.desc}
                    </p>
                  </div>

                  {/* Footer hint */}
                  <div className="relative z-10 mt-6 pt-4 border-t border-[var(--color-glass-line)]/60 flex items-center justify-between text-[13px] font-medium text-muted">
                    <span className="text-[var(--color-gold-deep)] dark:text-[var(--color-gold)] font-mono text-xs">
                      Value {cv.num} of 05
                    </span>
                  </div>
                </Card>
              </Item>
            ))}
          </RevealGroup>
        </div>

        {/* Goals / Objectives Section */}
        <div className="mt-10 sm:mt-14 lg:mt-24 pb-6">
          <div className="flex flex-col md:flex-row md:items-end md:justify-between gap-6 pb-6 border-b border-[var(--color-glass-line)]">
            <div>
              <SectionHeading
                eyebrow="Vision & Milestones"
                title="Goals / Objectives"
              />
              <p className="mt-3 text-[15px] sm:text-[16px] text-muted max-w-2xl leading-relaxed">
                Strategic roadmap defining our near-term targets and long-range expansion across India.
              </p>
            </div>

            <div className="flex items-center gap-2.5 shrink-0 rounded-2xl border border-[var(--color-glass-line)] bg-[var(--color-glass-panel)] px-4 py-2.5 backdrop-blur-md shadow-sm">
              <Sparkles className="h-4 w-4 text-[var(--color-gold)]" />
              <span className="text-[13px] font-semibold text-ink">National Scale</span>
            </div>
          </div>

          <div className="mt-6 grid gap-4 sm:mt-10 sm:gap-6 lg:grid-cols-2">
            {/* Short Term Goals */}
            <Card
              interactive
              className="group relative h-full flex flex-col justify-between p-4 sm:p-6 lg:p-8 rounded-2xl border border-[var(--color-glass-line)] bg-gradient-to-b from-[var(--color-surface)]/90 to-[var(--color-surface)] transition-all duration-300 hover:-translate-y-1 hover:border-[var(--color-gold)]/40 hover:shadow-[0_12px_36px_-10px_rgba(245,158,11,0.18)] overflow-hidden"
            >
              <div
                aria-hidden="true"
                className="pointer-events-none absolute inset-x-0 top-0 h-32 bg-gradient-to-b from-amber-500/20 via-yellow-500/10 to-transparent opacity-50 group-hover:opacity-100 transition-opacity duration-500"
              />

              <div className="relative z-10">
                <div className="flex items-center justify-between gap-4 border-b border-[var(--color-glass-line)]/60 pb-4">
                  <div className="flex items-center gap-2.5">
                    <span className="inline-flex items-center justify-center h-8 px-2.5 rounded-lg border border-[var(--color-glass-line)] bg-[var(--color-glass-panel)] font-mono text-[12px] font-bold text-[var(--color-gold-deep)] dark:text-[var(--color-gold)] shadow-inner">
                      PHASE 1
                    </span>
                    <span className="text-[11px] font-semibold tracking-wider uppercase px-2.5 py-1 rounded-md border text-amber-400 border-amber-500/30 bg-amber-500/10">
                      Short-term Focus
                    </span>
                  </div>
                  <Target className="h-5 w-5 text-muted group-hover:text-[var(--color-gold)] transition-colors" />
                </div>

                <h3 className="mt-5 font-display text-[20px] font-bold text-ink">
                  Short-term Goals
                </h3>
                <ul className="mt-6 space-y-3.5">
                  {SHORT_TERM_GOALS.map((g) => (
                    <li key={g} className="flex items-start gap-3 text-[14px] leading-relaxed text-muted">
                      <span className="mt-1 grid h-5 w-5 shrink-0 place-items-center rounded-full bg-[color-mix(in_oklab,var(--color-gold)_18%,transparent)] text-[var(--color-gold-deep)] dark:text-[var(--color-gold)]">
                        <CheckCircle2 className="h-3.5 w-3.5" aria-hidden />
                      </span>
                      <span>{g}</span>
                    </li>
                  ))}
                </ul>
              </div>

              <div className="relative z-10 mt-6 pt-4 border-t border-[var(--color-glass-line)]/60 flex items-center justify-between text-xs font-mono text-muted">
                <span className="text-[var(--color-gold-deep)] dark:text-[var(--color-gold)]">Market Entry & Client Proof</span>
              </div>
            </Card>

            {/* Long Term Goals */}
            <Card
              interactive
              className="group relative h-full flex flex-col justify-between p-4 sm:p-6 lg:p-8 rounded-2xl border border-[var(--color-glass-line)] bg-gradient-to-b from-[var(--color-surface)]/90 to-[var(--color-surface)] transition-all duration-300 hover:-translate-y-1 hover:border-emerald-500/40 hover:shadow-[0_12px_36px_-10px_rgba(16,185,129,0.18)] overflow-hidden"
            >
              <div
                aria-hidden="true"
                className="pointer-events-none absolute inset-x-0 top-0 h-32 bg-gradient-to-b from-emerald-500/20 via-teal-500/10 to-transparent opacity-50 group-hover:opacity-100 transition-opacity duration-500"
              />

              <div className="relative z-10">
                <div className="flex items-center justify-between gap-4 border-b border-[var(--color-glass-line)]/60 pb-4">
                  <div className="flex items-center gap-2.5">
                    <span className="inline-flex items-center justify-center h-8 px-2.5 rounded-lg border border-[var(--color-glass-line)] bg-[var(--color-glass-panel)] font-mono text-[12px] font-bold text-emerald-400 shadow-inner">
                      PHASE 2
                    </span>
                    <span className="text-[11px] font-semibold tracking-wider uppercase px-2.5 py-1 rounded-md border text-emerald-400 border-emerald-500/30 bg-emerald-500/10">
                      Long-term Vision
                    </span>
                  </div>
                  <Award className="h-5 w-5 text-muted group-hover:text-emerald-400 transition-colors" />
                </div>

                <h3 className="mt-5 font-display text-[20px] font-bold text-ink">
                  Long-term Goals
                </h3>
                <ul className="mt-6 space-y-3.5">
                  {LONG_TERM_GOALS.map((g) => (
                    <li key={g} className="flex items-start gap-3 text-[14px] leading-relaxed text-muted">
                      <span className="mt-1 grid h-5 w-5 shrink-0 place-items-center rounded-full bg-emerald-500/15 text-emerald-400">
                        <CheckCircle2 className="h-3.5 w-3.5" aria-hidden />
                      </span>
                      <span>{g}</span>
                    </li>
                  ))}
                </ul>
              </div>

              <div className="relative z-10 mt-6 pt-4 border-t border-[var(--color-glass-line)]/60 flex items-center justify-between text-xs font-mono text-muted">
                <span className="text-emerald-400">Pan-India Tier 2/3 Scaling</span>
              </div>
            </Card>
          </div>

          <div className="mt-10 flex flex-wrap items-center gap-3">
            <LinkButton to="/infrastructure" size="sm" variant="outline" withArrow>
              Explore our ABCDE infrastructure
            </LinkButton>
            <LinkButton to="/support-organizations" size="sm" variant="outline">
              How we support organizations
            </LinkButton>
            <LinkButton to="/careers" size="sm" variant="ghost">
              View current openings
            </LinkButton>
          </div>
        </div>
      </Container>
    </div>
  );
}
