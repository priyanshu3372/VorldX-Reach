import { motion, useReducedMotion } from "framer-motion";
import { ArrowRight, ChevronRight, Quote } from "lucide-react";
import { useState } from "react";
import { Link } from "react-router-dom";
import { CtaBand, Faq } from "@/components/Faq";
import { Item, Reveal, RevealGroup } from "@/components/motion";
import { Badge, Card, Container, Eyebrow, IconBadge, LinkButton, SectionHeading } from "@/components/ui";
import { BENEFITS, FAQS, FEATURES } from "@/data/content";
import { cn } from "@/utils/cn";

/* ------------------------------- module explorer ------------------------------- */

function ModuleExplorer() {
  const [active, setActive] = useState(0);
  const f = FEATURES[active];
  return (
    <section id="modules" className="py-8 sm:py-10 lg:py-12">
      <Container>
        <div className="flex flex-wrap items-end justify-between gap-6">
          <SectionHeading
            eyebrow="The platform"
            title="Five modules. One lead record."
            lead="Each module does one job well and writes into the same record, so nothing has to be re-explained between tools. Pick a module to read what it actually changes."
          />
          <LinkButton to="/features" variant="outline" size="sm" withArrow className="mb-1">
            Full feature breakdown
          </LinkButton>
        </div>

        <div className="mt-10 grid gap-4 lg:grid-cols-[minmax(0,300px)_1fr]">
          <div
            role="tablist"
            aria-label="VorldX Reach modules"
            aria-orientation="vertical"
            className="grid grid-cols-1 gap-2 sm:grid-cols-2 lg:grid-cols-1"
          >
            {FEATURES.map((item, i) => {
              const on = i === active;
              return (
                <button
                  key={item.id}
                  role="tab"
                  id={`mod-tab-${item.id}`}
                  aria-selected={on}
                  aria-controls={`mod-panel-${item.id}`}
                  tabIndex={on ? 0 : -1}
                  onClick={() => setActive(i)}
                  onKeyDown={(e) => {
                    if (e.key === "ArrowDown" || e.key === "ArrowRight") {
                      e.preventDefault();
                      setActive((i + 1) % FEATURES.length);
                    }
                    if (e.key === "ArrowUp" || e.key === "ArrowLeft") {
                      e.preventDefault();
                      setActive((i - 1 + FEATURES.length) % FEATURES.length);
                    }
                  }}
                  className={cn(
                    "group relative flex min-w-0 items-center gap-3 rounded-2xl border px-3 py-3 text-left transition-all duration-400 sm:px-4 sm:py-3.5",
                    on
                      ? "border-[color-mix(in_oklab,var(--color-gold)_55%,transparent)] bg-[color-mix(in_oklab,var(--color-gold)_12%,transparent)]"
                      : "border-[var(--color-line)] hover:border-[color-mix(in_oklab,var(--color-gold)_40%,transparent)]",
                  )}
                >
                  <IconBadge icon={item.icon} />
                  <span className="min-w-0">
                    <span className="block font-display text-[15px] font-semibold text-ink">{item.name}</span>
                    <span className="block whitespace-normal break-words text-[12px] leading-snug text-muted">{item.lead}</span>
                  </span>
                  <ChevronRight
                    className={cn("ml-auto h-4 w-4 shrink-0 transition-transform duration-400", on ? "translate-x-0 text-[var(--color-gold-deep)] dark:text-[var(--color-gold)]" : "-translate-x-1 text-muted opacity-0 group-hover:translate-x-0 group-hover:opacity-100")}
                    aria-hidden
                  />
                </button>
              );
            })}
          </div>

          <motion.div
            role="tabpanel"
            id={`mod-panel-${f.id}`}
            aria-labelledby={`mod-tab-${f.id}`}
            key={f.id}
            initial={{ opacity: 0, y: 12 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.45, ease: [0.2, 0.7, 0.2, 1] }}
            className="glass rounded-[22px] p-5 sm:p-7"
          >
            <p className="font-display text-[clamp(1.25rem,2.4vw,1.6rem)] leading-snug font-semibold text-ink">{f.lead}</p>
            <p className="mt-3 max-w-[68ch] text-[14.5px] leading-relaxed text-muted">{f.summary}</p>

            <div className="mt-6 grid gap-5 sm:grid-cols-2">
              <div>
                <h3 className="font-mono text-[10.5px] font-semibold tracking-[0.16em] text-muted uppercase">What it does</h3>
                <ul className="mt-3 space-y-2.5">
                  {f.capabilities.map((c) => (
                    <li key={c.title} className="flex gap-3">
                      <c.icon className="mt-0.5 h-4 w-4 shrink-0 text-[var(--color-gold-deep)] dark:text-[var(--color-gold)]" aria-hidden />
                      <span>
                        <span className="block text-[13.5px] font-semibold text-ink">{c.title}</span>
                        <span className="block text-[13px] leading-snug text-muted">{c.body}</span>
                      </span>
                    </li>
                  ))}
                </ul>
              </div>
              <div>
                <h3 className="font-mono text-[10.5px] font-semibold tracking-[0.16em] text-muted uppercase">Sample objects</h3>
                <ul className="mt-3 space-y-2">
                  {f.objects.map((o) => (
                    <li key={o.label} className="flex items-start justify-between gap-3 rounded-xl border border-[var(--color-glass-line)] px-3 py-2">
                      <span className="min-w-0 flex-1">
                        <span className="block break-words text-[13px] font-semibold text-ink">{o.label}</span>
                        <span className="block break-words text-[11.5px] leading-snug text-muted">{o.note}</span>
                      </span>
                      <span className="num shrink-0 text-[15px] font-bold text-ink">{o.value}</span>
                    </li>
                  ))}
                </ul>
                <div className="mt-4 flex flex-wrap gap-1.5">
                  {f.who.map((w) => (
                    <Badge key={w} tone="neutral">
                      {w}
                    </Badge>
                  ))}
                </div>
              </div>
            </div>

            <div className="mt-6 flex flex-wrap items-center gap-4 border-t border-[var(--color-glass-line)] pt-4">
              <p className="text-[12.5px] text-muted">
                Illustrative module metrics · Live pipeline tracking inside your workspace.{" "}
                <Link to={`/features#${f.id}`} className="font-semibold text-ink underline decoration-[var(--color-gold)] decoration-2 underline-offset-4">
                  Read the {f.name.toLowerCase()} detail
                </Link>
              </p>
            </div>
          </motion.div>
        </div>
      </Container>
    </section>
  );
}

