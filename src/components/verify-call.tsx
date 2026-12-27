"use client";
import { useState } from "react";
import { toast } from "sonner";
import { CalendarClock, CheckCircle2, Loader2, PhoneOff, UserX, Video } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { CallRoom, type JoinTicket } from "./call-room";
import { api, ApiError } from "@/lib/api";
import { when } from "@/lib/format";
import { cn } from "@/lib/utils";
import { useNow } from "@/lib/use-now";

export interface VerifyCall {
  id: string;
  scheduledAt: string;
  status: "scheduled" | "held" | "expert_no_show" | "admin_no_show";
  adminJoinedAt: string | null;
  expertJoinedAt: string | null;
  resolvedBy: "admin" | "auto" | null;
  minutes: number;
}
export interface VerifySummary {
  next: VerifyCall | null;
  held: boolean;
  noShows: number;
  attemptsLeft: number;
  maxNoShows: number;
  history: VerifyCall[];
}

const MIN = 60_000;
// same window as the server: from 10 minutes before to 30 minutes after the start
export const joinOpen = (at: string, now: number) => now >= new Date(at).getTime() - 10 * MIN && now <= new Date(at).getTime() + 30 * MIN;

// next half hour at least 15 minutes away, as a datetime-local value in the admin's own time
function suggestedSlot(now: number) {
  const d = new Date(Math.ceil((now + 15 * MIN) / (30 * MIN)) * 30 * MIN);
  const pad = (n: number) => String(n).padStart(2, "0");
  return `${d.getFullYear()}-${pad(d.getMonth() + 1)}-${pad(d.getDate())}T${pad(d.getHours())}:${pad(d.getMinutes())}`;
}

const RESULT_LABEL: Record<VerifyCall["status"], string> = {
  scheduled: "Booked",
  held: "Call done",
  expert_no_show: "Expert didn't join",
  admin_no_show: "Cancelled by our team",
};

function Chances({ s }: { s: VerifySummary }) {
  return (
    <div className="flex items-center gap-1.5" title={`${s.noShows} of ${s.maxNoShows} missed`}>
      {Array.from({ length: s.maxNoShows }, (_, i) => (
        <span key={i} className={cn("size-2 rounded-full", i < s.noShows ? "bg-destructive" : "bg-emerald-500/70")} />
      ))}
      <span className="ml-1 text-xs text-muted-foreground">{s.attemptsLeft} of {s.maxNoShows} chances left</span>
    </div>
  );
}

function useJoin(onDone: () => void) {
  const [ticket, setTicket] = useState<JoinTicket | null>(null);
  const [busy, setBusy] = useState(false);
  async function join(callId: string) {
    setBusy(true);
    try {
      setTicket(await api<JoinTicket>(`/verify-calls/${callId}/join`, { method: "POST", body: {} }));
    } catch (e) {
      toast.error((e as ApiError).message);
    } finally {
      setBusy(false);
    }
  }
  const room = ticket && <CallRoom ticket={ticket} recorded={false} onLeave={() => { setTicket(null); onDone(); }} />;
  return { join, busy, room };
}

