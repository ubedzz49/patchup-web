"use client";
import { WhatsAppToggle } from "@/components/reach";
import Link from "next/link";
import { useQuery } from "@tanstack/react-query";
import { motion } from "motion/react";
import { ArrowRight, CalendarClock, Plus, Sprout } from "lucide-react";
import { ButtonLink } from "@/components/button-link";
import { QuoteCard } from "@/components/quote-card";
import { CaseStatus } from "@/components/status";
import { Skeleton } from "@/components/ui/skeleton";
import { catLabel } from "@/content/catalog";
import { api } from "@/lib/api";
import { day, daysLeft, when } from "@/lib/format";
import { useSession } from "@/lib/session";
import { CaseCode } from "@/components/case-code";
import { KintsugiSeam, Stagger, StaggerItem } from "@/components/motion";

export default function UserHome() {
  const { me, t, lang } = useSession();
  const q = useQuery({ queryKey: ["cases"], queryFn: () => api<{ cases: any[] }>("/cases"), refetchInterval: 20000 });
  const cases = q.data?.cases ?? [];
  const first = me?.name?.split(" ")[0];

  return (
    <div className="space-y-10">
      <div className="grid gap-6 md:grid-cols-[1.3fr_1fr]">
        <motion.div initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }} className="relative overflow-hidden rounded-3xl bg-gradient-to-br from-primary to-[#a94f33] p-8 text-primary-foreground shadow-lg shadow-primary/20">
          <div aria-hidden className="aurora-blob -right-16 -top-20 size-64 bg-white/10" />
          <div aria-hidden className="aurora-blob aurora-delay -bottom-24 left-10 size-64 bg-[#f6dd8f]/20" />
          <motion.div aria-hidden className="absolute -bottom-6 -right-4" animate={{ rotate: [0, 4, 0] }} transition={{ duration: 8, repeat: Infinity, ease: "easeInOut" }}><Sprout className="size-40 text-white/10" /></motion.div>
          <h1 className="relative text-3xl font-semibold">{t("hello")}, <span className="font-display italic">{first}</span> 🌿</h1>
          <KintsugiSeam className="relative -ml-2 mt-1 w-56" delay={0.4} />
          <p className="relative mt-2 max-w-md text-primary-foreground/85">{t("homeLead")}</p>
          <ButtonLink href="/app/cases/new" variant="secondary" size="lg" className="relative mt-6 h-11 rounded-full px-5 shadow-md transition hover:scale-[1.03]" data-testid="new-case">
            <Plus className="size-4" /> {t("startCase")}
          </ButtonLink>
        </motion.div>
        <QuoteCard religion={me?.religion} />
      </div>

      <section>
        <h2 className="mb-4 text-2xl font-semibold">{t("myCases")}</h2>
        {q.isLoading && <Skeleton className="h-28 w-full rounded-2xl" />}
        {!q.isLoading && cases.length === 0 && (
          <div className="rounded-3xl border border-dashed bg-card p-10 text-center">
            <p className="mx-auto max-w-md text-muted-foreground">{t("noCases")}</p>
          </div>
        )}
        <Stagger className="grid gap-4 md:grid-cols-2">
          {cases.map((c) => {
            const pct = c.total ? Math.round((c.done / c.total) * 100) : 0;
            const left = daysLeft(c.deadline_at);
            return (
              <StaggerItem key={c.id}>
              <Link href={`/app/cases/${c.id}`} className="lift group block rounded-3xl border bg-card p-6" data-testid="case-card">
                <div className="flex items-start justify-between gap-3">
                  <div>
                    <div className="text-xs font-medium uppercase tracking-wide text-primary">{catLabel(c.category, lang)}</div>
                    <h3 className="mt-1 text-lg font-semibold">{c.display_name ?? c.title}</h3>
                    <div className="mt-1 flex items-center gap-2 text-xs text-muted-foreground"><CaseCode code={c.code} /><span className="truncate">{c.title}</span></div>
                  </div>
                  <CaseStatus status={c.status} outcome={c.outcome} />
                </div>
                {c.status === "active" && (
                  <>
                    <div className="mt-5 h-2 overflow-hidden rounded-full bg-muted">
                      <motion.div className="h-full rounded-full bg-gradient-to-r from-primary to-gold" initial={{ width: 0 }} animate={{ width: `${pct}%` }} transition={{ duration: 1.1, ease: [0.22, 1, 0.36, 1] }} />
                    </div>
                    <div className="mt-2 flex justify-between text-xs text-muted-foreground">
                      <span>{c.done} of {c.total} sittings done</span>
                      {left !== null && <span>{left} days left</span>}
                    </div>
                  </>
                )}
                {c.status === "awaiting_panel" && <p className="mt-4 text-sm text-muted-foreground">{t("waitingPanel")}</p>}
                <div className="mt-4 flex items-center justify-between text-sm">
                  <span className="inline-flex items-center gap-1.5 text-muted-foreground">
                    <CalendarClock className="size-4" /> {c.next_at ? `${t("nextSitting")}: ${when(c.next_at)}` : `Started ${day(c.created_at)}`}
                  </span>
                  <ArrowRight className="size-4 text-primary transition group-hover:translate-x-1" />
                </div>
              </Link>
              </StaggerItem>
            );
          })}
        </Stagger>
      </section>
      <WhatsAppToggle source="/whatsapp" />
    </div>
  );
}
