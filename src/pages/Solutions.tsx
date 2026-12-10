import { useState } from "react";
import { ArrowRight, Layers, ListChecks, TriangleAlert } from "lucide-react";
import { CtaBand, Faq } from "@/components/Faq";
import { Reveal, RevealGroup, Item } from "@/components/motion";
import { Badge, Breadcrumbs, Card, Container, Eyebrow, IconBadge, LinkButton, SectionHeading } from "@/components/ui";
import { NOT_FIT, SOLUTIONS } from "@/data/content";
import { useSeo } from "@/lib/seo";

const PHASES = [
  {
    n: "Phase 1",
    title: "One queue, one owner each",
    days: "Week 1–2",
    body: "Bring the channels that actually produce enquiries into capture, define what “qualified” means for your team, and put a named owner plus a next dated action on every open record.",
    outcome: "Nothing sits unassigned and nothing is worked from memory.",
  },
  {
    n: "Phase 2",
    title: "Pipeline truth",
    days: "Week 3–5",
    body: "Model the stages you already go through, attach entry and exit criteria and expected durations, then run the weekly review from the board instead of from status messages in a group chat.",
    outcome: "Forecast conversation moves from “how do you feel” to “what is the next step”.",
  },
  {
    n: "Phase 3",
    title: "Campaign + analytics loop",
    days: "Week 6 onward",
    body: "Add campaign records with budget and flight dates, then let the analytics read lead quality per channel. Review cost per qualified lead alongside stage conversion and loss reasons.",
    outcome: "Budget decisions get evidence from the same dataset sales already maintains.",
  },
];

const SOLUTION_FAQS = [
  { q: "Is VorldX Reach for small teams or large sales organisations?", a: "It is designed to be useful to a team of one selling directly, and to stay useful as pods of SDRs and AEs appear. What it does not claim today is enterprise-grade territory modelling, partner hierarchies or multi-currency roll-ups." },
  { q: "We already use a CRM. Why would we look at this?", a: "You probably would not replace it. The realistic fit is teams whose CRM is either absent or so heavy that follow-up and campaign quality live outside it in sheets and chats." },
  { q: "Can we start with only follow-up management?", a: "Yes. A dated action queue over your existing lead list is the smallest useful slice, and the first place most teams notice leakage stop." },
  { q: "Do you integrate with our ad platforms or WhatsApp?", a: "This overview does not list a third-party integration catalogue, and we will not claim one. Channel performance is recorded on the lead and campaign records you or your team enter." },
];

