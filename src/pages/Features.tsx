import { motion, useReducedMotion } from "framer-motion";
import { ArrowRight, Check, Minus, Quote } from "lucide-react";
import { Faq, CtaBand } from "@/components/Faq";
import { Item, Reveal, RevealGroup } from "@/components/motion";
import { Badge, Breadcrumbs, Card, Container, IconBadge, LinkButton, SampleTag, SectionHeading } from "@/components/ui";
import { FEATURES } from "@/data/content";
import { useSeo } from "@/lib/seo";

const COMPARISON = [
  { job: "Capture an enquiry", sheet: "Inbox, form email or a chat thread; typed into a row later", vx: "Created once with source, campaign and intent fields validated at entry" },
  { job: "Decide who owns it", sheet: "Whoever notices first, or a manual round-robin in a shared doc", vx: "Assignment by capacity and product line, with an SLA clock and escalation" },
  { job: "Remember to follow up", sheet: "A colour highlight and good intentions", vx: "Dated cadence steps in a personal queue, overdue items surfaced as exceptions" },
  { job: "Know what stage it is in", sheet: "Free text in a status column, updated when someone asks", vx: "Stages with entry and exit criteria; a movement is a timestamped record" },
  { job: "Judge a channel", sheet: "Cost per lead from the ad platform, quality from anecdotes", vx: "Cost per qualified lead and stage-2+ conversion from the same dataset" },
  { job: "Call a forecast", sheet: "Sum of the rows that “feel likely”", vx: "Probability-weighted value by expected close period, with committed and best-case split" },
];

const FEATURE_FAQS = [
  { q: "Do I have to adopt all five modules?", a: "No. Teams usually start with lead capture plus the follow-up queue, then add the pipeline board once the record hygiene is established. Campaign and analytics depth only become useful once leads carry a source." },
  { q: "Where do the definitions for qualified, stalled or committed come from?", a: "They are configured per team rather than assumed. The preview ships one reasonable default set — new enquiry, contacted, qualified, proposal, negotiation — with expected durations and probabilities you can change." },
  { q: "Is the follow-up module an email sending tool?", a: "No. It manages the obligation: what is due, to whom, on what date, with what outcome. Direct email sending from inside VorldX Reach is not something this overview claims." },
  { q: "How is campaign attribution handled?", a: "Attribution is source-based: each lead carries the source, medium and campaign recorded at capture. That supports cost per qualified lead and pipeline-influenced views. It is not multi-touch algorithmic attribution, and we do not describe it as such." },
  { q: "Can analytics answer “which rep should get the lead?”", a: "It can inform that decision — coverage, current open load, conversion by segment and cadence completion are all reported per owner — while the routing rule itself stays a configuration you set." },
];

