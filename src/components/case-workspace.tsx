"use client";
import { useMemo, useState } from "react";
import { CaseName } from "./case-name";
import { KintsugiSeam } from "./motion";
import { useQuery, useQueryClient } from "@tanstack/react-query";
import { motion } from "motion/react";
import { toast } from "sonner";
import { BookOpen, Brain, CalendarPlus, Check, CheckCircle2, Clock, CreditCard, Flag, Hourglass, Languages, Loader2, Lock, PauseCircle, Plus, Sparkles, Trash2, Users, Video, X } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { Dialog, DialogContent, DialogDescription, DialogFooter, DialogHeader, DialogTitle } from "@/components/ui/dialog";
import { Chip } from "./chip";
import { Chat } from "./chat";
import { CallRoom, type JoinTicket } from "./call-room";
import { RatePanel, RecordingsCard, ReportDialog } from "./trust";
import { QuoteCard } from "./quote-card";
import { CaseStatus, SittingStatus, OUTCOME } from "./status";
import { Avatar, ExpertCard, ExpertProfileDialog, type Expert } from "./expert-card";
import { catLabel, langLabel, religionLabel, subLabel } from "@/content/catalog";
import { quotesFor } from "@/content/quotes";
import { api, ApiError } from "@/lib/api";
import { daysLeft, perMin, rupees, when } from "@/lib/format";
import { useSession } from "@/lib/session";
import { cn } from "@/lib/utils";
import { CaseCode } from "@/components/case-code";
import { useNow } from "@/lib/use-now";
import { BoardCard, MediatorCard, PanelNotes, UnderstandingCard } from "./panel-tools";
import { SponsorsCard } from "./sponsors";
import { IntakeCallCard } from "./reach";

interface Sitting {
  id: string;
  seq: number;
  kind: "one_on_one" | "huddle" | "joint" | "check_in";
  label: string;
  partyIds: string[];
  expertIds: string[];
  minutes: number;
  billable: boolean;
  status: string;
  scheduledAt: string | null;
  wasPaid?: boolean;
  actualMinutes: number | null;
  noJoin: boolean;
  iAmIn: boolean;
  options: { id: string; startsAt: string; pickedBy: string[] }[];
}

const KIND_ICON = { one_on_one: Users, huddle: Sparkles, joint: Video, check_in: Clock };

// opens 15 minutes before the start and stays open an hour after the planned end (same as the server)
const windowOpen = (s: Sitting) => {
  if (!s.scheduledAt) return false;
  const at = new Date(s.scheduledAt).getTime();
  return Date.now() >= at - 15 * 60_000 && Date.now() <= at + (s.minutes + 60) * 60_000;
};

function toLocalInput(d: Date) {
  const off = d.getTimezoneOffset();
  return new Date(d.getTime() - off * 60_000).toISOString().slice(0, 16);
}

