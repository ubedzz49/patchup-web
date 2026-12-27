"use client";
import { useEffect, useState } from "react";
import { AnimatePresence, motion } from "motion/react";
import { Quote as QuoteIcon } from "lucide-react";
import { quotesFor } from "@/content/quotes";
import { cn } from "@/lib/utils";

// one line at a time from the viewer's own faith (or humanity), changing gently
export function QuoteCard({ religion, className, intervalMs = 12000 }: { religion?: string | null; className?: string; intervalMs?: number }) {
  const list = quotesFor(religion);
  const [i, setI] = useState(0);
  useEffect(() => {
    setI(Math.floor(Math.random() * list.length));
    const t = setInterval(() => setI((x) => (x + 1) % list.length), intervalMs);
    return () => clearInterval(t);
  }, [list.length, intervalMs]);
  const q = list[i % list.length];
  return (
    <div className={cn("relative overflow-hidden rounded-2xl border bg-card/80 p-6 shadow-sm", className)} data-testid="quote-card">
      <QuoteIcon className="absolute -right-2 -top-2 size-20 text-gold/15" />
      <AnimatePresence mode="wait">
        <motion.figure key={q.ref + i} initial={{ opacity: 0, y: 6 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0, y: -6 }} transition={{ duration: 0.5 }}>
          {q.original && (
            <p dir={q.dir} className={cn("mb-2 text-lg leading-relaxed text-foreground/80", q.dir === "rtl" ? "text-right font-serif text-xl" : "italic")}>
              {q.original}
            </p>
          )}
          <blockquote dir="ltr" className="font-heading text-lg leading-snug">“{q.meaning}”</blockquote>
          <figcaption className="mt-3 text-sm font-medium text-primary">{q.ref}</figcaption>
        </motion.figure>
      </AnimatePresence>
    </div>
  );
}