// inside the admin's review dialog: book, join and record the call
export function VerifyCallAdmin({ expertId, summary, onChange }: { expertId: string; summary: VerifySummary; onChange: () => void }) {
  const now = useNow(15_000);
  const [at, setAt] = useState(() => suggestedSlot(Date.now()));
  const [busy, setBusy] = useState<string | null>(null);
  const { join, busy: joining, room } = useJoin(onChange);
  const next = summary.next;

  async function book() {
    setBusy("book");
    try {
      await api(`/admin/experts/${expertId}/verify-calls`, { body: { scheduledAt: new Date(at).toISOString() } });
      toast.success("Call booked. The expert got an SMS.");
      onChange();
    } catch (e) {
      toast.error((e as ApiError).message);
    } finally {
      setBusy(null);
    }
  }
  async function result(r: "held" | "expert_no_show" | "admin_no_show") {
    if (!next) return;
    setBusy(r);
    try {
      const out = await api<{ denied: boolean }>(`/admin/verify-calls/${next.id}/result`, { body: { result: r } });
      toast.success(out.denied ? "Fifth miss: the profile is now denied" : r === "held" ? "Marked as done. You can decide now." : r === "expert_no_show" ? "Missed call recorded. Book another time." : "Call cancelled. It doesn't count against the expert.");
      onChange();
    } catch (e) {
      toast.error((e as ApiError).message);
    } finally {
      setBusy(null);
    }
  }

  const started = next && now >= new Date(next.scheduledAt).getTime();
  return (
    <div className="space-y-3 rounded-2xl border bg-background p-4" data-testid="verify-call-admin">
      {room}
      <div className="flex flex-wrap items-center justify-between gap-2">
        <div className="flex items-center gap-2 font-medium"><Video className="size-4 text-primary" /> 5-minute verification call</div>
        <Chances s={summary} />
      </div>

      {summary.held ? (
        <p className="flex items-center gap-2 rounded-xl bg-emerald-50 p-3 text-emerald-900" data-testid="verify-call-held">
          <CheckCircle2 className="size-4" /> Call done. Approve or send back below.
        </p>
      ) : next ? (
        <div className="space-y-3">
          <div className="flex flex-wrap items-center gap-3">
            <CalendarClock className="size-4 text-muted-foreground" />
            <span data-testid="verify-call-time">{when(next.scheduledAt)}</span>
            <span className="text-xs text-muted-foreground">
              {next.expertJoinedAt ? "Expert has joined" : "Expert not in yet"}
            </span>
            <Button size="sm" className="ml-auto" disabled={joining || !joinOpen(next.scheduledAt, now)} onClick={() => join(next.id)} data-testid="verify-call-join">
              {joining ? <Loader2 className="size-4 animate-spin" /> : <Video className="size-4" />} Join call
            </Button>
          </div>
          <div className="flex flex-wrap gap-2">
            <Button size="sm" variant="outline" disabled={!!busy || !started} onClick={() => result("held")} data-testid="verify-call-done"><CheckCircle2 className="size-4" /> Call done</Button>
            <Button size="sm" variant="outline" disabled={!!busy || !started || !!next.expertJoinedAt} onClick={() => result("expert_no_show")} data-testid="verify-call-noshow"><UserX className="size-4" /> Expert didn&apos;t join</Button>
            <Button size="sm" variant="ghost" disabled={!!busy} onClick={() => result("admin_no_show")} data-testid="verify-call-cancel"><PhoneOff className="size-4" /> I can&apos;t make it</Button>
          </div>
          <p className="text-xs text-muted-foreground">A miss counts only when the expert doesn&apos;t join. If you can&apos;t make it, cancel and book again: it never counts against them. Calls left open are settled 30 minutes after the start.</p>
        </div>
      ) : summary.attemptsLeft > 0 ? (
        <div className="flex flex-wrap items-end gap-2">
          <div className="flex-1 space-y-1">
            <label className="text-xs text-muted-foreground" htmlFor="verify-call-at">Pick a time, ideally within 24 hours of submission</label>
            <Input id="verify-call-at" type="datetime-local" value={at} onChange={(e) => setAt(e.target.value)} data-testid="verify-call-at" />
          </div>
          <Button disabled={busy === "book" || !at} onClick={book} data-testid="verify-call-book">
            {busy === "book" ? <Loader2 className="size-4 animate-spin" /> : <CalendarClock className="size-4" />} Book call
          </Button>
        </div>
      ) : (
        <p className="text-destructive">All {summary.maxNoShows} chances used.</p>
      )}

      {summary.history.filter((h) => h.status !== "scheduled").length > 0 && (
        <ul className="space-y-1 border-t pt-3 text-xs text-muted-foreground">
          {summary.history.filter((h) => h.status !== "scheduled").map((h) => (
            <li key={h.id} className="flex justify-between gap-2">
              <span>{when(h.scheduledAt)}</span>
              <span className={cn(h.status === "expert_no_show" && "text-destructive", h.status === "held" && "text-emerald-700")}>
                {RESULT_LABEL[h.status]}{h.resolvedBy === "auto" ? " (auto)" : ""}
              </span>
            </li>
          ))}
        </ul>
      )}
    </div>
  );
}

// on the expert's dashboard while the profile is under review
export function VerifyCallExpert({ summary, onChange }: { summary: VerifySummary; onChange: () => void }) {
  const now = useNow(15_000);
  const { join, busy, room } = useJoin(onChange);
  const next = summary.next;
  if (summary.held) {
    return (
      <div className="flex items-center gap-3 rounded-2xl bg-white/70 p-4 text-sm text-amber-950" data-testid="expert-call-held">
        <CheckCircle2 className="size-5 text-emerald-600" /> Thank you for the call. Our team is finishing your review.
      </div>
    );
  }
  return (
    <div className="rounded-2xl bg-white/70 p-4 text-sm text-amber-950" data-testid="expert-call">
      {room}
      {next ? (
        <div className="flex flex-wrap items-center gap-3">
          <CalendarClock className="size-5 text-amber-700" />
          <div className="flex-1">
            <div className="font-medium">Your verification call: {when(next.scheduledAt)}</div>
            <div className="text-xs text-amber-900/75">5 minutes on video with our team. The button opens 10 minutes before.</div>
          </div>
          <Button size="sm" disabled={busy || !joinOpen(next.scheduledAt, now)} onClick={() => join(next.id)} data-testid="expert-call-join">
            {busy ? <Loader2 className="size-4 animate-spin" /> : <Video className="size-4" />} Join call
          </Button>
        </div>
      ) : (
        <div className="flex items-center gap-3">
          <CalendarClock className="size-5 text-amber-700" />
          <div>
            <div className="font-medium">Next step: a 5-minute call with our team</div>
            <div className="text-xs text-amber-900/75">We&apos;ll text you a time, usually within 24 hours.{summary.noShows > 0 && ` ${summary.attemptsLeft} of ${summary.maxNoShows} chances left.`}</div>
          </div>
        </div>
      )}
    </div>
  );
}