export function CaseWorkspace({ id }: { id: string }) {
  const { me, t, lang } = useSession();
  const qc = useQueryClient();
  const q = useQuery({ queryKey: ["case", id], queryFn: () => api<{ case: any }>(`/cases/${id}`), refetchInterval: 6000 });
  const pays = useQuery({ queryKey: ["payments", id], enabled: q.data?.case.myRole === "owner", queryFn: () => api<{ payments: any[]; totals: { paid: number; refunded: number } }>(`/payments?caseId=${id}`), refetchInterval: 10000 });
  const [ticket, setTicket] = useState<JoinTicket | null>(null);
  const [propose, setPropose] = useState<Sitting | null>(null);
  const [moving, setMoving] = useState<Sitting | null>(null);
  const now = useNow();
  const [payFor, setPayFor] = useState<Sitting | null>(null);
  const [closing, setClosing] = useState(false);
  const [replace, setReplace] = useState<{ id: string; kind: string } | null>(null);
  const [reporting, setReporting] = useState<{ kind: "expert"; id: string; name: string } | { kind: "user" } | null>(null);
  const [busy, setBusy] = useState<string | null>(null);
  const refresh = () => {
    qc.invalidateQueries({ queryKey: ["case", id] });
    qc.invalidateQueries({ queryKey: ["payments", id] });
    qc.invalidateQueries({ queryKey: ["messages", id] });
  };

  const c = q.data?.case;
  const experts: any[] = c?.experts ?? [];
  const expertName = (eid: string) => experts.find((e) => e.id === eid)?.name ?? "Expert";
  const partyName = (pid: string) => c?.parties.find((p: any) => p.id === pid)?.name ?? "";
  const isOwner = c?.myRole === "owner";
  const isExpert = c?.myRole === "expert";
  const nextUp = useMemo<Sitting | undefined>(() => c?.sittings.find((s: Sitting) => !["completed", "cancelled", "missed"].includes(s.status)), [c]);

  if (q.isLoading || !c) return <div className="grid h-64 place-items-center"><Loader2 className="size-6 animate-spin text-primary" /></div>;

  async function act(key: string, fn: () => Promise<unknown>, ok?: string) {
    setBusy(key);
    try {
      await fn();
      if (ok) toast.success(ok);
      refresh();
    } catch (e) {
      toast.error((e as ApiError).message);
    } finally {
      setBusy(null);
    }
  }

  async function join(s: Sitting) {
    setBusy(`join-${s.id}`);
    try {
      setTicket(await api<JoinTicket>(`/cases/${id}/sittings/${s.id}/join`, { method: "POST", body: {} }));
    } catch (e) {
      toast.error((e as ApiError).message);
    } finally {
      setBusy(null);
    }
  }

  const quote = quotesFor(me?.religion)[0];
  const left = daysLeft(c.deadlineAt);

  return (
    <div className="space-y-8">
      {ticket && (
        <CallRoom
          ticket={ticket}
          quote={`“${quote.meaning}” · ${quote.ref}`}
          onLeave={() => { setTicket(null); refresh(); }}
          onEnd={isExpert ? async () => { const s = c.sittings.find((x: Sitting) => `sitting-${x.id}` === ticket.room); if (s) await api(`/cases/${id}/sittings/${s.id}/end`, { method: "POST", body: {} }); setTicket(null); refresh(); toast.success("Sitting ended"); } : undefined}
          onStop={isExpert ? async (reason, details) => { const s = c.sittings.find((x: Sitting) => `sitting-${x.id}` === ticket.room); if (s) await api(`/cases/${id}/sittings/${s.id}/stop`, { body: { reason, details } }); setTicket(null); refresh(); toast.success("Sitting stopped. Our team will review it."); } : undefined}
        />
      )}

      {/* header */}
      <div className="flex flex-col gap-4 md:flex-row md:items-end md:justify-between">
        <div>
          <div className="flex items-center gap-2 text-xs font-medium uppercase tracking-wide text-primary">
            {catLabel(c.category, lang)} · {subLabel(c.category, c.subType, lang)}
          </div>
          <motion.h1 initial={{ opacity: 0, y: 8 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 0.6 }} className="mt-1 text-3xl font-semibold md:text-4xl" data-testid="case-title"><CaseName name={c.displayName ?? c.title} /></motion.h1>
          <p className="mt-1 flex flex-wrap items-center gap-2 text-sm text-muted-foreground"><CaseCode code={c.code} /> <span>“{c.title}”</span></p>
          <div className="mt-2 flex flex-wrap items-center gap-3 text-sm text-muted-foreground">
            <CaseStatus status={c.status} outcome={c.outcome} />
            {c.status === "active" && left !== null && <span className="inline-flex items-center gap-1" data-testid="days-left"><Hourglass className="size-3.5" /> {left} days left {c.extendedAt ? "(extended)" : "of 30"}</span>}
            {c.preferredLanguage && <span className="inline-flex items-center gap-1" data-testid="case-language"><Languages className="size-3.5" /> {langLabel(c.preferredLanguage)}</span>}
            <span>{c.parties.map((p: any) => p.name).join(" · ")}</span>
          </div>
        </div>
        {c.canClose && (
          <Button variant="outline" onClick={() => setClosing(true)} data-testid="open-close">
            <CheckCircle2 className="size-4" /> {t("closeCase")}
          </Button>
        )}
      </div>

      {/* paused at day 30, waiting on the family: our team calls them */}
      {c.status === "stalled" && (
        <div className="flex gap-4 rounded-3xl border-2 border-amber-300/70 bg-amber-50 p-6" data-testid="stalled-banner">
          <PauseCircle className="size-8 shrink-0 text-amber-700" />
          <div>
            <div className="font-semibold text-amber-950">{isOwner ? "Your 30 days are over, and a few sittings are still waiting" : "This case is paused"}</div>
            <p className="mt-1 text-sm text-amber-900/80">
              {isOwner
                ? "That's okay, life gets busy. Our team will call you in the next few days to plan the next step with you: a little more time, or closing the case. Please pick up when we call. If we can't reach you within 7 days, the case closes without a refund for sittings that were paid but not held."
                : "The 30 days are over and the family still has sittings pending. Our team is calling them to decide whether to extend or close. Nothing for you to do."}
            </p>
          </div>
        </div>
      )}

      {/* closed */}
      {c.status === "closed" && (
        <motion.div initial={{ opacity: 0, y: 8 }} animate={{ opacity: 1, y: 0 }} className={cn("rounded-3xl p-8", c.outcome === "resolved" ? "bg-gradient-to-br from-accent to-card border border-gold/40" : "border bg-card")} data-testid="closed-banner">
          <motion.div initial={{ rotate: -20, scale: 0.6 }} animate={{ rotate: 0, scale: 1 }} transition={{ type: "spring", stiffness: 200, damping: 12 }} className="inline-block"><Sparkles className="size-8 text-gold" /></motion.div>
          {(c.outcome === "resolved" || c.outcome === "partly") && <KintsugiSeam className="mt-1 w-56" />}
          <h2 className="mt-3 text-2xl font-semibold">{c.outcome === "resolved" || c.outcome === "partly" ? t("resolvedTitle") : t("unresolvedTitle")}</h2>
          <p className="mt-2 text-sm text-muted-foreground">
            Closed as “{OUTCOME[c.outcome]}”.{" "}
            {c.outcome === "violation"
              ? "The conduct terms were broken, so as agreed there is no refund."
              : c.outcome === "expired" && c.forfeited
                ? isOwner ? "As the terms say, sittings that were paid but not held weren't refunded." : "Your payout for the minutes you sat is released."
                : isOwner ? "Any unused amount has been refunded to you." : "Your payout for this case is released."}
          </p>
        </motion.div>
      )}
      {/* a case that ran out of time before anyone sat together has nothing to rate */}
      {isOwner && c.status === "closed" && c.outcome !== "violation" && !(c.outcome === "expired" && !c.sittings.some((s: Sitting) => s.status === "completed")) && (
        <RatePanel caseId={id} experts={experts.filter((e) => e.status === "accepted")} />
      )}

      {/* expert invitation */}
      {isExpert && c.myExpertStatus === "invited" && (
        <div className="rounded-3xl border-2 border-primary/30 bg-card p-6" data-testid="invitation">
          <h2 className="text-xl font-semibold">You&apos;re invited to this case</h2>
          <p className="mt-1 text-sm text-muted-foreground">Read the story below. If you accept, the family will propose times for the sittings.</p>
          <div className="mt-4 flex gap-2">
            <Button disabled={!!busy} onClick={() => act("accept", () => api(`/cases/${id}/respond`, { body: { accept: true } }), "Case accepted")} data-testid="accept-case">
              <Check className="size-4" /> {t("accept")}
            </Button>
            <Button variant="outline" disabled={!!busy} onClick={() => act("decline", () => api(`/cases/${id}/respond`, { body: { accept: false } }), "Declined")} data-testid="decline-case">
              {t("decline")}
            </Button>
          </div>
        </div>
      )}

      <div className="grid gap-8 lg:grid-cols-[1.45fr_1fr]">
        <div className="space-y-8">
          {/* waiting for panel */}
          {c.status === "awaiting_panel" && (
            <div className="rounded-3xl border bg-card p-6">
              <h2 className="text-xl font-semibold">{t("panel")}</h2>
              <p className="mt-1 text-sm text-muted-foreground">{t("waitingPanel")}</p>
              <ul className="mt-5 space-y-3">
                {experts.map((e) => (
                  <li key={e.id} className="flex items-center gap-3 rounded-2xl border p-3" data-testid="panel-row">
                    <Avatar name={e.name} role={e.kind} />
                    <div className="min-w-0 flex-1">
                      <div className="font-medium">{e.name}</div>
                      <div className="text-xs text-muted-foreground">{e.kind === "scholar" ? `Scholar · ${religionLabel(e.religion)}` : "Psychologist"}</div>
                    </div>
                    {e.status === "accepted" && <span className="rounded-full bg-emerald-100 px-2.5 py-0.5 text-xs font-medium text-emerald-800">Accepted</span>}
                    {e.status === "invited" && <span className="rounded-full bg-amber-100 px-2.5 py-0.5 text-xs font-medium text-amber-900">Reading your story</span>}
                    {e.status === "declined" && (
                      <>
                        <span className="rounded-full bg-rose-100 px-2.5 py-0.5 text-xs font-medium text-rose-900">Can&apos;t take it</span>
                        {isOwner && <Button size="sm" onClick={() => setReplace({ id: e.id, kind: e.kind })} data-testid="replace-expert">Choose another</Button>}
                      </>
                    )}
                  </li>
                ))}
              </ul>
              {isOwner && (
                <button className="mt-4 text-xs text-muted-foreground underline" onClick={() => act("cancel", () => api(`/cases/${id}/cancel`, { method: "POST", body: {} }), "Case cancelled")}>
                  Cancel this case
                </button>
              )}
            </div>
          )}

          {/* sittings */}
          {c.sittings.length > 0 && (
            <section>
              <div className="mb-3 flex items-end justify-between">
                <h2 className="text-xl font-semibold">{t("sittings")}</h2>
                <span className="text-sm text-muted-foreground">{c.sittings.filter((s: Sitting) => s.status === "completed").length} of {c.sittings.length} done</span>
              </div>
              <ol className="relative space-y-3 border-l-2 border-dashed border-border pl-6">
                {c.sittings.map((s: Sitting) => {
                  const Icon = KIND_ICON[s.kind];
                  const current = nextUp?.id === s.id;
                  const myPicks = new Set(s.options.filter((o) => o.pickedBy.includes(me!.id)).map((o) => o.id));
                  return (
                    <li key={s.id} className={cn("relative rounded-2xl border bg-card p-4 transition", current && c.status === "active" ? "border-primary/40 shadow-md shadow-primary/5" : "", ["completed", "cancelled"].includes(s.status) && "opacity-75")} data-testid={`sitting-${s.seq}`}>
                      <span className={cn("absolute -left-[35px] top-5 grid size-6 place-items-center rounded-full border-2 bg-background", s.status === "completed" ? "border-emerald-500 text-emerald-600" : current ? "border-primary text-primary" : "border-border text-muted-foreground")}>
                        {s.status === "completed" ? <Check className="size-3" /> : <span className="text-[10px] font-semibold">{s.seq}</span>}
                      </span>
                      <div className="flex flex-wrap items-start gap-3">
                        <span className={cn("grid size-9 shrink-0 place-items-center rounded-xl", s.kind === "joint" ? "bg-primary text-primary-foreground" : "bg-muted text-muted-foreground")}>
                          <Icon className="size-4" />
                        </span>
                        <div className="min-w-0 flex-1">
                          <div className="font-medium">{s.label}</div>
                          <div className="text-xs text-muted-foreground">
                            {s.minutes} min · {s.kind === "huddle" ? "Just the panel · free" : s.partyIds.map(partyName).join(", ")} · {s.expertIds.map(expertName).join(", ")}
                          </div>
                          {s.scheduledAt && s.status !== "cancelled" && <div className="mt-1 text-sm font-medium">{when(s.scheduledAt)}</div>}
                          {s.status === "proposing" && s.wasPaid && <div className="mt-1 text-xs font-medium text-emerald-700">Being moved · already paid</div>}
                          {s.status === "completed" && s.billable && <div className="mt-1 text-xs text-muted-foreground">{s.noJoin ? "Not everyone joined · 90% refunded" : `${s.actualMinutes} of ${s.minutes} min used`}</div>}
                        </div>
                        <SittingStatus status={s.status} />
                      </div>

                      {/* actions */}
                      {c.status === "active" && (
                        <div className="mt-3 flex flex-wrap gap-2 pl-12">
                          {isOwner && (s.status === "planned" || s.status === "proposing") && (
                            <Button size="sm" variant={s.status === "planned" ? "default" : "outline"} onClick={() => setPropose(s)} data-testid="propose-times">
                              <CalendarPlus className="size-4" /> {s.status === "planned" ? t("proposeTimes") : "Change times"}
                            </Button>
                          )}
                          {s.status === "proposing" && (
                            <div className="w-full space-y-2">
                              {s.options.map((o) => {
                                const all = s.expertIds.every((e) => o.pickedBy.includes(e));
                                return (
                                  <div key={o.id} className="flex flex-wrap items-center gap-2 rounded-xl bg-muted/60 p-2 text-sm" data-testid="slot-option">
                                    <span className="font-medium">{when(o.startsAt)}</span>
                                    <span className="text-xs text-muted-foreground">{s.expertIds.map((e) => `${expertName(e).split(" ")[0]} ${o.pickedBy.includes(e) ? "✓" : "·"}`).join("  ")}</span>
                                    {isOwner && all && (
                                      <Button size="xs" className="ml-auto" disabled={!!busy} onClick={() => act(`confirm-${o.id}`, () => api(`/cases/${id}/sittings/${s.id}/confirm`, { body: { optionId: o.id } }), "Time confirmed. Everyone gets an SMS.")} data-testid="confirm-slot">
                                        Confirm this time
                                      </Button>
                                    )}
                                    {isExpert && s.expertIds.includes(me!.id) && (
                                      <button
                                        className={cn("ml-auto rounded-full border px-2.5 py-0.5 text-xs", myPicks.has(o.id) ? "border-primary bg-primary text-primary-foreground" : "bg-card")}
                                        data-testid="pick-slot"
                                        onClick={() => {
                                          const nextPicks = new Set(myPicks);
                                          if (nextPicks.has(o.id)) nextPicks.delete(o.id);
                                          else nextPicks.add(o.id);
                                          act(`pick-${o.id}`, () => api(`/cases/${id}/sittings/${s.id}/picks`, { body: { optionIds: [...nextPicks] } }));
                                        }}
                                      >
                                        {myPicks.has(o.id) ? "✓ Works for me" : "Works for me?"}
                                      </button>
                                    )}
                                  </div>
                                );
                              })}
                              {isOwner && !s.options.some((o) => s.expertIds.every((e) => o.pickedBy.includes(e))) && <p className="text-xs text-muted-foreground">Waiting for every expert in this sitting to tick a time.</p>}
                            </div>
                          )}
                          {isOwner && s.status === "scheduled" && (
                            <Button size="sm" onClick={() => setPayFor(s)} data-testid="pay-sitting">
                              <CreditCard className="size-4" /> {t("pay")}
                            </Button>
                          )}
                          {isOwner && (s.status === "scheduled" || s.status === "paid") && s.scheduledAt && new Date(s.scheduledAt).getTime() - now >= 6 * 3600_000 && (
                            <Button size="sm" variant="ghost" onClick={() => setMoving(s)} data-testid="reschedule">
                              <CalendarPlus className="size-4" /> Move this sitting
                            </Button>
                          )}
                          {s.status === "paid" && s.iAmIn && (
                            windowOpen(s) ? (
                              <Button size="sm" disabled={busy === `join-${s.id}`} onClick={() => join(s)} data-testid="join-sitting">
                                {busy === `join-${s.id}` ? <Loader2 className="size-4 animate-spin" /> : <Video className="size-4" />} {t("join")}
                              </Button>
                            ) : (
                              <span className="inline-flex items-center gap-1.5 text-xs text-muted-foreground"><Lock className="size-3.5" /> Room opens 15 minutes before the start</span>
                            )
                          )}
                        </div>
                      )}
                    </li>
                  );
                })}
              </ol>
            </section>
          )}

          {/* v3: the understanding note and the shared board */}
          {(c.status === "active" || c.status === "closed" || c.status === "stalled") && (isOwner || c.myExpertStatus === "accepted") && (
            <>
              <UnderstandingCard
                source={`/cases/${id}/understanding`}
                ackPath={isOwner ? `/cases/${id}/understanding/ack` : undefined}
                canWrite={isExpert}
                writePath={`/cases/${id}/understanding`}
                myPartyId={c.myPartyId}
                caseName={c.displayName ?? c.title}
                jointsDone={c.jointsCompleted}
                active={c.status === "active"}
              />
              <BoardCard
                source={`/cases/${id}/board`}
                tickPath={(item) => `/cases/${id}/board/${item}/done`}
                canAdd={isExpert}
                addPath={`/cases/${id}/board`}
                parties={c.parties}
                myPartyId={c.myPartyId}
                tickAny={isExpert}
                active={c.status === "active"}
              />
            </>
          )}

          {c.myRole !== "owner" && <IntakeCallCard call={c.intakeCall} />}

          {/* the story */}
          <section className="rounded-3xl border bg-card p-6">
            <h2 className="text-xl font-semibold">The story</h2>
            <p className="mt-3 whitespace-pre-wrap text-sm leading-relaxed">{c.description}</p>
            {c.voiceNoteUrl && (
              <div className="mt-4">
                <div className="mb-1 text-xs font-medium text-muted-foreground">Voice note</div>
                <audio controls src={c.voiceNoteUrl} className="w-full" data-testid="voice-note" />
              </div>
            )}
            <div className="mt-4 grid gap-3 text-sm sm:grid-cols-2">
              {c.sinceText && <div><span className="text-muted-foreground">Going on for:</span> {c.sinceText}</div>}
              {c.hopedOutcome && <div><span className="text-muted-foreground">Hoping for:</span> {c.hopedOutcome}</div>}
            </div>
            <div className="mt-5 grid gap-2 sm:grid-cols-2">
              {c.parties.map((p: any) => (
                <div key={p.id} className="flex items-center gap-3 rounded-xl bg-muted/60 p-3 text-sm">
                  <Avatar name={p.name} role="user" />
                  <div>
                    <div className="font-medium">{p.name} {p.isOwner && <span className="text-xs text-muted-foreground">(registered the case)</span>}</div>
                    <div className="text-xs text-muted-foreground">{p.relation}{p.religion ? ` · ${religionLabel(p.religion)}` : ""}{p.phone ? ` · ${p.phone}` : ""}</div>
                  </div>
                </div>
              ))}
            </div>
          </section>
        </div>

        {/* side column */}
        <div className="space-y-6">
          {c.status !== "awaiting_panel" && (
            <div className="rounded-3xl border bg-card p-5">
              <h3 className="mb-3 text-sm font-semibold">{t("panel")}</h3>
              <ul className="space-y-3">
                {experts.filter((e) => e.status === "accepted").map((e) => (
                  <li key={e.id} className="flex items-center gap-3">
                    <Avatar name={e.name} role={e.kind} />
                    <div className="min-w-0 flex-1">
                      <div className="truncate text-sm font-medium">{e.name}</div>
                      <div className="flex items-center gap-1 text-xs text-muted-foreground">
                        {e.kind === "scholar" ? <BookOpen className="size-3" /> : <Brain className="size-3" />}
                        {e.kind === "scholar" ? `Scholar · ${religionLabel(e.religion)}` : "Psychologist"}
                      </div>
                    </div>
                    <span className="text-xs font-medium">{e.isFree ? <span className="text-emerald-700">Free</span> : perMin(e.ratePaise)}</span>
                    {isOwner && (
                      <button className="text-muted-foreground transition hover:text-destructive" aria-label={`Report a problem with ${e.name}`} onClick={() => setReporting({ kind: "expert", id: e.id, name: e.name })} data-testid="report-expert">
                        <Flag className="size-3.5" />
                      </button>
                    )}
                  </li>
                ))}
              </ul>
              {isExpert && c.myExpertStatus === "accepted" && (
                <Button variant="ghost" size="sm" className="mt-3 w-full text-muted-foreground" onClick={() => setReporting({ kind: "user" })} data-testid="report-family">
                  <Flag className="size-3.5" /> Report a concern about this family
                </Button>
              )}
            </div>
          )}

          {isExpert && c.myExpertStatus === "accepted" && c.status !== "awaiting_panel" && <PanelNotes caseId={id} sittings={c.sittings} meId={me!.id} />}
          {isOwner && (c.status === "awaiting_panel" || c.status === "active") && <MediatorCard caseId={id} mediator={c.mediator} editable onChange={refresh} />}
          {isOwner && (c.status === "awaiting_panel" || c.status === "active") && <SponsorsCard caseId={id} caseName={c.displayName} />}
          {!isOwner && c.mediator && <MediatorCard caseId={id} mediator={c.mediator} editable={false} onChange={refresh} />}

          {c.status !== "awaiting_panel" && (isOwner || c.myExpertStatus === "accepted") && <RecordingsCard source={`/cases/${id}/recordings`} viewer={me?.name ?? "Patch Up"} />}

          {((isExpert && c.myExpertStatus === "accepted") || isOwner) && c.status !== "cancelled" && (
            <div>
              <h3 className="mb-2 text-sm font-semibold">{t("chat")}</h3>
              <Chat caseId={id} meId={me!.id} readOnly={c.status === "closed"} />
            </div>
          )}

          {isOwner && pays.data && pays.data.payments.length > 0 && (
            <div className="rounded-3xl border bg-card p-5" data-testid="payments">
              <h3 className="mb-3 text-sm font-semibold">{t("payments")}</h3>
              <ul className="space-y-2 text-sm">
                {pays.data.payments.map((p) => (
                  <li key={p.id} className="flex justify-between gap-3">
                    <span className="min-w-0 text-muted-foreground">
                      <span className="block truncate">{p.label}</span>
                      {p.payerName && <span className="block text-xs text-emerald-700" data-testid="paid-by">Paid by {p.payerName}{p.payerKind === "credit" ? " (paid ahead)" : ""}</span>}
                    </span>
                    <span className="shrink-0 text-right">
                      {rupees(p.amountPaise)}
                      {p.refundedPaise > 0 && <span className="block text-xs text-emerald-700">−{rupees(p.refundedPaise)} refunded</span>}
                    </span>
                  </li>
                ))}
              </ul>
              <div className="mt-3 flex justify-between border-t pt-3 text-sm font-semibold">
                <span>Net paid</span>
                <span data-testid="net-paid">{rupees(pays.data.totals.paid - pays.data.totals.refunded)}</span>
              </div>
            </div>
          )}

          <QuoteCard religion={me?.religion} />
        </div>
      </div>

      {propose && <ProposeDialog caseId={id} sitting={propose} deadline={c.deadlineAt} onClose={() => setPropose(null)} onDone={() => { setPropose(null); refresh(); }} />}
      {moving && <ProposeDialog caseId={id} sitting={moving} deadline={c.deadlineAt} reschedule onClose={() => setMoving(null)} onDone={() => { setMoving(null); refresh(); }} />}
      {payFor && <PayDialog sitting={payFor} experts={experts} onClose={() => setPayFor(null)} onDone={() => { setPayFor(null); refresh(); }} />}
      {closing && <CloseDialog caseId={id} jointsDone={c.jointsCompleted} onClose={() => setClosing(false)} onDone={() => { setClosing(false); refresh(); }} />}
      {reporting && <ReportDialog caseId={id} target={reporting} onClose={() => setReporting(null)} />}
      {replace && <ReplaceDialog caseId={id} kind={replace.kind} oldId={replace.id} exclude={experts.map((e) => e.id)} onClose={() => setReplace(null)} onDone={() => { setReplace(null); refresh(); }} />}
    </div>
  );
}