export default function Features() {
  useSeo({
    title: "Features — Lead Generation, Pipeline, Campaigns, Follow-up & Analytics | VorldX Reach",
    description:
      "A detailed look at the five VorldX Reach modules: lead capture and routing, sales pipeline management with exit rules, marketing campaign tracking, follow-up cadences and sales performance analytics.",
    path: "/features",
    breadcrumbs: [{ name: "Home", url: "/" }],
  });

  return (
    <>
      <section className="relative overflow-hidden pt-10 pb-14 sm:pt-14">
        <Container>
          <Breadcrumbs items={[{ label: "Home", to: "/" }, { label: "Features", to: "/features" }]} />
          <div className="grid items-center gap-8 lg:grid-cols-[1.15fr_0.85fr]">
            <SectionHeading
              as="h1"
              eyebrow="Features"
              className="max-w-none"
              title={<span className="block text-[clamp(2.25rem,5.2vw,4rem)] leading-[1.06]">Five modules that describe one lead, start to finish</span>}
              lead="VorldX Reach is not a suite of five products bolted together. Capture, pipeline, campaigns, follow-up and analytics read and write the same record, which is the only reason the reporting can be trusted."
            />
            <Reveal delay={0.1}>
              <Card glass className="p-5">
                <p className="font-mono text-[10.5px] tracking-[0.16em] text-muted uppercase">How to read this page</p>
                <p className="mt-2 text-[13.5px] leading-relaxed text-muted">
                  Each module lists what it does, who uses it, the business effect, a realistic use case, and the sample
                  objects you would see on screen. Where a number appears, it is illustrative sample data — never a
                  benchmark.
                </p>
                <div className="mt-4 flex flex-wrap gap-2">
                  <SampleTag />
                  <Badge tone="violet">No pricing claims</Badge>
                  <Badge tone="blue">No fabricated customers</Badge>
                </div>
              </Card>
            </Reveal>
          </div>

          <RevealGroup className="mt-10 grid gap-3 sm:grid-cols-3 lg:grid-cols-5" step={0.06}>
            {FEATURES.map((f) => (
              <Item key={f.id}>
                <a
                  href={`#${f.id}`}
                  className="group flex h-full flex-col rounded-2xl border border-[var(--color-line)] p-4 transition-all duration-400 hover:-translate-y-1 hover:border-[color-mix(in_oklab,var(--color-gold)_55%,transparent)]"
                >
                  <IconBadge icon={f.icon} />
                  <span className="mt-3 font-display text-[15px] leading-snug font-semibold text-ink">{f.name}</span>
                  <span className="mt-1.5 line-clamp-2 text-[12.5px] leading-snug text-muted">{f.lead}</span>
                  <span className="mt-3 inline-flex items-center gap-1 font-mono text-[10.5px] tracking-wide text-[var(--color-gold-deep)] uppercase dark:text-[var(--color-gold)]">
                    Jump <ArrowRight className="h-3 w-3 transition-transform duration-300 group-hover:translate-x-1" aria-hidden />
                  </span>
                </a>
              </Item>
            ))}
          </RevealGroup>
        </Container>
      </section>

      <Container>
        <div className="space-y-6 sm:space-y-10">
          {FEATURES.map((f, i) => (
            <FeatureBlock key={f.id} feature={f} flip={i % 2 === 1} index={i} />
          ))}
        </div>
      </Container>

      {/* comparison table */}
      <section className="py-16 sm:py-20">
        <Container>
          <SectionHeading
            eyebrow="Concrete delta"
            title="What changes when it is one record instead of a shared sheet"
            lead="Not a competitor comparison — just the six rows most teams actually live with today, and what the same six look like when the data is structured at entry."
          />
          <Reveal className="mt-8">
            <Card glass interactive={false} className="overflow-hidden p-0">
              <div className="scroll-slim overflow-x-auto">
                <table className="w-full min-w-[680px] border-collapse text-left">
                  <caption className="sr-only">Comparison of spreadsheet tracking versus VorldX Reach structured records</caption>
                  <thead>
                    <tr className="border-b border-[var(--color-glass-line)]">
                      <th scope="col" className="px-5 py-3 font-mono text-[10.5px] tracking-[0.14em] text-muted uppercase">
                        Job
                      </th>
                      <th scope="col" className="px-5 py-3 font-mono text-[10.5px] tracking-[0.14em] text-muted uppercase">
                        Spreadsheet / inbox
                      </th>
                      <th scope="col" className="px-5 py-3 font-mono text-[10.5px] tracking-[0.14em] text-[var(--color-gold-deep)] uppercase dark:text-[var(--color-gold)]">
                        VorldX Reach
                      </th>
                    </tr>
                  </thead>
                  <tbody>
                    {COMPARISON.map((row) => (
                      <tr key={row.job} className="border-b border-[var(--color-glass-line)] transition-colors last:border-0 hover:bg-[color-mix(in_oklab,var(--color-gold)_7%,transparent)]">
                        <th scope="row" className="px-5 py-3.5 text-left align-top text-[13.5px] font-semibold text-ink">
                          {row.job}
                        </th>
                        <td className="px-5 py-3.5 align-top text-[13.5px] text-muted">
                          <span className="flex gap-2">
                            <Minus className="mt-0.5 h-4 w-4 shrink-0 text-[var(--color-rose)]" aria-hidden />
                            {row.sheet}
                          </span>
                        </td>
                        <td className="px-5 py-3.5 align-top text-[13.5px] text-ink">
                          <span className="flex gap-2">
                            <Check className="mt-0.5 h-4 w-4 shrink-0 text-[var(--color-mint)]" aria-hidden />
                            {row.vx}
                          </span>
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </Card>
          </Reveal>
        </Container>
      </section>

      <Faq
        items={FEATURE_FAQS}
        eyebrow="Feature questions"
        title="Straight answers about how the modules behave"
        lead="If a capability is not described here, it is not something this platform overview claims to do."
      />
      <CtaBand
        title="See how the modules fit your team"
        body="Talk with us about your sales process, team structure, and the support your business needs."
        primary={{ label: "Book a guided walkthrough", to: "/book-demo" }}
      />
    </>
  );
}

function FeatureBlock({ feature: f, flip, index }: { feature: (typeof FEATURES)[number]; flip: boolean; index: number }) {
  const reduce = useReducedMotion();
  return (
    <article id={f.id} className="scroll-mt-24">
      <motion.div
        initial={reduce ? undefined : { opacity: 0, y: 24 }}
        whileInView={{ opacity: 1, y: 0 }}
        viewport={{ once: true, margin: "-8%" }}
        transition={{ duration: 0.7, ease: [0.2, 0.7, 0.2, 1] }}
        className="glass relative overflow-hidden rounded-[26px] p-5 sm:p-8"
      >
        <span aria-hidden className="absolute top-0 left-0 h-full w-[3px] bg-[linear-gradient(180deg,var(--color-gold),transparent)]" />
        <div className={cnGrid(flip)}>
          <div>
            <div className="flex items-center gap-3">
              <IconBadge icon={f.icon} />
              <div>
                <p className="font-mono text-[10.5px] tracking-[0.16em] text-muted uppercase">
                  Module 0{index + 1}
                </p>
                <h2 className="font-display text-[clamp(1.4rem,2.8vw,2rem)] leading-tight font-bold text-ink">{f.name}</h2>
              </div>
            </div>

            <p className="mt-5 font-display text-[19px] leading-snug font-semibold text-ink">{f.lead}</p>
            <p className="mt-3 text-[14.5px] leading-relaxed text-muted">{f.summary}</p>

            <h3 className="mt-6 font-mono text-[10.5px] font-semibold tracking-[0.16em] text-muted uppercase">Built for</h3>
            <div className="mt-2 flex flex-wrap gap-1.5">
              {f.who.map((w) => (
                <Badge key={w} tone="neutral">
                  {w}
                </Badge>
              ))}
            </div>

            <h3 className="mt-6 font-mono text-[10.5px] font-semibold tracking-[0.16em] text-muted uppercase">
              Business effect
            </h3>
            <ul className="mt-2 space-y-2.5">
              {f.benefits.map((b) => (
                <li key={b.title} className="border-l-2 border-[var(--color-line)] pl-3 transition-colors hover:border-[var(--color-gold)]">
                  <span className="block text-[13.5px] font-semibold text-ink">{b.title}</span>
                  <span className="block text-[13.5px] leading-snug text-muted">{b.body}</span>
                </li>
              ))}
            </ul>
          </div>

          <div className="space-y-3">
            <div>
              <h3 className="font-mono text-[10.5px] font-semibold tracking-[0.16em] text-muted uppercase">
                What it does
              </h3>
              <ul className="mt-2 space-y-2">
                {f.capabilities.map((c) => (
                  <li key={c.title} className="group flex gap-3 rounded-2xl border border-[var(--color-glass-line)] p-3.5 transition-all duration-400 hover:border-[color-mix(in_oklab,var(--color-gold)_45%,transparent)]">
                    <c.icon className="mt-0.5 h-4 w-4 shrink-0 text-[var(--color-gold-deep)] transition-transform duration-500 group-hover:scale-110 dark:text-[var(--color-gold)]" aria-hidden />
                    <span>
                      <span className="block text-[13.5px] font-semibold text-ink">{c.title}</span>
                      <span className="block text-[13px] leading-snug text-muted">{c.body}</span>
                    </span>
                  </li>
                ))}
              </ul>
            </div>

            <figure className="rounded-2xl border border-dashed border-[var(--color-glass-line)] p-4">
              <figcaption className="flex items-center gap-2 font-mono text-[10.5px] tracking-[0.14em] text-muted uppercase">
                <Quote className="h-3.5 w-3.5 text-[var(--color-gold)]" aria-hidden />
                Realistic use case
              </figcaption>
              <p className="mt-2 text-[13.5px] leading-relaxed text-ink">{f.useCase}</p>
            </figure>

            <div className="flex flex-wrap items-center justify-between gap-3 rounded-2xl bg-[color-mix(in_oklab,var(--color-ink)_4%,transparent)] px-4 py-3">
              <span className="font-mono text-[10.5px] tracking-wide text-muted uppercase">Search intent this page serves</span>
              <span className="text-[12.5px] text-ink">{f.searchIntent}</span>
            </div>

            <div className="flex flex-wrap items-center gap-3 pt-1">
              <LinkButton to="/solutions" size="sm" variant="outline" withArrow>
                Where this matters most
              </LinkButton>
            </div>
          </div>
        </div>
      </motion.div>
    </article>
  );
}

function cnGrid(flip: boolean) {
  return ["grid gap-6 lg:grid-cols-[1.05fr_0.95fr] lg:gap-8", flip && "lg:[&>*:first-child]:order-2"]
    .filter(Boolean)
    .join(" ");
}