/* ------------------------------- how a lead travels ------------------------------- */

const JOURNEY = [
  { t: "Arrives", d: "A form fill, referral or marketplace record is created with source, campaign and stated need attached.", m: "Lead Generation" },
  { t: "Owned", d: "Routing assigns a person within the SLA, respecting current load — or escalates to the manager.", m: "Lead Generation" },
  { t: "Worked", d: "A cadence schedules the next dated action. No next action means the record shows up as an exception.", m: "Follow-up Management" },
  { t: "Advanced", d: "The deal moves stage only when the exit criteria are met, writing a timestamped movement record.", m: "Sales Pipeline Management" },
  { t: "Explained", d: "Won or lost with a reason code, feeding channel quality and velocity reporting automatically.", m: "Performance Analytics" },
];

function LeadJourney() {
  const reduce = useReducedMotion();
  return (
    <section className="py-8 sm:py-10 lg:py-12">
      <Container>
        <SectionHeading
          eyebrow="One record, five moments"
          title="What actually happens to a lead inside VorldX Reach"
          lead="Handoffs are where pipelines leak. This is the path a single record takes — and where each module picks it up."
          align="center"
        />
        <div className="relative mt-8 sm:mt-12">
          <div aria-hidden className="absolute top-[26px] right-6 left-6 hidden h-px bg-[var(--color-line)] lg:block" />
          <motion.div
            aria-hidden
            initial={{ scaleX: 0 }}
            whileInView={{ scaleX: 1 }}
            viewport={{ once: true, margin: "-20%" }}
            transition={{ duration: reduce ? 0 : 1.5, ease: "easeOut" }}
            className="absolute top-[26px] right-6 left-6 hidden h-px origin-left bg-[linear-gradient(90deg,var(--color-gold),var(--color-accent))] lg:block"
          />
          <ol className="grid gap-4 lg:grid-cols-5">
            {JOURNEY.map((j, i) => (
              <Item key={j.t}>
                <Reveal delay={i * 0.08}>
                  <li className="group relative flex h-full flex-col">
                    <span className="relative z-10 grid h-[52px] w-[52px] place-items-center rounded-full border border-[var(--color-line)] bg-[var(--color-paper)] font-mono text-[13px] font-semibold text-ink transition-all duration-500 group-hover:border-[var(--color-gold)] group-hover:text-[var(--color-gold-deep)] dark:group-hover:text-[var(--color-gold)]">
                      0{i + 1}
                    </span>
                    <h3 className="mt-4 font-display text-[17px] font-semibold text-ink">{j.t}</h3>
                    <p className="mt-1.5 text-[13.5px] leading-relaxed text-muted">{j.d}</p>
                    <span className="mt-3 inline-flex items-center gap-1 text-[11.5px] font-semibold text-[var(--color-gold-deep)] dark:text-[var(--color-gold)]">
                      <ArrowRight className="h-3.5 w-3.5 transition-transform duration-300 group-hover:translate-x-1" aria-hidden />
                      {j.m}
                    </span>
                  </li>
                </Reveal>
              </Item>
            ))}
          </ol>
        </div>
      </Container>
    </section>
  );
}