function ProposeDialog({ caseId, sitting, deadline, reschedule, onClose, onDone }: { caseId: string; sitting: Sitting; deadline: string; reschedule?: boolean; onClose: () => void; onDone: () => void }) {
  const [times, setTimes] = useState<string[]>(() => {
    if (sitting.options.length && !reschedule) return sitting.options.map((o) => toLocalInput(new Date(o.startsAt)));
    const base = new Date(Date.now() + 24 * 3600_000);
    base.setMinutes(0, 0, 0);
    return [toLocalInput(base)];
  });
  const [busy, setBusy] = useState(false);
  // v5: times when every expert in this sitting is free (from their weekly hours)
  const sq = useQuery({ queryKey: ["suggest", sitting.id], queryFn: () => api<{ slots: string[]; unset: string[] }>(`/cases/${caseId}/sittings/${sitting.id}/suggestions`) });
  const [touched, setTouched] = useState(false);
  function pickSlot(iso: string) {
    const v = toLocalInput(new Date(iso));
    setTimes((ts) => (ts.includes(v) ? ts.filter((x) => x !== v) : !touched && ts.length === 1 ? [v] : ts.length < 5 ? [...ts, v] : ts));
    setTouched(true);
  }
  return (
    <Dialog open onOpenChange={(o) => !o && onClose()}>
      <DialogContent>
        <DialogHeader>
          <DialogTitle>{reschedule ? "Move this sitting" : "Propose times"}</DialogTitle>
          <DialogDescription>
            {reschedule
              ? <>{sitting.label} is on {when(sitting.scheduledAt)}. Suggest new times and the panel will tick the ones that suit them.{sitting.status === "paid" ? " Your payment carries over." : ""} Sittings can be moved up to 6 hours before they start.</>
              : <>{sitting.label} · {sitting.minutes} minutes. Suggest up to five times; the panel will tick the ones that suit them. Before {when(deadline)}.</>}
          </DialogDescription>
        </DialogHeader>
        {(sq.data?.slots.length ?? 0) > 0 && (
          <div className="rounded-2xl bg-accent/50 p-3" data-testid="suggestions">
            <div className="flex items-center gap-1.5 text-xs font-semibold"><Sparkles className="size-3.5 text-primary" /> Your panel is free at these times</div>
            <div className="mt-2 flex flex-wrap gap-2">
              {sq.data!.slots.map((iso) => (
                <Chip key={iso} active={times.includes(toLocalInput(new Date(iso)))} onClick={() => pickSlot(iso)} testId="suggestion">{when(iso)}</Chip>
              ))}
            </div>
            {sq.data!.unset.length > 0 && <p className="mt-2 text-xs text-muted-foreground">{sq.data!.unset.join(" and ")} {sq.data!.unset.length > 1 ? "haven't" : "hasn't"} set weekly hours yet, so these are a best guess.</p>}
          </div>
        )}
        <div className="space-y-2">
          {times.map((v, i) => (
            <div key={i} className="flex gap-2">
              <Input type="datetime-local" value={v} min={toLocalInput(new Date())} max={toLocalInput(new Date(deadline))} onChange={(e) => { setTouched(true); setTimes((ts) => ts.map((x, j) => (j === i ? e.target.value : x))); }} data-testid={`time-${i}`} />
              {times.length > 1 && (
                <Button variant="ghost" size="icon" onClick={() => setTimes((ts) => ts.filter((_, j) => j !== i))} aria-label="Remove">
                  <Trash2 className="size-4" />
                </Button>
              )}
            </div>
          ))}
          {times.length < 5 && (
            <Button variant="outline" size="sm" onClick={() => setTimes((ts) => [...ts, toLocalInput(new Date((ts[ts.length - 1] ? new Date(ts[ts.length - 1]).getTime() : Date.now() + 24 * 3600_000) + 3600_000))])} data-testid="add-time">
              <Plus className="size-4" /> Add another time
            </Button>
          )}
        </div>
        <DialogFooter>
          <Button
            disabled={busy || times.some((x) => !x)}
            data-testid="send-times"
            onClick={async () => {
              setBusy(true);
              try {
                await api(`/cases/${caseId}/sittings/${sitting.id}/${reschedule ? "reschedule" : "options"}`, { body: { times: times.map((x) => new Date(x).toISOString()) } });
                toast.success(reschedule ? "New times sent. Everyone will hear once a time is set." : "Times sent to your panel");
                onDone();
              } catch (e) {
                toast.error((e as ApiError).message);
                setBusy(false);
              }
            }}
          >
            {busy && <Loader2 className="size-4 animate-spin" />} Send to panel
          </Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  );
}