export default function Solutions() {
  const [open, setOpen] = useState<string>(SOLUTIONS[0].id);

  useSeo({
    title: "Tech Sales & Lead Management Solutions | VorldX Reach",
    description:
      "Explore VorldX Reach solutions for tech founders, sales teams, and agencies—combining our India sales network with structured lead and pipeline tracking.",
    path: "/solutions",
    breadcrumbs: [{ name: "Home", url: "/" }],
  });

  return (
    <>
      <section className="relative overflow-hidden pt-10 pb-12 sm:pt-14">
        <Container>
          <Breadcrumbs items={[{ label: "Home", to: "/" }, { label: "Solutions", to: "/solutions" }]} />
          <div className="max-w-5xl">
            <Eyebrow className="mb-4">Solutions</Eyebrow>
            <h1 className="max-w-[28ch] font-display text-[clamp(2.15rem,5.2vw,4.5rem)] leading-[1.04] font-bold tracking-tight text-ink">
              Tech Sales & Lead Management Solutions for Every Team
            </h1>
            <p className="mt-4 max-w-3xl text-[clamp(.9rem,1.25vw,1.1rem)] leading-relaxed text-muted">
              The same five modules answer different questions depending on who is carrying the quota. Find the description that sounds like your Monday, then read what changes.
            </p>
          </div>
          <Reveal delay={0.1}>
            <div className="mt-8 flex flex-wrap items-center gap-2">
              {[
                { label: "Features detail", to: "/features", icon: Layers },
              ].map((l) => (
                <LinkButton key={l.to} to={l.to} size="sm" variant="outline">
                  <l.icon className="h-3.5 w-3.5" aria-hidden />
                  {l.label}
                </LinkButton>
              ))}
            </div>
          </Reveal>
        </Container>
      </section>

      {/* selector + detail */}
      <section className="pb-16 sm:pb-20">
        <Container>
          <div className="grid gap-4 lg:grid-cols-[minmax(0,340px)_1fr]">
            <div className="flex gap-2 overflow-x-auto pb-1 lg:flex-col lg:overflow-visible lg:pb-0" role="tablist" aria-label="Solutions by team">
              {SOLUTIONS.map((s, i) => {
                const on = s.id === open;
                return (
                  <button
                    key={s.id}
                    role="tab"
                    id={`sol-tab-${s.id}`}
                    aria-selected={on}
                    aria-controls={`sol-panel-${s.id}`}
                    tabIndex={on ? 0 : -1}
                    onClick={() => setOpen(s.id)}
                    onKeyDown={(e) => {
                      const i = SOLUTIONS.findIndex((x) => x.id === s.id);
                      const move = (n: number) => {
                        e.preventDefault();
                        const next = SOLUTIONS[(n + SOLUTIONS.length) % SOLUTIONS.length];
                        setOpen(next.id);
                        requestAnimationFrame(() => document.getElementById(`sol-tab-${next.id}`)?.focus());
                      };
                      if (e.key === "ArrowDown" || e.key === "ArrowRight") move(i + 1);
                      if (e.key === "ArrowUp" || e.key === "ArrowLeft") move(i - 1);
                      if (e.key === "Home") move(0);
                      if (e.key === "End") move(SOLUTIONS.length - 1);
                    }}
                    className={`flex min-w-[248px] items-start gap-3 rounded-2xl border px-4 py-3.5 text-left transition-all duration-400 lg:min-w-0 ${
                      on
                        ? "border-[color-mix(in_oklab,var(--color-gold)_55%,transparent)] bg-[color-mix(in_oklab,var(--color-gold)_12%,transparent)]"
                        : "border-[var(--color-line)] hover:-translate-y-0.5 hover:border-[color-mix(in_oklab,var(--color-gold)_40%,transparent)]"
                    }`}
                  >
                    <span className="num pt-0.5 text-[11px] text-muted">0{i + 1}</span>
                    <span>
                      <span className="block font-display text-[14.5px] leading-snug font-semibold text-ink">{s.title}</span>
                      <span className="block text-[12px] text-muted">{s.audience}</span>
                    </span>
                  </button>
                );
              })}
            </div>

            <div className="min-w-0">
              {SOLUTIONS.map((sol) => {
                const isOpen = sol.id === open;
                return (
                  <div
                    key={sol.id}
                    role="tabpanel"
                    id={`sol-panel-${sol.id}`}
                    tabIndex={isOpen ? 0 : -1}
                    aria-labelledby={`sol-tab-${sol.id}`}
                    hidden={!isOpen}
                    aria-hidden={!isOpen}
                    className={`glass rounded-[24px] p-5 sm:p-7 focus:outline-none focus-visible:ring-2 focus-visible:ring-[var(--color-accent)] ${isOpen ? "" : "hidden"}`}
                  >
                    <div className="flex items-center gap-3">
                      <IconBadge icon={sol.icon} />
                      <div>
                        <h2 className="font-display text-[clamp(1.3rem,2.6vw,1.75rem)] leading-tight font-bold text-ink">{sol.title}</h2>
                        <p className="font-mono text-[11px] tracking-wide text-muted uppercase">{sol.audience}</p>
                      </div>
                    </div>

                    <div className="mt-6 grid gap-6 sm:grid-cols-2">
                      <div>
                        <h3 className="font-mono text-[10.5px] font-semibold tracking-[0.16em] text-muted uppercase">
                          What breaks today
                        </h3>
                        <p className="mt-2 text-[14px] leading-relaxed text-ink">{sol.problem}</p>
                      </div>
                      <div>
                        <h3 className="font-mono text-[10.5px] font-semibold tracking-[0.16em] text-muted uppercase">
                          How the modules answer it
                        </h3>
                        <ul className="mt-2 space-y-2">
                          {sol.approach.map((a, i) => (
                            <li key={a} className="flex gap-2.5 text-[13.5px] leading-snug text-muted">
                              <span className="num mt-px shrink-0 text-[11px] text-[var(--color-gold-deep)] dark:text-[var(--color-gold)]">
                                {i + 1}
                              </span>
                              {a}
                            </li>
                          ))}
                        </ul>
                      </div>
                    </div>

                    <div className="mt-6 grid gap-3 sm:grid-cols-2">
                      {sol.signals.map((s) => (
                        <div key={s.label} className="rounded-2xl border border-[var(--color-glass-line)] p-4">
                          <p className="font-mono text-[10.5px] tracking-[0.14em] text-muted uppercase">{s.label}</p>
                          <p className="mt-1.5 text-[13.5px] leading-snug font-medium text-ink">{s.value}</p>
                        </div>
                      ))}
                    </div>

                    <div className="mt-6 flex flex-wrap items-center gap-2 border-t border-[var(--color-glass-line)] pt-5">
                      <span className="font-mono text-[10.5px] tracking-wide text-muted uppercase">Modules used</span>
                      {sol.modules.map((m) => (
                        <Badge key={m} tone="violet">
                          {m}
                        </Badge>
                      ))}
                      <LinkButton to="/features" size="sm" variant="ghost" className="ml-auto">
                        Feature detail
                        <ArrowRight className="h-3.5 w-3.5" aria-hidden />
                      </LinkButton>
                    </div>
                  </div>
                );
              })}
            </div>
          </div>
        </Container>
      </section>

      {/* adoption path */}
      <section className="border-y border-[var(--color-glass-line)] bg-[color-mix(in_oklab,var(--color-surface)_55%,transparent)] py-16 sm:py-20">
        <Container>
          <SectionHeading
            eyebrow="Getting there"
            title="A sequence that does not require a transformation programme"
            lead="Most teams fail at adoption, not at ambition. This order keeps value arriving while the data catches up — and none of it is a promise about your results."
          />
          <RevealGroup className="mt-10 grid gap-4 lg:grid-cols-3" step={0.1}>
            {PHASES.map((p, i) => (
              <Item key={p.n}>
                <Card className="relative h-full overflow-hidden p-5">
                  <span
                    aria-hidden
                    className="absolute inset-x-0 top-0 h-[2px] bg-[linear-gradient(90deg,var(--color-gold),transparent)]"
                    style={{ opacity: 1 - i * 0.22 }}
                  />
                  <div className="flex items-baseline justify-between gap-3">
                    <p className="font-mono text-[10.5px] tracking-[0.16em] text-muted uppercase">{p.n}</p>
                    <span className="num text-[11px] text-ink">{p.days}</span>
                  </div>
                  <h3 className="mt-3 font-display text-[19px] leading-snug font-semibold text-ink">{p.title}</h3>
                  <p className="mt-2.5 text-[13.5px] leading-relaxed text-muted">{p.body}</p>
                  <p className="mt-4 flex items-start gap-2 rounded-xl bg-[color-mix(in_oklab,var(--color-gold)_11%,transparent)] px-3 py-2 text-[13px] leading-snug text-ink">
                    <ListChecks className="mt-0.5 h-4 w-4 shrink-0 text-[var(--color-gold-deep)] dark:text-[var(--color-gold)]" aria-hidden />
                    {p.outcome}
                  </p>
                </Card>
              </Item>
            ))}
          </RevealGroup>
        </Container>
      </section>

      {/* honest fit */}
      <section className="py-16 sm:py-20">
        <Container>
          <div className="grid gap-8 lg:grid-cols-[1fr_1fr] lg:gap-14">
            <div>
              <SectionHeading
                eyebrow="Straight talk"
                title="When VorldX Reach is the wrong choice"
                lead="A marketing page that never disqualifies anyone is not telling you the truth about the product."
              />
              <Reveal delay={0.08}>
                <ul className="mt-7 space-y-3">
                  {NOT_FIT.map((item) => {
                    const n = item.startsWith("Anyone looking for a guaranteed lead volume")
                      ? "Teams expecting overnight sales without defining their product value, target buyer, or onboarding a structured sales process."
                      : item;
                    return (
                      <li key={n} className="flex gap-3 rounded-2xl border border-[var(--color-line)] p-4">
                        <TriangleAlert className="mt-0.5 h-4 w-4 shrink-0 text-[var(--color-rose)]" aria-hidden />
                        <span className="text-[13.5px] leading-relaxed text-muted">{n}</span>
                      </li>
                    );
                  })}
                </ul>
              </Reveal>
            </div>
            <Reveal>
              <Card glass interactive={false} className="h-full p-6">
                <h2 className="font-display text-[22px] leading-tight font-bold text-ink">Match a module to a symptom</h2>
                <p className="mt-2 text-[13.5px] leading-relaxed text-muted">
                  Start where the pain is loudest; the rest follows once the records exist.
                </p>
                <ul className="mt-5 space-y-2.5">
                  {[
                    { s: "“Leads arrive and nobody replies for two days.”", m: "Lead Generation", to: "/features#lead-generation" },
                    { s: "“We have no idea which deals are actually moving.”", m: "Sales Pipeline Management", to: "/features#sales-pipeline" },
                    { s: "“Marketing says the leads are fine; sales says they are junk.”", m: "Marketing Campaign Management", to: "/features#marketing-campaigns" },
                    { s: "“Follow-ups live in people’s heads.”", m: "Follow-up Management", to: "/features#follow-up" },
                    { s: "“Every report is rebuilt by hand each Monday.”", m: "Performance Analytics", to: "/features#analytics" },
                  ].map((row) => (
                    <li key={row.s}>
                      <a
                        href={row.to}
                        className="group flex items-center justify-between gap-4 rounded-xl border border-[var(--color-glass-line)] px-4 py-3 transition-all duration-400 hover:border-[color-mix(in_oklab,var(--color-gold)_50%,transparent)] hover:bg-[color-mix(in_oklab,var(--color-gold)_8%,transparent)]"
                      >
                        <span className="text-[13.5px] text-ink italic">{row.s}</span>
                        <span className="inline-flex shrink-0 items-center gap-1.5 text-[12px] font-semibold text-[var(--color-gold-deep)] dark:text-[var(--color-gold)]">
                          {row.m}
                          <ArrowRight className="h-3.5 w-3.5 transition-transform duration-300 group-hover:translate-x-1" aria-hidden />
                        </span>
                      </a>
                    </li>
                  ))}
                </ul>
              </Card>
            </Reveal>
          </div>
        </Container>
      </section>

      <Faq
        items={SOLUTION_FAQS}
        eyebrow="Fit questions"
        title="Is this the right shape for your team?"
        lead="Answered plainly, including the things the product does not claim."
      />
      <CtaBand
        title="Bring your own flow to the walkthrough"
        body="Describe your channels and stages in the demo brief and our walkthrough can be shaped around that flow instead of a generic scenario."
        primary={{ label: "Book a demo", to: "/book-demo" }}
        secondary={{ label: "Read the product vision", to: "/about" }}
      />
    </>
  );
}
