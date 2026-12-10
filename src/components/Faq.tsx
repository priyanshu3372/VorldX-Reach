import { ArrowRight, Plus } from "lucide-react";
import { Link } from "react-router-dom";
import { useState } from "react";
import { Container, Eyebrow, SectionHeading } from "@/components/ui";
import { cn } from "@/utils/cn";

export function Faq({
  items,
  title = "Questions worth asking before you trust any tool with your pipeline",
  eyebrow = "FAQ",
  lead,
  id = "faq",
  compactSpacing = false,
}: {
  items: { q: string; a: string }[];
  title?: string;
  eyebrow?: string;
  lead?: string;
  id?: string;
  compactSpacing?: boolean;
}) {
  const [open, setOpen] = useState<number | null>(0);

  return (
    <section id={id} className={cn(compactSpacing ? "py-8 sm:py-10" : "py-16 sm:py-20")}>
      <Container>
        <div className="grid gap-10 lg:grid-cols-[0.85fr_1.15fr]">
          <div className="lg:sticky lg:top-24 lg:self-start">
            <Eyebrow>{eyebrow}</Eyebrow>
            <h2 className="mt-4 font-display text-[clamp(1.7rem,3.4vw,2.5rem)] leading-[1.08] font-bold text-ink">{title}</h2>
            {lead ? <p className="mt-4 text-[15px] leading-relaxed text-muted">{lead}</p> : null}
          </div>

          <ul className="divide-y divide-[var(--color-line)] border-y border-[var(--color-line)]">
            {items.map((it, i) => {
              const isOpen = open === i;
              return (
                <li key={it.q}>
                  <h3>
                    <button
                      type="button"
                      onClick={() => setOpen(isOpen ? null : i)}
                      aria-expanded={isOpen}
                      aria-controls={`faq-panel-${i}`}
                      id={`faq-btn-${i}`}
                      className="group flex w-full items-start justify-between gap-4 py-4 text-left"
                    >
                      <span className="flex items-start gap-4">
                        <span className="num mt-1 shrink-0 whitespace-nowrap text-[11px] text-muted">{String(i + 1).padStart(2, "0")}</span>
                        <span
                          className={cn(
                            "font-display text-[16.5px] font-semibold transition-colors sm:text-[17.5px]",
                            isOpen ? "text-ink" : "text-ink group-hover:text-[var(--color-gold-deep)] dark:group-hover:text-[var(--color-gold)]",
                          )}
                        >
                          {it.q}
                        </span>
                      </span>
                      <span
                        className={cn(
                          "mt-0.5 grid h-7 w-7 shrink-0 place-items-center rounded-full border border-[var(--color-line)] transition-all duration-500",
                          isOpen ? "rotate-45 border-[var(--color-gold)] bg-[color-mix(in_oklab,var(--color-gold)_18%,transparent)]" : "group-hover:border-[var(--color-gold)]",
                        )}
                        aria-hidden
                      >
                        <Plus className="h-3.5 w-3.5 text-ink" />
                      </span>
                    </button>
                  </h3>
                  <div
                    id={`faq-panel-${i}`}
                    role="region"
                    aria-labelledby={`faq-btn-${i}`}
                    aria-hidden={!isOpen}
                    hidden={!isOpen}
                    className={cn("overflow-hidden", !isOpen && "hidden")}
                  >
                    <p className="max-w-[62ch] pr-10 pb-5 pl-8 text-[14.5px] leading-relaxed text-muted">{it.a}</p>
                  </div>
                </li>
              );
            })}
          </ul>
        </div>
      </Container>
    </section>
  );
}

/** Reusable final conversion band. */
export function CtaBand({
  title = "Ready to see your own pipeline move through it?",
  body = "Walk through the five modules and discuss your team's lead flow with us.",
  primary = { label: "Book a demo", to: "/book-demo" },
  secondary,
  compactSpacing = false,
}: {
  title?: string;
  body?: string;
  primary?: { label: string; to: string };
  secondary?: { label: string; to: string };
  compactSpacing?: boolean;
}) {
  return (
    <section className={cn(compactSpacing ? "py-8 sm:py-10" : "py-16 sm:py-20")}>
      <Container>
        <div className="glass relative overflow-hidden rounded-[26px] px-6 py-12 sm:px-10 sm:py-14">
          <div
            aria-hidden
            className="pointer-events-none absolute -top-24 -right-16 h-64 w-64 rounded-full bg-[radial-gradient(circle,color-mix(in_oklab,var(--color-gold)_40%,transparent),transparent_65%)] blur-2xl animate-[breathe_11s_ease-in-out_infinite]"
          />
          <div className="relative grid items-center gap-8 lg:grid-cols-[1.25fr_0.75fr]">
            <div>
              <SectionHeading eyebrow="Next step" title={title} lead={body} />
            </div>
            <div className="flex flex-col items-center gap-3 sm:flex-row lg:flex-col">
              <BigLink to={primary.to} label={primary.label} tone="gold" />
              {secondary ? <BigLink to={secondary.to} label={secondary.label} tone="outline" /> : null}
            </div>
          </div>
        </div>
      </Container>
    </section>
  );
}

function BigLink({ to, label, tone }: { to: string; label: string; tone: "gold" | "outline" }) {
  return (
    <Link
      to={to}
      className={cn(
        "group relative inline-flex w-fit max-w-full items-center justify-center gap-5 rounded-xl px-5 py-3 text-center transition-all duration-300 hover:-translate-y-0.5 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[var(--color-accent)]",
        tone === "gold"
          ? "cta-gradient-button text-[#141207]"
          : "border border-[var(--color-line)] bg-transparent text-ink hover:border-[color-mix(in_oklab,var(--color-accent)_55%,transparent)] hover:bg-[color-mix(in_oklab,var(--color-accent)_8%,transparent)]",
      )}
    >
      <span className="font-display text-[14px] font-semibold sm:text-[15px]">{label}</span>
      <ArrowRight
        aria-hidden
        className="h-4 w-4 shrink-0 transition-transform duration-300 group-hover:translate-x-0.5"
      />
    </Link>
  );
}
