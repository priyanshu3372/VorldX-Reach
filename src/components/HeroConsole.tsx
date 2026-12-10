import { CalendarClock, CircleCheck, TrendingUp, Users } from "lucide-react";
import { useEffect, useState } from "react";
import { ACTIVITY, LEADS, PIPELINE, inr } from "@/data/sample";
import { Badge, SampleTag } from "@/components/ui";
import { cn } from "@/utils/cn";

const STAGE_W = PIPELINE.map((s) => ({ ...s, weight: s.value / PIPELINE.reduce((a, b) => a + b.value, 0) }));

/**
 * HeroConsole — a stylised product window. All numbers come from src/data/sample.ts
 * and are labelled as sample data on screen.
 */
export function HeroConsole() {
  const [reduce, setReduce] = useState(
    () => typeof window !== "undefined" && window.matchMedia?.("(prefers-reduced-motion: reduce)").matches,
  );
  const [tick, setTick] = useState(0);

  useEffect(() => {
    const mq = window.matchMedia?.("(prefers-reduced-motion: reduce)");
    if (!mq) return;
    const onChange = () => setReduce(mq.matches);
    mq.addEventListener?.("change", onChange);
    return () => mq.removeEventListener?.("change", onChange);
  }, []);

  useEffect(() => {
    const id = window.setInterval(() => setTick((t) => t + 1), 3400);
    return () => window.clearInterval(id);
  }, []);

  const feed = ACTIVITY[tick % ACTIVITY.length];
  const lead = LEADS[tick % 6];

  return (
    <div className="relative min-w-0">
      <div className="glass overflow-hidden rounded-[22px] shadow-[var(--shadow-lift)]">
        {/* window chrome */}
        <div className="flex flex-wrap items-center gap-2 border-b border-[var(--color-glass-line)] px-3 py-2.5 sm:gap-3 sm:px-4">
          <span className="flex gap-1.5" aria-hidden>
            <span className="h-2.5 w-2.5 rounded-full bg-[var(--color-rose)] opacity-70" />
            <span className="h-2.5 w-2.5 rounded-full bg-[var(--color-gold)] opacity-70" />
            <span className="h-2.5 w-2.5 rounded-full bg-[var(--color-mint)] opacity-70" />
          </span>
          <div className="ml-1 flex min-w-0 flex-wrap items-center gap-2 font-mono text-[11px] text-muted">
            <span className="rounded-md bg-[color-mix(in_oklab,var(--color-ink)_6%,transparent)] px-2 py-0.5 text-ink">
              Pipeline board
            </span>
            <span>Follow-ups</span>
            <span>Campaigns</span>
          </div>
          <div className="ml-auto">
            <SampleTag />
          </div>
        </div>

        <div className="grid min-w-0 gap-4 p-3 sm:p-5 xl:grid-cols-[minmax(0,1.05fr)_minmax(0,1fr)]">
          {/* left: live queue */}
          <div className="min-w-0">
            <div className="flex flex-wrap items-baseline justify-between gap-x-3 gap-y-1">
              <p className="font-display text-[15px] font-semibold text-ink">Today’s follow-up queue</p>
              <span className="font-mono text-[11px] text-muted">{lead.owner}</span>
            </div>

            <ul className="mt-3 space-y-2">
              {LEADS.slice(0, 4).map((l, i) => (
                <li
                  key={l.id}
                  className={cn(
                    "flex min-w-0 items-center gap-2 rounded-xl border px-2 py-2 transition-colors sm:gap-3 sm:px-3",
                    i === tick % 4
                      ? "border-[color-mix(in_oklab,var(--color-gold)_55%,transparent)] bg-[color-mix(in_oklab,var(--color-gold)_10%,transparent)]"
                      : "border-[var(--color-glass-line)]",
                  )}
                >
                  <span className="grid h-7 w-7 shrink-0 place-items-center rounded-lg bg-[color-mix(in_oklab,var(--color-ink)_7%,transparent)] font-mono text-[10px] font-semibold text-ink">
                    {l.name.split(" ").map((n) => n[0]).join("")}
                  </span>
                  <span className="min-w-0 flex-1">
                    <span className="block break-words text-[13px] font-semibold leading-snug text-ink">{l.company}</span>
                    <span className="block whitespace-normal break-words font-mono text-[10.5px] leading-snug text-muted">
                      {l.nextAction} · {l.due.toLowerCase()}
                    </span>
                  </span>
                  <span className="num max-w-[6rem] shrink-0 whitespace-nowrap text-right text-[11px] font-semibold text-ink sm:text-[12px]">{inr(l.value)}</span>
                </li>
              ))}
            </ul>

            <div className="mt-3 flex items-center gap-2 rounded-xl border border-[var(--color-glass-line)] px-3 py-2">
              <span className="relative flex h-2 w-2" aria-hidden>
                <span className="absolute inset-0 rounded-full bg-[var(--color-mint)]" />
                <span className="absolute -inset-1 rounded-full bg-[var(--color-mint)] opacity-30 animate-[breathe_2.4s_ease-in-out_infinite]" />
              </span>
              <p
                key={tick}
                className="min-w-0 flex-1 whitespace-normal break-words text-[12px] leading-snug text-muted transition-opacity duration-300"
              >
                <span className="font-mono text-ink">{feed.time}</span> · {feed.who}: {feed.what}
                <span className="ml-1 font-mono text-[11px] text-muted">({feed.lead})</span>
              </p>
            </div>
          </div>

          {/* right: pipeline + flow */}
          <div className="min-w-0 rounded-2xl border border-[var(--color-glass-line)] bg-[color-mix(in_oklab,var(--color-raise)_60%,transparent)] p-3 sm:p-3.5">
            <div className="flex flex-wrap items-center justify-between gap-x-2 gap-y-1">
              <p className="min-w-0 font-display text-[15px] font-semibold text-ink">Open pipeline</p>
              <span className="inline-flex shrink-0 items-center gap-1 font-mono text-[11px] text-[var(--color-mint)]">
                <TrendingUp className="h-3.5 w-3.5" aria-hidden /> +8.7%
              </span>
            </div>

            <svg viewBox="0 0 320 108" className="mt-3 h-[108px] w-full" role="img" aria-label="Sample pipeline flowing from new enquiry to negotiation">
              <defs>
                <linearGradient id="heroFlow" x1="0" x2="1">
                  <stop offset="0%" stopColor="var(--color-gold)" />
                  <stop offset="100%" stopColor="var(--color-accent)" />
                </linearGradient>
              </defs>
              <path
                d="M8 92 C 70 92, 78 24, 148 24 S 250 80, 312 14"
                fill="none"
                stroke="url(#heroFlow)"
                strokeWidth="2.5"
                strokeLinecap="round"
                strokeDasharray="5 9"
                className={reduce ? undefined : "animate-[dash_2.6s_linear_infinite]"}
              />
              {STAGE_W.map((s, i) => {
                const x = 12 + i * 62;
                const y = 96 - (i + 1) * 14;
                return (
                  <g key={s.name}>
                    <circle cx={x} cy={y} r="4.5" fill="var(--color-ink)" opacity="0.16" />
                    <circle cx={x} cy={y} r="3" fill="url(#heroFlow)" />
                  </g>
                );
              })}
              {!reduce ? (
                <circle cx="8" cy="92" r="2.6" fill="var(--color-gold)" opacity={0.9}>
                  <animate attributeName="cx" values="8;308" dur="6.06s" repeatCount="indefinite" />
                  <animate attributeName="cy" values="92;14" dur="6.06s" repeatCount="indefinite" />
                  <animate attributeName="opacity" values="0.2;1;0.2" dur="1.4s" repeatCount="indefinite" />
                </circle>
              ) : null}
            </svg>

            <ul className="mt-1 space-y-2">
              {PIPELINE.slice(0, 4).map((s, i) => (
                <li key={s.name} className="grid grid-cols-[auto_1fr_auto] items-center gap-2.5">
                  <span className="font-mono text-[10.5px] text-muted">{String(i + 1).padStart(2, "0")}</span>
                  <span className="relative h-1.5 overflow-hidden rounded-full bg-[color-mix(in_oklab,var(--color-ink)_9%,transparent)]">
                    <span
                      className="absolute inset-y-0 left-0 w-full origin-left rounded-full bg-[linear-gradient(90deg,var(--color-gold),var(--color-accent))]"
                      style={{ opacity: 1 - i * 0.16 }}
                    />
                  </span>
                  <span className="num whitespace-nowrap text-[11px] text-ink">
                    {s.count}
                    <span className="text-muted"> · {inr(s.value)}</span>
                  </span>
                </li>
              ))}
            </ul>

          </div>
        </div>

        <div className="grid grid-cols-3 gap-2 border-t border-[var(--color-glass-line)] px-3 py-3 sm:gap-4 sm:px-4">
          {[
            { icon: Users, label: "Worked", value: "96%" },
            { icon: CalendarClock, label: "On SLA", value: "88%" },
            { icon: CircleCheck, label: "Coded loss", value: "100%" },
          ].map((m) => (
            <div key={m.label} className="min-w-0">
              <span className="flex min-h-9 items-start gap-1 text-[10px] leading-tight text-muted sm:items-center sm:gap-1.5 sm:text-[11px]">
                <m.icon className="mt-0.5 h-3.5 w-3.5 shrink-0 sm:mt-0" aria-hidden />
                <span>{m.label}</span>
              </span>
              <span className="num mt-1 block text-[15px] font-semibold leading-none text-ink tabular-nums">{m.value}</span>
            </div>
          ))}
        </div>

        <div className="flex flex-wrap items-center gap-2 border-t border-[var(--color-glass-line)] px-4 py-2.5">
          <Badge tone="gold">Lead → won in one record</Badge>
          <Badge tone="neutral">Sample figures only</Badge>
          <span className="ml-auto font-mono text-[10.5px] text-muted">front-end preview</span>
        </div>
      </div>
    </div>
  );
}
