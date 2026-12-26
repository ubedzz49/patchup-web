"use client";
import { motion } from "motion/react";

const POT = "M38 14h44l-5 13c17 8 27 24 27 42 0 25-20 41-44 41S16 94 16 69c0-18 10-34 27-42z";

function Pot({ stage }: { stage: 0 | 1 | 2 }) {
  return (
    <svg viewBox="0 0 120 120" className="h-36 w-36 drop-shadow-sm">
      <defs>
        <linearGradient id={`clay${stage}`} x1="0" y1="0" x2="0" y2="1">
          <stop offset="0" stopColor={stage === 1 ? "#c98f78" : "#dc8a69"} />
          <stop offset="1" stopColor={stage === 1 ? "#9b6a58" : "#b2553a"} />
        </linearGradient>
        <linearGradient id="goldseam" x1="0" y1="0" x2="1" y2="1">
          <stop offset="0" stopColor="#ffe39a" />
          <stop offset="1" stopColor="#c9a24a" />
        </linearGradient>
        <filter id="glow">
          <feGaussianBlur stdDeviation="1.6" result="b" />
          <feMerge>
            <feMergeNode in="b" />
            <feMergeNode in="SourceGraphic" />
          </feMerge>
        </filter>
      </defs>
      <path d={POT} fill={`url(#clay${stage})`} />
      <path d="M38 14h44" stroke="#8f3f28" strokeWidth="3" strokeLinecap="round" />
      {stage === 0 && <motion.path d="M58 30l4 10-3 6" fill="none" stroke="#5a2a1a" strokeWidth="2" strokeLinecap="round" initial={{ pathLength: 0 }} whileInView={{ pathLength: 1 }} transition={{ duration: 1.2 }} />}
      {stage === 1 && (
        <motion.g fill="none" stroke="#4a2316" strokeWidth="2.2" strokeLinecap="round" strokeLinejoin="round" initial={{ opacity: 0 }} whileInView={{ opacity: 1 }} transition={{ duration: 0.8 }}>
          <path d="M58 30l4 10-6 9 8 12-5 14 6 16" />
          <path d="M56 49l-14 6-6 12" />
          <path d="M64 61l16 2 8 10" />
          <path d="M59 75l-12 12" />
        </motion.g>
      )}
      {stage === 2 && (
        <motion.g fill="none" stroke="url(#goldseam)" strokeWidth="3" strokeLinecap="round" strokeLinejoin="round" filter="url(#glow)" initial={{ pathLength: 0 }} whileInView={{ pathLength: 1 }} transition={{ duration: 1.8, ease: "easeInOut" }}>
          <motion.path d="M58 30l4 10-6 9 8 12-5 14 6 16" />
          <motion.path d="M56 49l-14 6-6 12" />
          <motion.path d="M64 61l16 2 8 10" />
        </motion.g>
      )}
    </svg>
  );
}

const STAGES = [
  { title: "A small crack", body: "A sharp word, a silence that lasts a little too long. Still easy to mend.", tone: "text-foreground" },
  { title: "It spreads", body: "Months pass. Pride grows. Family functions feel heavy. People pick sides.", tone: "text-muted-foreground" },
  { title: "Mended with gold", body: "In Japan, broken pots are repaired with gold. The repair becomes part of their beauty. So can yours.", tone: "text-foreground" },
];

export function StoryStrip() {
  return (
    <div className="grid gap-6 md:grid-cols-3" data-testid="story-strip">
      {STAGES.map((s, i) => (
        <motion.div
          key={s.title}
          initial={{ opacity: 0, y: 16 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true }}
          transition={{ delay: i * 0.15, duration: 0.6 }}
          className={`relative flex flex-col items-center rounded-3xl border p-6 text-center ${i === 2 ? "border-gold/50 bg-gradient-to-b from-accent to-card" : "bg-card"}`}
        >
          <span className="absolute left-5 top-4 font-heading text-4xl text-gold/40">{i + 1}</span>
          <Pot stage={i as 0 | 1 | 2} />
          <h3 className={`mt-3 text-xl font-semibold ${s.tone}`}>{s.title}</h3>
          <p className="mt-2 text-sm leading-relaxed text-muted-foreground">{s.body}</p>
        </motion.div>
      ))}
    </div>
  );
}