function PayDialog({ sitting, experts, onClose, onDone }: { sitting: Sitting; experts: any[]; onClose: () => void; onDone: () => void }) {
  const [method, setMethod] = useState("upi");
  const [busy, setBusy] = useState(false);
  const lines = sitting.expertIds.map((eid) => experts.find((e) => e.id === eid)).filter(Boolean);
  const total = lines.reduce((n, e) => n + (e.isFree ? 0 : e.ratePaise) * sitting.minutes, 0);
  return (
    <Dialog open onOpenChange={(o) => !o && onClose()}>
      <DialogContent>
        <DialogHeader>
          <DialogTitle>Pay for this sitting</DialogTitle>
          <DialogDescription>{sitting.label} · {when(sitting.scheduledAt)}</DialogDescription>
        </DialogHeader>
        <div className="space-y-2 text-sm">
          {lines.map((e) => (
            <div key={e.id} className="flex justify-between">
              <span>{e.name} · {sitting.minutes} min × {e.isFree ? "free" : perMin(e.ratePaise)}</span>
              <span>{rupees((e.isFree ? 0 : e.ratePaise) * sitting.minutes)}</span>
            </div>
          ))}
          <div className="flex justify-between border-t pt-2 text-base font-semibold">
            <span>Total</span>
            <span data-testid="pay-total">{rupees(total)}</span>
          </div>
          <p className="text-xs text-muted-foreground">If the sitting ends early, unused minutes come back automatically.</p>
        </div>
        {total > 0 && (
          <div className="flex flex-wrap gap-2">
            {[["upi", "UPI"], ["card", "Card"], ["netbanking", "Net banking"]].map(([id, l]) => <Chip key={id} active={method === id} onClick={() => setMethod(id)}>{l}</Chip>)}
          </div>
        )}
        <p className="rounded-lg bg-muted p-2 text-xs text-muted-foreground">Sandbox checkout: no real money moves in this build.</p>
        <DialogFooter>
          <Button
            disabled={busy}
            data-testid="confirm-pay"
            onClick={async () => {
              setBusy(true);
              try {
                const r = await api<{ payment: { id: string } | null; free: boolean; credit?: { from: string } }>("/payments/checkout", { body: { sittingId: sitting.id } });
                if (r.payment && !r.free && !r.credit) await api(`/payments/${r.payment.id}/confirm`, { body: { method } });
                toast.success(r.free ? "No payment needed. This sitting is free." : r.credit ? `Paid from what ${r.credit.from} paid ahead. See you in the sitting.` : "Paid. See you in the sitting.");
                onDone();
              } catch (e) {
                toast.error((e as ApiError).message);
                setBusy(false);
              }
            }}
          >
            {busy && <Loader2 className="size-4 animate-spin" />} {total > 0 ? `Pay ${rupees(total)}` : "Confirm free sitting"}
          </Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  );
}

