import { CalendarClock, CircleSlash, ClipboardList, Gauge, Users } from "lucide-react";
import { DemoForm } from "@/components/forms";
import { Item, Reveal, RevealGroup } from "@/components/motion";
import { Badge, Breadcrumbs, Card, Container, IconBadge, SectionHeading } from "@/components/ui";
import { useSeo } from "@/lib/seo";
import { useSearchParams } from "react-router-dom";

const AGENDA = [
  { icon: ClipboardList, t: "Your stages, not ours", b: "We start from how your deals actually progress, then agree what has to be true before a record may advance." },
  { icon: Users, t: "Ownership and load", b: "Assignment, capacity and the SLA you would want, replayed against your current team shape." },
  { icon: CalendarClock, t: "The follow-up contract", b: "Cadence steps, what happens after silence, and how a “not now” stays recoverable." },
  { icon: Gauge, t: "The review screen", b: "What the weekly meeting would look at: exceptions first, then coverage, then the number." },
];

const WONDO = [
  "We will not present fabricated case studies, logos or benchmark numbers in the walkthrough.",
  "We will not claim an integration exists unless it is demonstrably in place.",
  "We will not quote a savings percentage or payback period we cannot source.",
  "We will not treat your current spreadsheet as a failure — it is the baseline we start from.",
];

const PREP = [
  "A list of the channels enquiries currently arrive from.",
  "The stages you recognise, even if they are only informal.",
  "A rough count of leads per month and of open deals right now.",
  "The one question you would hate to be unable to answer on Monday.",
];

export default function BookDemo() {
  const [searchParams] = useSearchParams();
  const requestType = searchParams.get("source") === "GET_STARTED" ? "GET_STARTED" : "BOOK_DEMO";
  useSeo({
    title: "Book a Sales Network & CRM Demo | VorldX Reach",
    description:
      "Book a guided walkthrough of VorldX Reach's tech sales network and lead pipeline workspace in India—tailored to your sales stages and channels.",
    path: "/book-demo",
    breadcrumbs: [{ name: "Home", url: "/" }],
  });

  return (
    <>
      <section className="relative overflow-hidden pt-6 pb-6 sm:pt-8 sm:pb-8">
        <Container>
          <Breadcrumbs
            items={[
              { label: "Home", to: "/" },
              { label: "Book a demo", to: "/book-demo" },
            ]}
          />
          <div className="grid items-center gap-4 sm:gap-6 lg:grid-cols-[1.1fr_0.9fr]">
            <SectionHeading
              as="h1"
              eyebrow={requestType === "BOOK_DEMO" ? "Book a demo" : "Get started"}
              title={
                <span className="block text-[clamp(1.9rem,3.4vw,2.75rem)] leading-[1.08] font-bold tracking-tight">
                  {requestType === "BOOK_DEMO" ? "Book a Sales Walkthrough" : "Tell us what you’re building."}
                </span>
              }
              lead={
                <span className="text-[13px] leading-5 sm:text-sm">
                  {requestType === "BOOK_DEMO"
                    ? "Tell us about your team and sales process. We will shape a walkthrough around your channels, stages and follow-up needs."
                    : "Tell us a little about your team and what you are building. Our team will review your details and follow up with a helpful next step."}
                </span>
              }
              className="max-w-none"
            />
            <Reveal>
              <div className="flex flex-wrap items-center justify-end gap-2">
                <Badge tone="violet">Shaped around your process</Badge>
                <Badge tone="gold">Secure request</Badge>
              </div>
            </Reveal>
          </div>
        </Container>
      </section>

      <section className="pb-10 sm:pb-12">
        <Container>
          <div className="grid items-start gap-4 lg:grid-cols-[1.1fr_0.9fr]">
            <Card glass interactive={false} className="p-4 sm:p-5 lg:p-6">
              <div className="flex flex-wrap items-center justify-between gap-3">
                <h2 className="font-display text-[21px] leading-tight font-bold text-ink">{requestType === "BOOK_DEMO" ? "Demo brief" : "Your request"}</h2>
                <span className="font-mono text-[10.5px] tracking-wide text-muted uppercase">5 required fields</span>
              </div>
              <p className="mt-2 max-w-[60ch] text-[13.5px] leading-relaxed text-muted">
                Share a few details so we can prepare a relevant response. Your request is submitted securely and receives a reference ID.
              </p>
              <div className="mt-4 sm:mt-5">
                <DemoForm requestType={requestType} />
              </div>
            </Card>

            <div className="space-y-2.5">
              <Reveal>
                <Card glass interactive={false} className="p-4">
                  <h2 className="font-display text-[16px] font-semibold text-ink">What the session covers</h2>
                  <ul className="mt-3 space-y-2.5">
                    {AGENDA.map((a) => (
                      <li key={a.t} className="flex gap-3">
                        <IconBadge icon={a.icon} className="h-8 w-8" />
                        <span>
                          <span className="block text-[13.5px] font-semibold text-ink">{a.t}</span>
                          <span className="block text-[13px] leading-relaxed text-muted">{a.b}</span>
                        </span>
                      </li>
                    ))}
                  </ul>
                </Card>
              </Reveal>

              <Reveal delay={0.06}>
                <Card glass interactive={false} className="p-4">
                  <h2 className="flex items-center gap-2 font-display text-[16px] font-semibold text-ink">
                    <CircleSlash className="h-4 w-4 text-[var(--color-rose)]" aria-hidden />
                    What will not happen
                  </h2>
                  <ul className="mt-3 space-y-2">
                    {WONDO.map((w) => (
                      <li key={w} className="flex gap-2.5 text-[13px] leading-relaxed text-muted">
                        <span className="mt-[9px] h-1.5 w-1.5 shrink-0 rounded-full bg-[var(--color-rose)] opacity-70" aria-hidden />
                        {w}
                      </li>
                    ))}
                  </ul>
                </Card>
              </Reveal>

              <Reveal delay={0.1}>
                <Card glass interactive={false} className="p-4">
                  <h2 className="font-display text-[16px] font-semibold text-ink">Four things worth having ready</h2>
                  <ul className="mt-3 space-y-2">
                    {PREP.map((p, i) => (
                      <li key={p} className="flex gap-3 text-[13px] leading-relaxed text-muted">
                        <span className="num shrink-0 text-[11px] text-[var(--color-gold-deep)] dark:text-[var(--color-gold)]">
                          {String(i + 1).padStart(2, "0")}
                        </span>
                        {p}
                      </li>
                    ))}
                  </ul>
                  <p className="mt-4 border-t border-[var(--color-glass-line)] pt-3 text-[12.5px] leading-relaxed text-muted">
                    We can tailor the walkthrough to your team and sales process.
                  </p>
                </Card>
              </Reveal>
            </div>
          </div>

          <RevealGroup className="mt-3 grid gap-2 sm:grid-cols-2 lg:grid-cols-4" step={0.07}>
            {[
              { k: "Preparation we need from you", v: "Four lines in the brief" },
              { k: "Data we would fabricate", v: "None" },
              { k: "Signup or card required", v: "Never" },
              { k: "Tracking pixel on this page", v: "Zero" },
            ].map((s) => (
              <Item key={s.k}>
                <Card className="p-3 sm:p-4">
                  <p className="font-mono text-[10px] tracking-[0.14em] text-muted uppercase">{s.k}</p>
                  <p className="mt-1.5 font-display text-[16px] leading-snug font-semibold text-ink">{s.v}</p>
                </Card>
              </Item>
            ))}
          </RevealGroup>
        </Container>
      </section>
    </>
  );
}
