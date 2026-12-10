import { Link } from "react-router-dom";
import { ArrowRight, ChevronRight } from "lucide-react";
import type { ComponentProps, ReactNode } from "react";
import type { LucideIcon } from "lucide-react";
import { cn } from "@/utils/cn";

/* ---------------- layout atoms ---------------- */

export function Container({ className, children }: { className?: string; children: ReactNode }) {
  return <div className={cn("mx-auto w-full max-w-[1280px] px-4 sm:px-6 md:px-8 lg:px-10", className)}>{children}</div>;
}

export function Section({
  id,
  className,
  children,
  bleed,
}: {
  id?: string;
  className?: string;
  children: ReactNode;
  bleed?: boolean;
}) {
  return (
    <section id={id} className={cn("relative py-16 sm:py-20 lg:py-24", className)}>
      {bleed ? children : <Container>{children}</Container>}
    </section>
  );
}

export function Eyebrow({ children, className }: { children: ReactNode; className?: string }) {
  return (
    <span
      className={cn(
        "inline-flex items-center gap-2 font-mono text-[11px] font-semibold tracking-[0.22em] text-muted uppercase",
        className,
      )}
    >
      <span aria-hidden className="h-px w-7 bg-[var(--color-gold)]" />
      {children}
    </span>
  );
}

export function SectionHeading({
  eyebrow,
  title,
  lead,
  align = "left",
  className,
  as: Tag = "h2",
}: {
  eyebrow?: string;
  title: ReactNode;
  lead?: ReactNode;
  align?: "left" | "center";
  className?: string;
  as?: "h1" | "h2" | "h3";
}) {
  return (
    <div className={cn(align === "center" ? "mx-auto max-w-2xl text-center" : "max-w-3xl", className)}>
      {eyebrow ? <Eyebrow className="mb-4">{eyebrow}</Eyebrow> : null}
      <Tag
        className={cn(
          "font-display text-[clamp(1.85rem,4.2vw,3rem)] leading-[1.05] font-bold text-ink",
          Tag === "h1" && "text-[clamp(2.35rem,7vw,4.6rem)]",
        )}
      >
        {title}
      </Tag>
      {lead ? (
        <p className={cn("mt-4 text-[1.02rem] leading-relaxed text-muted sm:text-[1.1rem]", align === "center" && "mx-auto")}>
          {lead}
        </p>
      ) : null}
    </div>
  );
}

/* ---------------- buttons + links ---------------- */

type Variant = "gold" | "ink" | "outline" | "ghost" | "glass";
const VARIANTS: Record<Variant, string> = {
  gold: "bg-[var(--color-gold)] text-[#141207] hover:brightness-105 shadow-[0_10px_36px_-18px_var(--color-gold)]",
  ink: "bg-ink text-paper hover:opacity-90",
  outline: "border border-[var(--color-line)] bg-transparent text-ink hover:border-[var(--color-gold)] hover:bg-[color-mix(in_oklab,var(--color-gold)_9%,transparent)]",
  ghost: "text-ink hover:bg-[color-mix(in_oklab,var(--color-ink)_6%,transparent)]",
  glass: "glass text-ink hover:border-[var(--color-gold)]",
};

export function btn(variant: Variant = "gold", size: "sm" | "md" | "lg" = "md", extra?: string) {
  return cn(
    "group relative inline-flex items-center justify-center gap-2 rounded-full font-semibold tracking-tight transition-all duration-300 active:translate-y-px disabled:cursor-not-allowed disabled:opacity-55",
    size === "sm" && "px-4 py-2 text-[13px]",
    size === "md" && "px-5 py-2.5 text-[14.5px]",
    size === "lg" && "px-7 py-3.5 text-[15.5px]",
    VARIANTS[variant],
    extra,
  );
}

export function Button({
  variant = "gold",
  size = "md",
  className,
  children,
  ...rest
}: ComponentProps<"button"> & { variant?: Variant; size?: "sm" | "md" | "lg" }) {
  return (
    <button className={btn(variant, size, className)} {...rest}>
      {children}
    </button>
  );
}

export function LinkButton({
  to,
  variant = "gold",
  size = "md",
  className,
  children,
  withArrow,
  onClick,
}: {
  to: string;
  variant?: Variant;
  size?: "sm" | "md" | "lg";
  className?: string;
  children: ReactNode;
  withArrow?: boolean;
  onClick?: () => void;
}) {
  return (
    <Link to={to} onClick={onClick} className={btn(variant, size, cn("sheen overflow-hidden", className))}>
      <span className="relative z-10 flex items-center gap-2">
        {children}
        {withArrow ? (
          <ArrowRight className="h-4 w-4 transition-transform duration-300 group-hover:translate-x-1" aria-hidden />
        ) : null}
      </span>
    </Link>
  );
}

export function TextLink({ to, children, className }: { to: string; children: ReactNode; className?: string }) {
  return (
    <Link
      to={to}
      className={cn(
        "group inline-flex items-center gap-1.5 font-semibold text-ink underline decoration-[var(--color-gold)] decoration-2 underline-offset-4 transition-colors hover:text-[var(--color-gold-deep)] dark:hover:text-[var(--color-gold)]",
        className,
      )}
    >
      {children}
      <ChevronRight className="h-4 w-4 transition-transform duration-300 group-hover:translate-x-0.5" aria-hidden />
    </Link>
  );
}

