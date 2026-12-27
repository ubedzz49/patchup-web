"use client";
import Link from "next/link";
import { useQuery } from "@tanstack/react-query";
import { motion } from "motion/react";
import { AlertCircle, ArrowRight, BadgeCheck, CalendarClock, Clock3, IndianRupee, Mail, NotebookPen } from "lucide-react";
import { ButtonLink } from "@/components/button-link";
import { QuoteCard } from "@/components/quote-card";
import { SuccessBar } from "@/components/success-bar";
import { CaseStatus } from "@/components/status";
import { catLabel } from "@/content/catalog";
import { api } from "@/lib/api";
import { rupees, when } from "@/lib/format";
import { useSession } from "@/lib/session";
import { CaseCode } from "@/components/case-code";
import { VerifyCallExpert, type VerifySummary } from "@/components/verify-call";

export default function ExpertHome() {
  const { me, t, lang } = useSession();
  const prof = useQuery({ queryKey: ["expert-me"], queryFn: () => api<{ expert: any; documents: any[]; verifyCall: VerifySummary }>("/experts/me"), refetchInterval: (q) => (q.state.data?.expert.verification === "pending" ? 30_000 : false) });
  const cases = useQuery({ queryKey: ["cases"], queryFn: () => api<{ cases: any[] }>("/cases"), refetchInterval: 15000 });
  const pay = useQuery({ queryKey: ["payouts"], queryFn: () => api<{ payouts: any[]; totalEarnedPaise: number; onHoldPaise: number }>("/payouts/me") });
  const e = prof.data?.expert;
  const list = cases.data?.cases ?? [];
  const invites = list.filter((c) => c.my_status === "invited" && c.status === "awaiting_panel");
  const active = list.filter((c) => c.my_status === "accepted" && c.status !== "closed");
  const closed = list.filter((c) => c.status === "closed");

  return (
    <div className="space-y-8">
      <div className="grid gap-6 md:grid-cols-[1.3fr_1fr]">
        <motion.div initial={{ opacity: 0, y: 8 }} animate={{ opacity: 1, y: 0 }} className="relative overflow-hidden rounded-3xl bg-gradient-to-br from-primary to-[color-mix(in_oklch,var(--primary),black_25%)] p-8 text-primary-foreground shadow-lg">
          <div aria-hidden className="aurora-blob -right-16 -top-20 size-64 bg-white/10" />
          <div aria-hidden className="aurora-blob aurora-delay -bottom-24 left-10 size-56 bg-white/10" />
          <p className="relative text-sm text-primary-foreground/75">{me?.role === "scholar" ? "Scholar" : "Psychologist"} dashboard</p>
          <h1 className="relative mt-1 text-3xl font-semibold">{t("hello")}, <span className="font-display italic">{me?.name?.split(" ")[0]}</span></h1>
          <p className="relative mt-2 max-w-md text-primary-foreground/85">Today you may help two people find their way back to each other.</p>
          {e && e.verification === "approved" && <span className="relative mt-4 inline-flex items-center gap-1.5 rounded-full bg-white/15 px-3 py-1 text-xs font-medium"><BadgeCheck className="size-3.5" /> Verified · visible to families</span>}
        </motion.div>
        <QuoteCard religion={me?.religion} />
      </div>

      {e && e.verification !== "approved" && (
        <div className="flex flex-col gap-4 rounded-3xl border-2 border-amber-300/70 bg-amber-50 p-6 sm:flex-row sm:flex-wrap sm:items-center" data-testid="verification-banner">
          {e.verification === "pending" ? <Clock3 className="size-8 shrink-0 text-amber-700" /> : <AlertCircle className="size-8 shrink-0 text-amber-700" />}
          <div className="flex-1">
            <div className="font-semibold text-amber-950">
              {e.verification === "draft" ? "Complete your profile to be listed" : e.verification === "pending" ? "Your profile is under review" : "Your profile needs a change"}
            </div>
            <p className="text-sm text-amber-900/80">{e.verification === "rejected" ? prof.data?.expert.rejectionReason : e.verification === "pending" ? t("expertPending") : "Add your qualifications, languages, the kinds of cases you help with, and your rate."}</p>
          </div>
          {e.verification !== "pending" && <ButtonLink href="/expert/profile">Open profile</ButtonLink>}
          {e.verification === "pending" && prof.data?.verifyCall && (
            <div className="w-full sm:basis-full"><VerifyCallExpert summary={prof.data.verifyCall} onChange={() => prof.refetch()} /></div>
          )}
        </div>
      )}

      <div className="grid gap-4 sm:grid-cols-3">
        <div className="rounded-3xl border bg-card p-5">
          <div className="text-sm text-muted-foreground">Your record</div>
          {e && <SuccessBar className="mt-3" resolved={e.stats.resolved} closed={e.stats.closed} />}
          <div className="mt-2 text-xs text-muted-foreground">{e?.stats.casesTaken ?? 0} cases taken · {e?.freeCasesLeft ? `${e.freeCasesLeft} free case(s) left` : "charging your rate"}</div>
        </div>
        <div className="rounded-3xl border bg-card p-5">
          <div className="flex items-center gap-1.5 text-sm text-muted-foreground"><IndianRupee className="size-4" /> {t("earnings")}</div>
          <div className="mt-2 font-heading text-3xl font-semibold" data-testid="earned">{rupees(pay.data?.totalEarnedPaise)}</div>
          <div className="text-xs text-muted-foreground">{rupees(pay.data?.onHoldPaise)} on hold until cases close · after Patch Up&apos;s 20%</div>
        </div>
        <div className="rounded-3xl border bg-card p-5">
          <div className="flex items-center gap-1.5 text-sm text-muted-foreground"><NotebookPen className="size-4" /> A gentle reminder</div>
          <p className="mt-2 text-sm">Read the chat before each sitting, end with small homework for each person, and ask about it next time.</p>
        </div>
      </div>

      {invites.length > 0 && (
        <section>
          <h2 className="mb-3 flex items-center gap-2 text-xl font-semibold"><Mail className="size-5 text-primary" /> {t("invitations")}</h2>
          <div className="grid gap-3 md:grid-cols-2">
            {invites.map((c) => (
              <Link key={c.id} href={`/expert/cases/${c.id}`} className="group flex items-center justify-between rounded-2xl border-2 border-primary/25 bg-card p-5 transition hover:shadow-md" data-testid="invite-card">
                <div>
                  <div className="text-xs font-medium uppercase tracking-wide text-primary">{catLabel(c.category, lang)}</div>
                  <div className="mt-1 font-semibold">{c.display_name ?? c.title}</div>
                  <div className="mt-0.5"><CaseCode code={c.code} /></div>
                  <div className="mt-1 text-xs text-muted-foreground">{c.is_free ? "One of your free cases" : "Read and respond"}</div>
                </div>
                <ArrowRight className="size-5 text-primary transition group-hover:translate-x-1" />
              </Link>
            ))}
          </div>
        </section>
      )}

      <section>
        <h2 className="mb-3 text-xl font-semibold">{t("activeCases")}</h2>
        {active.length === 0 && <p className="rounded-2xl border border-dashed bg-card p-8 text-center text-sm text-muted-foreground">No active cases right now.</p>}
        <div className="grid gap-3 md:grid-cols-2">
          {active.map((c) => (
            <Link key={c.id} href={`/expert/cases/${c.id}`} className="rounded-2xl border bg-card p-5 transition hover:shadow-md" data-testid="active-case">
              <div className="flex items-start justify-between gap-2">
                <div>
                  <div className="text-xs font-medium uppercase tracking-wide text-primary">{catLabel(c.category, lang)}</div>
                  <div className="mt-1 font-semibold">{c.display_name ?? c.title}</div>
                  <div className="mt-0.5"><CaseCode code={c.code} /></div>
                </div>
                <CaseStatus status={c.status} />
              </div>
              <div className="mt-3 flex flex-wrap gap-3 text-xs text-muted-foreground">
                {c.next_at && <span className="inline-flex items-center gap-1"><CalendarClock className="size-3.5" /> {when(c.next_at)}</span>}
                {c.needs_pick > 0 && <span className="rounded-full bg-amber-100 px-2 py-0.5 font-medium text-amber-900">Pick times</span>}
              </div>
            </Link>
          ))}
        </div>
      </section>

      {closed.length > 0 && (
        <section>
          <h2 className="mb-3 text-xl font-semibold">Closed</h2>
          <div className="grid gap-2 md:grid-cols-3">
            {closed.map((c) => (
              <Link key={c.id} href={`/expert/cases/${c.id}`} className="flex items-center justify-between rounded-2xl border bg-card p-4 text-sm">
                <span className="truncate">{c.display_name ?? c.title}</span>
                <CaseStatus status={c.status} outcome={c.outcome} />
              </Link>
            ))}
          </div>
        </section>
      )}
    </div>
  );
}
