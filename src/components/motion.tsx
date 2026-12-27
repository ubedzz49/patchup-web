"use client";
// v8 motion kit: small, calm building blocks used across pages. Everything respects the
// reduced-motion setting through <MotionConfig reducedMotion="user"> in providers
import { useEffect, useRef, useState } from "react";
import { animate, motion, useInView, useMotionValue, useReducedMotion, useTransform, type Variants } from "motion/react";
import { cn } from "@/lib/utils";

const EASE = [0.22, 1, 0.36, 1] as const;

// fades and lifts in once, when scrolled into view
export function Reveal({ children, className, delay = 0, y = 18 }: { children: React.ReactNode; className?: string; delay?: number; y?: number }) {
  return (
    <motion.div className={className} initial={{ opacity: 0, y }} whileInView={{ opacity: 1, y: 0 }} viewport={{ once: true, margin: "-60px" }} transition={{ duration: 0.7, delay, ease: EASE }}>
      {children}
    </motion.div>
  );
}

// children appear one after another
const parent: Variants = { hidden: {}, show: { transition: { staggerChildren: 0.08 } } };
const child: Variants = { hidden: { opacity: 0, y: 16 }, show: { opacity: 1, y: 0, transition: { duration: 0.6, ease: EASE } } };
export function Stagger({ children, className }: { children: React.ReactNode; className?: string }) {
  return (
    <motion.div className={className} variants={parent} initial="hidden" whileInView="show" viewport={{ once: true, margin: "-60px" }}>
      {children}
    </motion.div>
  );
}
export function StaggerItem({ children, className }: { children: React.ReactNode; className?: string }) {
  return (
    <motion.div className={className} variants={child}>
      {children}
    </motion.div>
  );
}

// a line that rises word by word; words wrapped in *stars* get the gold shimmer
export function WordReveal({ text, className, delay = 0, gold = false }: { text: string; className?: string; delay?: number; gold?: boolean }) {
  const words = text.split(/\s+/);
  return (
    <span className={className}>
      {words.map((w, i) => {
        const shine = gold || /^\*.*\*[.,!?]?$/.test(w);
        const word = w.replace(/\*/g, "");
        return (
          <span key={i} className="inline-block overflow-hidden pb-[0.12em] align-bottom">
            <motion.span className={cn("inline-block", shine && "text-gold-shimmer")} initial={{ y: "110%", opacity: 0 }} animate={{ y: 0, opacity: 1 }} transition={{ duration: 0.8, delay: delay + i * 0.06, ease: EASE }}>
              {word}
              {i < words.length - 1 ? "\u00a0" : ""}
            </motion.span>
          </span>
        );
      })}
    </span>
  );
}

// counts up to a number once it scrolls into view
export function CountUp({ to, prefix = "", suffix = "", className }: { to: number; prefix?: string; suffix?: string; className?: string }) {
  const ref = useRef<HTMLSpanElement>(null);
  const inView = useInView(ref, { once: true });
  const reduce = useReducedMotion();
  const mv = useMotionValue(0);
  const shown = useTransform(mv, (v) => `${prefix}${Math.round(v).toLocaleString("en-IN")}${suffix}`);
  const [text, setText] = useState(`${prefix}0${suffix}`);
  useEffect(() => shown.on("change", setText), [shown]);
  useEffect(() => {
    if (!inView) return;
    if (reduce) return void mv.set(to);
    const c = animate(mv, to, { duration: 1.6, ease: EASE });
    return () => c.stop();
  }, [inView, to, mv, reduce]);
  return <span ref={ref} className={className}>{text}</span>;
}

// the brand's kintsugi seam: a gold crack that draws itself, used as a divider and in the hero
export function KintsugiSeam({ className, delay = 0.3 }: { className?: string; delay?: number }) {
  return (
    <svg viewBox="0 0 400 40" className={cn("h-6 w-64", className)} fill="none" aria-hidden>
      <defs>
        <linearGradient id="seam-gold" x1="0" x2="1">
          <stop offset="0" stopColor="#c9a24a" stopOpacity="0" />
          <stop offset="0.2" stopColor="#e9c46a" />
          <stop offset="0.5" stopColor="#f6dd8f" />
          <stop offset="0.8" stopColor="#c9a24a" />
          <stop offset="1" stopColor="#c9a24a" stopOpacity="0" />
        </linearGradient>
      </defs>
      <motion.path
        d="M2 22 L60 18 L84 26 L130 14 L170 24 L205 12 L240 22 L282 16 L318 26 L352 18 L398 21"
        stroke="url(#seam-gold)"
        strokeWidth="2.4"
        strokeLinecap="round"
        strokeLinejoin="round"
        initial={{ pathLength: 0, opacity: 0 }}
        whileInView={{ pathLength: 1, opacity: 1 }}
        viewport={{ once: true }}
        transition={{ duration: 1.6, delay, ease: "easeInOut" }}
      />
    </svg>
  );
}

// slow drifting colour behind a hero
export function Aurora({ className }: { className?: string }) {
  return (
    <div aria-hidden className={cn("pointer-events-none absolute inset-0 overflow-hidden", className)}>
      <div className="aurora-blob left-[-10rem] top-[-12rem] size-[36rem] bg-primary/15" />
      <div className="aurora-blob aurora-delay right-[-8rem] top-[6rem] size-[30rem] bg-gold/20" />
      <div className="aurora-blob aurora-delay-2 bottom-[-14rem] left-[30%] size-[28rem] bg-[#e3b59a]/25" />
    </div>
  );
}

// a card that floats gently
export function Float({ children, className, amplitude = 8, duration = 6 }: { children: React.ReactNode; className?: string; amplitude?: number; duration?: number }) {
  return (
    <motion.div className={className} animate={{ y: [0, -amplitude, 0] }} transition={{ duration, repeat: Infinity, ease: "easeInOut" }}>
      {children}
    </motion.div>
  );
}
