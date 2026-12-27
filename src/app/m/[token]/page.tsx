"use client";
// the trusted mediator's page: no account, reached from their SMS. They see the case in brief and
// join the panel prep and family sittings
import { use, useState } from "react";
import { useQuery } from "@tanstack/react-query";
import { motion } from "motion/react";
import { toast } from "sonner";
import { BookOpen, Brain, HeartHandshake, Loader2, Lock, Video } from "lucide-react";
import { Wordmark } from "@/components/brand";
import { Button } from "@/components/ui/button";
import { CallRoom, type JoinTicket } from "@/components/call-room";
import { QuoteCard } from "@/components/quote-card";
import { SittingStatus } from "@/components/status";
import { LangToggle } from "@/components/shell";
import { CaseCode } from "@/components/case-code";
import { catLabel, religionLabel } from "@/content/catalog";
import { api, ApiError } from "@/lib/api";
import { when } from "@/lib/format";
import { useSession } from "@/lib/session";
import { useCaseLang } from "@/lib/use-case-lang";
import { useNow } from "@/lib/use-now";

export default function MediatorPage({ params }: { params: Promise<{ token: string }> }) {
  const { token } = use(params);
  const { lang } = useSession();
  const now = useNow();
  const [ticket, setTicket] = useState<JoinTicket | null>(null);
  const [joining, setJoining] = useState<string | null>(null);
  const q = useQuery({ queryKey: ["mediator", token], queryFn: () => api<any>(`/public/mediator/${token}`, { auth: false }), refetchInterval: 10000, retry: false });
  useCaseLang(q.data?.case?.language);

  if (q.isError) {
    return (
      <div className="grid min-h-dvh place-items-center px-4 text-center">
        <div>
          <Wordmark />
          <p className="mt-6 text-muted-foreground">{(q.error as ApiError).message || "This link is not valid any more. Please ask the family for a new one."}</p>
        </div>
      </div>
    );
  }
  if (!q.data) return <div className="grid min-h-dvh place-items-center"><Loader2 className="size-6 animate-spin text-primary" /></div>;
  const d = q.data;

  async function join(sid: string) {
    setJoining(sid);
    try {
      setTicket(await api<JoinTicket>(`/public/mediator/${token}/sittings/${sid}/join`, { method: "POST", body: {}, auth: false }));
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
        <motion.div initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }} className="rounded-3xl bg-gradient-to-br from-[#3f5a4a] to-[#24392d] p-8 text-white shadow-lg">
          <HeartHandshake className="size-8 text-white/80" />
          <h1 className="mt-4 text-3xl font-semibold" data-testid="mediator-hello">Thank you, {d.mediator.name}</h1>
          <p className="mt-3 text-white/90">
            {`${d.case.registeredBy} trusts you to sit with the family as they talk things through. You don't have to fix anything. Your calm presence, and the respect both sides have for you, is the help.`}
          </p>
        </motion.div>

        <section className="rounded-3xl border bg-card p-6">
          <div className="text-xs font-medium uppercase tracking-wide text-primary">{catLabel(d.case.category, lang)}</div>
          <h2 className="mt-1 text-xl font-semibold">{d.case.displayName}</h2>
          <p className="mt-1 flex flex-wrap items-center gap-2 text-sm text-muted-foreground"><CaseCode code={d.case.code} /> <span>{d.parties.map((p: any) => `${p.name} (${p.relation})`).join(" · ")}</span></p>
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
        </section>

        <section className="rounded-3xl border bg-card p-6">
          <h2 className="text-xl font-semibold">Sittings you&apos;re invited to</h2>
          <p className="mt-1 text-sm text-muted-foreground">The short panel prep before each family sitting, and the family sittings themselves. We&apos;ll SMS you before each one.</p>
          <ul className="mt-4 space-y-3">
            {d.sittings.map((s: any) => {
              const at = s.scheduledAt ? new Date(s.scheduledAt).getTime() : null;
              const open = at !== null && now >= at - 15 * 60_000 && now <= at + (s.minutes + 60) * 60_000;
              return (
                <li key={s.id} className="flex flex-wrap items-center gap-3 rounded-2xl border p-4" data-testid="mediator-sitting">
                  <div className="min-w-0 flex-1">
                    <div className="font-medium">{s.label}</div>
                    <div className="text-xs text-muted-foreground">{s.minutes} min{s.scheduledAt ? ` · ${when(s.scheduledAt)}` : " · time not set yet"}</div>
                  </div>
                  <SittingStatus status={s.status} />
                  {s.status === "paid" && d.case.status === "active" && (open ? (
                    <Button size="sm" onClick={() => join(s.id)} disabled={joining === s.id} data-testid="mediator-join">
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
        <QuoteCard religion={null} />
        <p className="text-center text-xs text-muted-foreground">Sittings are recorded for everyone&apos;s safety. Please keep what you hear within the family.</p>
      </main>
    </div>
  );
}