function CloseDialog({ caseId, jointsDone, onClose, onDone }: { caseId: string; jointsDone: number; onClose: () => void; onDone: () => void }) {
  const [outcome, setOutcome] = useState<string | null>(null);
  const [note, setNote] = useState("");
  const [busy, setBusy] = useState(false);
  const options = [
    { id: "resolved", label: "Resolved", sub: "We understand each other again", needsJoint: true },
    { id: "partly", label: "Partly resolved", sub: "Better, but some things remain", needsJoint: true },
    { id: "unresolved", label: "Not resolved", sub: "We tried, but it didn't work out", needsJoint: true },
    { id: "party_no_show", label: "The other person never joined", sub: "Close without going further", needsJoint: false },
  ];
  return (
    <Dialog open onOpenChange={(o) => !o && onClose()}>
      <DialogContent>
        <DialogHeader>
          <DialogTitle>Close this case</DialogTitle>
          <DialogDescription>Only you can close it. Remaining sittings are cancelled and anything paid but unused is refunded.</DialogDescription>
        </DialogHeader>
        <div className="space-y-2">
          {options.map((o) => {
            const disabled = o.needsJoint && jointsDone < 1;
            return (
              <button key={o.id} disabled={disabled} onClick={() => setOutcome(o.id)} data-testid={`outcome-${o.id}`} className={cn("w-full rounded-xl border p-3 text-left transition disabled:opacity-40", outcome === o.id ? "border-primary bg-primary/5 ring-2 ring-primary/20" : "hover:border-primary/40")}>
                <div className="text-sm font-semibold">{o.label}</div>
                <div className="text-xs text-muted-foreground">{o.sub}</div>
              </button>
            );
          })}
          {jointsDone < 1 && <p className="text-xs text-muted-foreground">You can mark an outcome after the first family sitting.</p>}
        </div>
        <div className="space-y-2">
          <Label>A note for your panel (optional)</Label>
          <Textarea rows={3} value={note} onChange={(e) => setNote(e.target.value)} maxLength={1000} />
        </div>
        <DialogFooter>
          <Button
            disabled={!outcome || busy}
            data-testid="confirm-close"
            onClick={async () => {
              setBusy(true);
              try {
                await api(`/cases/${caseId}/close`, { body: { outcome, ...(note.trim() ? { note: note.trim() } : {}) } });
                toast.success("Case closed");
                onDone();
              } catch (e) {
                toast.error((e as ApiError).message);
                setBusy(false);
              }
            }}
          >
            Close case
          </Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  );
}

