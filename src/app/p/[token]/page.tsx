"use client";
import { use, useState } from "react";
import { CaseName } from "@/components/case-name";
import { useQuery } from "@tanstack/react-query";
import { motion } from "motion/react";
import { toast } from "sonner";
import { BookOpen, Brain, Heart, Loader2, Lock, Video } from "lucide-react";
import { Wordmark } from "@/components/brand";
import { Button } from "@/components/ui/button";
import { CallRoom, type JoinTicket } from "@/components/call-room";
import { QuoteCard } from "@/components/quote-card";
import { RecordingsCard } from "@/components/trust";
import { SittingStatus } from "@/components/status";
import { LangToggle } from "@/components/shell";
import { catLabel, religionLabel } from "@/content/catalog";
import { api, ApiError } from "@/lib/api";
import { when } from "@/lib/format";
import { useSession } from "@/lib/session";
import { useCaseLang } from "@/lib/use-case-lang";
import { useNow } from "@/lib/use-now";
import { CaseCode } from "@/components/case-code";
import { BoardCard, UnderstandingCard } from "@/components/panel-tools";
import { WhatsAppToggle } from "@/components/reach";

export default function PartyPage({ params }: { params: Promise<{ token: string }> }) {
  const { token } = use(params);
  const { lang } = useSession();
  const now = useNow();
  const [ticket, setTicket] = useState<JoinTicket | null>(null);
  const [joining, setJoining] = useState<string | null>(null);
  const q = useQuery({ queryKey: ["party", token], queryFn: () => api<any>(`/public/party/${token}`, { auth: false }), refetchInterval: 10000, retry: false });
  useCaseLang(q.data?.case?.language);

  if (q.isError) {
    return (
      <div className="grid min-h-dvh place-items-center px-4 text-center">
        <div>
          <Wordmark />
          <p className="mt-6 text-muted-foreground">
            {(q.error as ApiError)?.status === 410 ? "This case is closed and the link has expired." : "This link is not valid. Please use the link from your SMS."}
          </p>
        </div>
      </div>
    );
  }
  if (!q.data) return <div className="grid min-h-dvh place-items-center"><Loader2 className="size-6 animate-spin text-primary" /></div>;
  const d = q.data;

  async function join(sid: string) {
    setJoining(sid);
    try {
      setTicket(await api<JoinTicket>(`/public/party/${token}/sittings/${sid}/join`, { method: "POST", body: {}, auth: false }));
    } catch (e) {
      toast.error((e as ApiError).message);
    } finally {
      setJoining(null);
    }
  }

  return (
    <div className="grain min-h-dvh">
      {ticket && <CallRoom ticket={ticket} onLeave={() => { setTicket(null); q.refetch(); }} />}
      <div className="mx-auto flex max-w-3xl items-center justify-between p-4">
        <Wordmark />
        <LangToggle />
      </div>
      <main className="mx-auto max-w-3xl space-y-6 px-4 pb-16">
        <motion.div initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }} className="relative overflow-hidden rounded-3xl bg-gradient-to-br from-primary to-[#a94f33] p-8 text-primary-foreground shadow-lg">
          <div aria-hidden className="aurora-blob -right-16 -top-20 size-64 bg-white/10" />
          <div aria-hidden className="aurora-blob aurora-delay -bottom-24 left-10 size-56 bg-[#f6dd8f]/20" />
          <motion.div className="relative inline-block" animate={{ scale: [1, 1.12, 1] }} transition={{ duration: 1.6, repeat: Infinity, repeatDelay: 1.4 }}><Heart className="size-8 text-white/80" /></motion.div>
          <h1 className="relative mt-4 text-3xl font-semibold" data-testid="party-hello">Namaste, <span className="font-display italic">{d.party.name}</span></h1>
          <p className="relative mt-3 text-primary-foreground/90">
            {d.case.registeredBy} has asked for a calm, guided conversation with you{d.experts.length ? `, with ${panelWords(d.experts)} present` : ""}. Nobody is judging you. Everyone gets a fair chance to be heard.
          </p>
        </motion.div>

        <section className="rounded-3xl border bg-card p-6">
          <div className="text-xs font-medium uppercase tracking-wide text-primary">{catLabel(d.case.category, lang)}</div>
          <h2 className="mt-1 text-xl font-semibold"><CaseName name={d.case.displayName ?? d.case.title} /></h2>
          <p className="mt-1 flex flex-wrap items-center gap-2 text-sm text-muted-foreground"><CaseCode code={d.case.code} /> <span>“{d.case.title}”</span></p>
          <p className="mt-3 whitespace-pre-wrap text-sm leading-relaxed text-muted-foreground">{d.case.description}</p>
          {d.experts.length > 0 && (
            <div className="mt-5 grid gap-2 sm:grid-cols-2">
              {d.experts.map((e: any) => (
                <div key={e.name} className="flex items-center gap-3 rounded-xl bg-muted/60 p-3 text-sm">
                  {e.kind === "scholar" ? <BookOpen className="size-4 text-primary" /> : <Brain className="size-4 text-primary" />}
                  <div>
                    <div className="font-medium">{e.name}</div>
                    <div className="text-xs text-muted-foreground">{e.kind === "scholar" ? `Scholar · ${religionLabel(e.religion)}` : "Psychologist"}</div>
                  </div>
                </div>
              ))}
            </div>
          )}
        </section>

        <section className="rounded-3xl border bg-card p-6">
          <h2 className="text-xl font-semibold">Your sittings</h2>
          {d.sittings.length === 0 && <p className="mt-2 text-sm text-muted-foreground">The panel is getting ready. We&apos;ll SMS you when a time is set.</p>}
          <ul className="mt-4 space-y-3">
            {d.sittings.map((s: any) => {
              const at = s.scheduledAt ? new Date(s.scheduledAt).getTime() : null;
              const open = at !== null && now >= at - 15 * 60_000 && now <= at + (s.minutes + 60) * 60_000;
              return (
                <li key={s.id} className="flex flex-wrap items-center gap-3 rounded-2xl border p-4" data-testid="party-sitting">
                  <div className="min-w-0 flex-1">
                    <div className="font-medium">{s.label}</div>
                    <div className="text-xs text-muted-foreground">{s.minutes} min{s.scheduledAt ? ` · ${when(s.scheduledAt)}` : ""}</div>
                  </div>
                  <SittingStatus status={s.status} />
                  {s.status === "paid" && d.case.status === "active" && (open ? (
                    <Button size="sm" onClick={() => join(s.id)} disabled={joining === s.id} data-testid="party-join">
                      {joining === s.id ? <Loader2 className="size-4 animate-spin" /> : <Video className="size-4" />} Join
                    </Button>
                  ) : (
                    <span className="inline-flex items-center gap-1 text-xs text-muted-foreground"><Lock className="size-3" /> Opens 15 min before</span>
                  ))}
                </li>
              );
            })}
          </ul>
        </section>
        {d.case.status !== "awaiting_panel" && (
          <>
            <UnderstandingCard source={`/public/party/${token}/understanding`} ackPath={`/public/party/${token}/understanding/ack`} canWrite={false} myPartyId={d.party.id} caseName={d.case.displayName ?? d.case.title} jointsDone={0} active={d.case.status === "active"} auth={false} />
            <BoardCard source={`/public/party/${token}/board`} tickPath={(item) => `/public/party/${token}/board/${item}/done`} canAdd={false} parties={d.parties} myPartyId={d.party.id} tickAny={false} active={d.case.status === "active"} auth={false} />
          </>
        )}
        {d.case.status === "active" && <WhatsAppToggle source={`/public/party/${token}/whatsapp`} auth={false} />}
        <RecordingsCard source={`/public/party/${token}/recordings`} viewer={d.party.name} />
        <QuoteCard religion={null} />
        <p className="text-center text-xs text-muted-foreground">Sittings are recorded for everyone&apos;s safety. Patch Up is not legal mediation or medical care. In an emergency call 112.</p>
      </main>
    </div>
  );
}

// "a psychologist", "a scholar", "a psychologist and a scholar", "a psychologist and two scholars"
function panelWords(experts: { kind: string }[]) {
  const psych = experts.some((e) => e.kind === "psychologist");
  const scholars = experts.filter((e) => e.kind === "scholar").length;
  const sch = scholars === 0 ? "" : scholars === 1 ? "a scholar" : "two scholars";
  return [psych ? "a psychologist" : "", sch].filter(Boolean).join(" and ");
}