/* ---------------- surfaces ---------------- */

export function Card({
  className,
  children,
  interactive = true,
  glass = true,
  as: Tag = "div",
}: {
  className?: string;
  children: ReactNode;
  interactive?: boolean;
  glass?: boolean;
  as?: "div" | "li" | "article";
}) {
  return (
    <Tag
      className={cn(
        "relative rounded-[18px] p-5 transition-all duration-500",
        glass ? "glass" : "bg-raise border border-[var(--color-line)]",
        interactive && "lift hover:border-[color-mix(in_oklab,var(--color-gold)_45%,transparent)]",
        className,
      )}
    >
      {children}
    </Tag>
  );
}

export function Badge({
  children,
  tone = "neutral",
  className,
}: {
  children: ReactNode;
  tone?: "neutral" | "gold" | "violet" | "mint" | "rose" | "blue";
  className?: string;
}) {
  const tones = {
    neutral: "border-[var(--color-line)] text-muted",
    gold: "border-[color-mix(in_oklab,var(--color-gold)_50%,transparent)] text-[var(--color-gold-deep)] dark:text-[var(--color-gold)] bg-[color-mix(in_oklab,var(--color-gold)_12%,transparent)]",
    violet:
      "border-[color-mix(in_oklab,var(--color-violet)_45%,transparent)] text-[var(--color-violet)] bg-[color-mix(in_oklab,var(--color-violet)_12%,transparent)]",
    blue: "border-[color-mix(in_oklab,var(--color-blue)_45%,transparent)] text-[var(--color-blue)] bg-[color-mix(in_oklab,var(--color-blue)_12%,transparent)]",
    mint: "border-[color-mix(in_oklab,var(--color-mint)_45%,transparent)] text-[var(--color-mint)] bg-[color-mix(in_oklab,var(--color-mint)_12%,transparent)]",
    rose: "border-[color-mix(in_oklab,var(--color-rose)_45%,transparent)] text-[var(--color-rose)] bg-[color-mix(in_oklab,var(--color-rose)_12%,transparent)]",
  } as const;
  return (
    <span
      className={cn(
        "inline-flex items-center gap-1.5 rounded-full border px-2.5 py-1 font-mono text-[10.5px] font-semibold tracking-[0.1em] uppercase",
        tones[tone],
        className,
      )}
    >
      {children}
    </span>
  );
}

/** Always shown next to invented metrics so sample data can never be mistaken for results. */
export function SampleTag({ className }: { className?: string }) {
  return (
    <span
      className={cn(
        "inline-flex items-center gap-1.5 rounded-full border border-dashed border-[color-mix(in_oklab,var(--color-gold)_55%,transparent)] bg-[color-mix(in_oklab,var(--color-gold)_10%,transparent)] px-2.5 py-1 font-mono text-[10px] font-semibold tracking-[0.14em] text-[var(--color-gold-deep)] uppercase dark:text-[var(--color-gold)]",
        className,
      )}
      title="These figures are invented for the product preview — not customer results."
    >
      <span aria-hidden className="inline-block h-1.5 w-1.5 rounded-full bg-[var(--color-gold)] animate-[breathe_3s_ease-in-out_infinite]" />
      Sample data
    </span>
  );
}

export function IconBadge({
  icon,
  className,
}: {
  icon: LucideIcon;
  className?: string;
}) {
  const Icon = icon;
  return (
    <span
      className={cn(
        "inline-flex h-10 w-10 shrink-0 items-center justify-center rounded-[12px] border border-[var(--color-glass-line)] bg-[color-mix(in_oklab,var(--color-gold)_14%,transparent)] text-[var(--color-ink)] transition-transform duration-500 group-hover:-rotate-6 group-hover:scale-[1.06]",
        className,
      )}
    >
      <Icon className="h-[18px] w-[18px]" aria-hidden strokeWidth={1.9} />
    </span>
  );
}

export function Divider({ className }: { className?: string }) {
  return <div className={cn("h-px w-full bg-[var(--color-line)]", className)} aria-hidden />;
}

export function Breadcrumbs({ items, className }: { items: { label: string; to: string }[]; className?: string }) {
  return (
    <nav aria-label="Breadcrumb" className={cn("mb-6", className)}>
      <ol className="flex flex-wrap items-center gap-1.5 font-mono text-[11px] tracking-wide text-muted uppercase">
        {items.map((it, i) => (
          <li key={it.to} className="flex items-center gap-1.5">
            {i > 0 ? <ChevronRight className="h-3 w-3 opacity-60" aria-hidden /> : null}
            {i === items.length - 1 ? (
              <span aria-current="page" className="text-ink">
                {it.label}
              </span>
            ) : (
              <Link to={it.to} className="transition-colors hover:text-[var(--color-gold-deep)] dark:hover:text-[var(--color-gold)]">
                {it.label}
              </Link>
            )}
          </li>
        ))}
      </ol>
    </nav>
  );
}