/* ------------------------------- benefits (sticky) ------------------------------- */

function BenefitsSticky() {
  return (
    <section className="py-8 sm:py-10 lg:py-12">
      <Container>
        <div className="grid gap-6 lg:grid-cols-[0.8fr_1.2fr] lg:gap-16">
          <div className="lg:sticky lg:top-24 lg:self-start">
            <Eyebrow>Why teams switch</Eyebrow>
            <h2 className="mt-4 font-display text-[clamp(1.8rem,3.6vw,2.7rem)] leading-[1.06] font-bold text-ink">
              The tool is not the outcome. Visibility is.
            </h2>
            <p className="mt-4 text-[15px] leading-relaxed text-muted">
              Five things change when capture, follow-up, pipeline, campaigns and analytics read from the same records —
              and none of them is “more software to update”.
            </p>
            <figure className="mt-7 rounded-2xl border border-dashed border-[var(--color-glass-line)] p-4">
              <Quote className="h-5 w-5 text-[var(--color-gold)]" aria-hidden />
              <blockquote className="mt-2 font-display text-[15px] leading-snug text-ink">
                We are not selling a magic conversion rate. We are removing the four places a team loses a lead without
                noticing.
              </blockquote>
              <figcaption className="mt-2 font-mono text-[10.5px] tracking-wide text-muted uppercase">
                Product principle — not a customer quote
              </figcaption>
            </figure>
            <div className="mt-6">
              <LinkButton to="/about" variant="outline" size="sm" withArrow>
                Read the product vision
              </LinkButton>
            </div>
          </div>

          <RevealGroup className="space-y-3" step={0.1}>
            {BENEFITS.map((b, i) => (
              <Item key={b.title}>
                <Card className="p-5">
                  <div className="flex items-start gap-4">
                    <IconBadge icon={b.icon} />
                    <div className="min-w-0">
                      <h3 className="font-display text-[17px] font-semibold text-ink">
                        <span className="num mr-2 text-[12px] text-muted">0{i + 1}</span>
                        {b.title}
                      </h3>
                      <p className="mt-1.5 text-[14px] leading-relaxed text-muted">{b.body}</p>
                    </div>
                  </div>
                </Card>
              </Item>
            ))}
          </RevealGroup>
        </div>
      </Container>
    </section>
  );
}

export default function HomeLowerSections() {
  return (
    <>
      <ModuleExplorer />
      <LeadJourney />
      <BenefitsSticky />
      <Faq
        items={FAQS}
        title="Questions founders ask before outsourcing B2B tech sales"
        compactSpacing
      />
      <CtaBand compactSpacing />
    </>
  );
}
