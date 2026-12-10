import { motion, useReducedMotion, useSpring, useTransform } from "framer-motion";
import { useEffect, useRef, useState, type ReactNode } from "react";
import { cn } from "@/utils/cn";

/* ---------- scroll reveal ---------- */

export function Reveal({
  children,
  delay = 0,
  y = 18,
  className,
  once = true,
}: {
  children: ReactNode;
  delay?: number;
  y?: number;
  className?: string;
  once?: boolean;
}) {
  const reduce = useReducedMotion();
  return (
    <motion.div
      className={className}
      initial={reduce ? undefined : { opacity: 0, y }}
      whileInView={reduce ? undefined : { opacity: 1, y: 0 }}
      viewport={{ once, margin: "-12% 0px -8% 0px" }}
      transition={{ duration: 0.7, delay, ease: [0.2, 0.7, 0.2, 1] }}
    >
      {children}
    </motion.div>
  );
}

export function RevealGroup({
  children,
  className,
  step = 0.07,
  list = false,
}: {
  children: ReactNode;
  className?: string;
  step?: number;
  list?: boolean;
}) {
  const reduce = useReducedMotion();
  const MotionTag = list ? motion.ul : motion.div;
  return (
    <MotionTag
      className={className}
      initial={reduce ? undefined : { opacity: 0 }}
      whileInView={reduce ? undefined : { opacity: 1 }}
      viewport={{ once: true, margin: "-10% 0px" }}
      transition={{ staggerChildren: step, delayChildren: 0.05 }}
    >
      {children}
    </MotionTag>
  );
}

export function Item({ children, className }: { children: ReactNode; className?: string }) {
  const reduce = useReducedMotion();
  // Self-sufficient reveal: relies on its own viewport trigger instead of
  // variant propagation, so it animates identically inside or outside a group.
  return (
    <motion.div
      className={className}
      initial={reduce ? undefined : { opacity: 0, y: 16 }}
      whileInView={reduce ? undefined : { opacity: 1, y: 0 }}
      viewport={{ once: true, margin: "-8% 0px" }}
      transition={reduce ? { duration: 0 } : { duration: 0.6, ease: [0.2, 0.7, 0.2, 1] }}
    >
      {children}
    </motion.div>
  );
}

/* ---------- animated number (reserved width = no layout shift) ---------- */

export function Counter({
  to,
  decimals = 0,
  prefix = "",
  suffix = "",
  duration: _duration = 1400,
  className,
}: {
  to: number;
  decimals?: number;
  prefix?: string;
  suffix?: string;
  duration?: number;
  className?: string;
}) {
  const formatted = `${prefix}${to.toLocaleString("en-IN", { minimumFractionDigits: decimals, maximumFractionDigits: decimals })}${suffix}`;

  return (
    <span className={cn("num", className)}>
      {formatted}
    </span>
  );
}

/* ---------- scramble-decode headline ---------- */

const GLYPHS = "ABCDEFGHIJKLMNOPQRSTUVWXYZ#%$&/*01";

export function Scramble({ text, className, speed = 34 }: { text: string; className?: string; speed?: number }) {
  const reduce = useReducedMotion();
  const [out, setOut] = useState(reduce ? text : "");

  useEffect(() => {
    if (reduce) {
      setOut(text);
      return;
    }
    let frame = 0;
    const total = text.length * 3 + 8;
    const id = window.setInterval(() => {
      frame += 1;
      const revealed = Math.floor(frame / 3);
      setOut(
        text
          .split("")
          .map((ch, i) => {
            if (ch === " ") return " ";
            if (i < revealed) return ch;
            return GLYPHS[Math.floor(Math.random() * GLYPHS.length)];
          })
          .join(""),
      );
      if (frame > total) {
        setOut(text);
        window.clearInterval(id);
      }
    }, speed);
    return () => window.clearInterval(id);
  }, [text, speed, reduce]);

  return (
    <span className={className} aria-label={text}>
      <span aria-hidden>{out || text}</span>
    </span>
  );
}

/* ---------- marquee ---------- */

export function Marquee({ items, className }: { items: string[]; className?: string }) {
  const reduce = useReducedMotion();
  const doubled = [...items, ...items];
  if (reduce) {
    return (
      <ul className={cn("flex flex-wrap justify-center gap-2", className)}>
        {items.map((i) => (
          <li key={i} className="rounded-full border border-[var(--color-line)] px-3 py-1.5 text-[13px] text-muted">
            {i}
          </li>
        ))}
      </ul>
    );
  }
  return (
    <div className={cn("mask-fade-x relative overflow-hidden", className)}>
      <ul className="flex w-max animate-[marquee_38s_linear_infinite] items-center gap-3 hover:[animation-play-state:paused]">
        {doubled.map((i, idx) => (
          <li
            key={`${i}-${idx}`}
            aria-hidden={idx >= items.length}
            className="flex items-center gap-3 rounded-full border border-[var(--color-line)] px-4 py-2 text-[13px] whitespace-nowrap text-muted transition-colors hover:border-[var(--color-gold)] hover:text-ink"
          >
            <span className="h-1.5 w-1.5 rounded-full bg-[var(--color-gold)]" aria-hidden />
            {i}
          </li>
        ))}
      </ul>
    </div>
  );
}

/* ---------- pointer-follow spotlight on a card ---------- */

export function Spotlight({ children, className }: { children: ReactNode; className?: string }) {
  const ref = useRef<HTMLDivElement>(null);
  const reduce = useReducedMotion();
  const x = useSpring(0, { stiffness: 220, damping: 26 });
  const y = useSpring(0, { stiffness: 220, damping: 26 });
  const px = useTransform(x, (v) => `${v}px`);
  const py = useTransform(y, (v) => `${v}px`);

  if (reduce) return <div className={className}>{children}</div>;

  return (
    <div
      ref={ref}
      className={cn("group relative", className)}
      onPointerMove={(e) => {
        const r = ref.current?.getBoundingClientRect();
        if (!r) return;
        x.set(e.clientX - r.left);
        y.set(e.clientY - r.top);
      }}
      onPointerLeave={() => {
        x.set(0);
        y.set(0);
      }}
    >
      {children}
      <motion.span
        aria-hidden
        style={{ left: px, top: py }}
        className="pointer-events-none absolute z-0 h-52 w-52 -translate-x-1/2 -translate-y-1/2 rounded-full bg-[radial-gradient(circle,color-mix(in_oklab,var(--color-gold)_38%,transparent),transparent_65%)] opacity-0 blur-2xl transition-opacity duration-500 group-hover:opacity-100"
      />
    </div>
  );
}
