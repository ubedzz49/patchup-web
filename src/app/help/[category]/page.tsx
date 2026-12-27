"use client";
// one page per kind of disagreement: what it looks like, how the panel helps, a story, a first step
import { use } from "react";
import Link from "next/link";
import { notFound } from "next/navigation";
import { motion } from "motion/react";
import { ArrowLeft, ArrowRight, Check, HeartHandshake, Sparkles } from "lucide-react";
import { Wordmark } from "@/components/brand";
import { ButtonLink } from "@/components/button-link";
import { LangToggle } from "@/components/shell";
import { CATEGORIES, tr } from "@/content/catalog";
import { DISPUTES } from "@/content/disputes";
import { useSession } from "@/lib/session";

export default function DisputePage({ params }: { params: Promise<{ category: string }> }) {
  const { category } = use(params);
  const { me, lang } = useSession();
  const d = DISPUTES[category];
  const cat = CATEGORIES.find((c) => c.id === category);
  if (!d || !cat) notFound();
  const start = me ? "/app/cases/new" : "/login?next=/app/cases/new";
  return (
    <div className="grain min-h-dvh">
      <header className="mx-auto flex h-16 max-w-5xl items-center gap-4 px-4">
        <Link href="/"><Wordmark /></Link>
        <div className="ml-auto"><LangToggle /></div>
      </header>
      <main className="mx-auto max-w-5xl px-4 pb-20">
        <Link href="/#types" className="inline-flex items-center gap-1 text-sm text-muted-foreground hover:text-foreground"><ArrowLeft className="size-4 rtl:rotate-180" /> All kinds of disagreements</Link>
        <motion.section initial={{ opacity: 0, y: 12 }} animate={{ opacity: 1, y: 0 }} className="mt-6 rounded-[2rem] bg-gradient-to-br from-accent via-card to-card p-8 md:p-12">
          <span className="rounded-full bg-background/70 px-3 py-1 text-xs font-medium text-primary">{tr(cat.label, lang)}</span>
          <h1 className="mt-4 max-w-3xl text-4xl font-semibold leading-tight md:text-5xl" data-testid="dispute-title">{d.title}</h1>
          <p className="mt-4 max-w-2xl text-lg leading-relaxed text-muted-foreground">{d.lead}</p>
          <div className="mt-8 flex flex-wrap gap-3">
            <ButtonLink href={start} size="lg" className="h-12 rounded-full px-6">Start a conversation <ArrowRight className="size-4 rtl:rotate-180" /></ButtonLink>
            <ButtonLink href="/#talk-first" variant="outline" size="lg" className="h-12 rounded-full px-6">Talk to us first</ButtonLink>
          </div>
        </motion.section>

        <div className="mt-10 grid gap-6 md:grid-cols-2">
          <section className="rounded-3xl border bg-card p-7">
            <h2 className="text-xl font-semibold">Does this sound familiar?</h2>
            <ul className="mt-4 space-y-3">
              {d.signs.map((s) => <li key={s} className="flex gap-3 text-sm"><span className="mt-1.5 size-2 shrink-0 rounded-full bg-gold" />{s}</li>)}
            </ul>
          </section>
          <section className="rounded-3xl border bg-card p-7">
            <h2 className="text-xl font-semibold">How your panel helps</h2>
            <ul className="mt-4 space-y-3">
              {d.howWeHelp.map((s) => <li key={s} className="flex gap-3 text-sm"><Check className="mt-0.5 size-4 shrink-0 text-emerald-600" />{s}</li>)}
            </ul>
          </section>
        </div>

        <section className="mt-6 rounded-3xl border-2 border-gold/40 bg-card p-7">
          <div className="flex items-center gap-2 text-sm font-semibold text-[#9a7420]"><Sparkles className="size-4" /> A story like yours</div>
          <p className="mt-3 text-lg font-medium">{d.example.who}</p>
          <p className="mt-1 text-muted-foreground">{d.example.what}</p>
          <p className="mt-3 flex gap-2 text-sm"><HeartHandshake className="size-4 shrink-0 text-gold" /> <span><span className="font-medium">After three sittings:</span> {d.example.after}</span></p>
          <p className="mt-3 text-xs text-muted-foreground">An illustration based on the kinds of situations families bring, with names changed.</p>
        </section>

        <section className="mt-6 rounded-3xl border bg-card p-7">
          <h2 className="text-xl font-semibold">Common situations</h2>
          <div className="mt-4 flex flex-wrap gap-2">
            {cat.subs.map((s) => <span key={s.id} className="rounded-full bg-muted px-3 py-1.5 text-sm">{tr(s.label, lang)}</span>)}
          </div>
          <p className="mt-5 text-sm text-muted-foreground">{d.scholarNote}</p>
        </section>
      </main>
    </div>
  );
}
