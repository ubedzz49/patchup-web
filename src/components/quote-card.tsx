"use client";
import { useEffect, useState } from "react";
import { AnimatePresence, motion } from "motion/react";
import { quotesFor, type Quote } from "@/content/quotes";
import { cn } from "@/lib/utils";

const EASE = [0.22, 1, 0.36, 1] as const;

// the source line in its own script: Arabic in Amiri, Sanskrit in Tiro, romanised Gurbani in italics
export function QuoteOriginal({ q, className }: { q: Quote; className?: string }) {
  if (!q.original) return null;
  const deva = /[\u0900-\u097F]/.test(q.original);
  return (
    <p
      dir={q.dir}
      lang={q.dir === "rtl" ? "ar" : deva ? "sa" : undefined}
      className={cn(
        "leading-loose text-foreground/85",
        q.dir === "rtl" ? "font-arabic text-right text-2xl md:text-[1.7rem]" : deva ? "font-sanskrit text-xl" : "font-display text-xl italic",
        className,
      )}
    >
      {q.original}
    </p>
  );
}

// one line at a time from the viewer's own faith (or humanity): the source text writes itself in,
// the meaning follows in a display serif, a gold rule and the reference close it
export function QuoteCard({ religion, className, intervalMs = 12000 }: { religion?: string | null; className?: string; intervalMs?: number }) {
  const list = quotesFor(religion);
  const [i, setI] = useState(0);
  useEffect(() => {
    setI(Math.floor(Math.random() * list.length));
    const t = setInterval(() => setI((x) => (x + 1) % list.length), intervalMs);
    return () => clearInterval(t);
  }, [list.length, intervalMs]);
  const idx = i % list.length;
  const q = list[idx];
  const words = q.meaning.split(" ");
  return (
    <div className={cn("ring-glow relative overflow-hidden rounded-3xl border bg-gradient-to-br from-card via-card to-accent/60 p-6 shadow-sm md:p-7", className)} data-testid="quote-card">
      <span aria-hidden className="font-display pointer-events-none absolute -right-1 -top-10 select-none text-[9rem] leading-none text-gold/20">&rdquo;</span>
      <svg aria-hidden viewBox="0 0 120 120" className="pointer-events-none absolute -bottom-10 -left-10 size-40 text-gold/10">
        <g fill="none" stroke="currentColor" strokeWidth="1">
          {Array.from({ length: 8 }).map((_, k) => <rect key={k} x="30" y="30" width="60" height="60" transform={`rotate(${k * 11.25} 60 60)`} />)}
        </g>
      </svg>
      <AnimatePresence mode="wait">
        <motion.figure key={q.ref + idx} className="relative" initial="hidden" animate="show" exit={{ opacity: 0, y: -8, filter: "blur(4px)", transition: { duration: 0.35 } }}>
          {q.original && (
            <motion.div variants={{ hidden: { opacity: 0, clipPath: q.dir === "rtl" ? "inset(0 0 0 100%)" : "inset(0 100% 0 0)" }, show: { opacity: 1, clipPath: "inset(0 0% 0 0%)", transition: { duration: 1.1, ease: EASE } } }}>
              <QuoteOriginal q={q} className="mb-3" />
            </motion.div>
          )}
          <blockquote dir="ltr" className="font-display text-[1.45rem] font-medium italic leading-snug text-foreground md:text-2xl">
            {words.map((w, k) => (
              <motion.span key={k} className="inline-block" variants={{ hidden: { opacity: 0, y: 6, filter: "blur(6px)" }, show: { opacity: 1, y: 0, filter: "blur(0px)", transition: { delay: (q.original ? 0.6 : 0.1) + k * 0.035, duration: 0.5 } } }}>
                {k === 0 ? "\u201c" : ""}
                {w}
                {k === words.length - 1 ? "\u201d" : "\u00a0"}
              </motion.span>
            ))}
          </blockquote>
          <motion.figcaption className="mt-4 flex items-center gap-3" variants={{ hidden: { opacity: 0 }, show: { opacity: 1, transition: { delay: 0.9, duration: 0.6 } } }}>
            <motion.span className="h-px w-10 bg-gradient-to-r from-gold to-transparent" variants={{ hidden: { scaleX: 0 }, show: { scaleX: 1, transition: { delay: 1, duration: 0.7 } } }} style={{ originX: 0 }} />
            <span className="text-xs font-semibold uppercase tracking-[0.18em] text-primary">{q.ref}</span>
          </motion.figcaption>
        </motion.figure>
      </AnimatePresence>
      <div className="relative mt-5 flex items-center gap-1.5">
        {list.map((_, k) => (
          <button key={k} type="button" aria-label={`Quote ${k + 1}`} onClick={() => setI(k)} className={cn("h-1 rounded-full transition-all", k === idx ? "w-6 bg-primary" : "w-1.5 bg-primary/25 hover:bg-primary/50")} />
        ))}
        <motion.span key={idx} aria-hidden className="ml-auto h-0.5 w-16 origin-left rounded-full bg-gold/60" initial={{ scaleX: 0 }} animate={{ scaleX: 1 }} transition={{ duration: intervalMs / 1000, ease: "linear" }} />
      </div>
    </div>
  );
}