function ReplaceDialog({ caseId, kind, oldId, exclude, onClose, onDone }: { caseId: string; kind: string; oldId: string; exclude: string[]; onClose: () => void; onDone: () => void }) {
  const q = useQuery({ queryKey: ["experts", kind, "replace"], queryFn: () => api<{ experts: Expert[] }>(`/experts?role=${kind}`) });
  const [view, setView] = useState<string | null>(null);
  return (
    <Dialog open onOpenChange={(o) => !o && onClose()}>
      <DialogContent className="max-h-[90dvh] overflow-auto sm:max-w-2xl">
        <DialogHeader>
          <DialogTitle>Choose another {kind === "scholar" ? "scholar" : "psychologist"}</DialogTitle>
        </DialogHeader>
        <div className="grid gap-3 sm:grid-cols-2">
          {(q.data?.experts ?? []).filter((e) => !exclude.includes(e.id)).map((e) => (
            <ExpertCard
              key={e.id}
              e={e}
              onView={() => setView(e.id)}
              onSelect={async () => {
                try {
                  await api(`/cases/${caseId}/replace-expert`, { body: { oldExpertId: oldId, newExpertId: e.id } });
                  toast.success(`${e.name} has been invited`);
                  onDone();
                } catch (err) {
                  toast.error((err as ApiError).message);
                }
              }}
            />
          ))}
        </div>
        <Button variant="ghost" onClick={onClose}><X className="size-4" /> Cancel</Button>
        <ExpertProfileDialog id={view} onClose={() => setView(null)} />
      </DialogContent>
    </Dialog>
  );
}
