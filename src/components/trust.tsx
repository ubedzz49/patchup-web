"use client";
// v2 trust and safety UI: rating cards, reports, the safety stop in a call, recordings
import { useState } from "react";
import { useQuery } from "@tanstack/react-query";
import { motion } from "motion/react";
import { toast } from "sonner";
import { Flag, Headphones, Loader2, ShieldAlert, Star } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Textarea } from "@/components/ui/textarea";
import { Dialog, DialogContent, DialogDescription, DialogFooter, DialogHeader, DialogTitle } from "@/components/ui/dialog";
import { Avatar } from "./expert-card";
import { Chip } from "./chip";
import { api, ApiError } from "@/lib/api";
import { when } from "@/lib/format";
import { cn } from "@/lib/utils";

export const USER_REASONS: [string, string][] = [
  ["unprofessional", "Unprofessional"], ["biased", "Took sides"], ["no_show", "Didn't show up"], ["pressure", "Pressured us"], ["privacy", "Privacy worry"], ["other", "Something else"],
];
export const EXPERT_REASONS: [string, string][] = [
  ["abuse", "Abusive language"], ["threats", "Threats"], ["pressure", "Pressuring the other person"], ["bias_demand", "Demanded we take sides"], ["other", "Something else"],
];

export function Stars({ value, onChange, size = "md" }: { value: number; onChange?: (n: number) => void; size?: "sm" | "md" }) {
  return (
    <div className="flex gap-1" role={onChange ? "radiogroup" : undefined}>
      {[1, 2, 3, 4, 5].map((n) => (
        <button key={n} type="button" disabled={!onChange} onClick={() => onChange?.(n)} aria-label={`${n} star${n > 1 ? "s" : ""}`} data-testid={onChange ? `star-${n}` : undefined}
          className={cn("transition", onChange && "hover:scale-110")}>
          <Star className={cn(size === "sm" ? "size-3.5" : "size-7", n <= value ? "fill-gold text-gold" : "text-muted-foreground/40")} />
        </button>
      ))}
    </div>
  );
}

// a separate card per expert once the case is closed; two stars or fewer asks what went wrong
export function RatePanel({ caseId, experts }: { caseId: string; experts: { id: string; name: string; kind: string }[] }) {
  const q = useQuery({ queryKey: ["ratings", caseId], queryFn: () => api<{ ratings: { expertId: string; stars: number; comment: string }[] }>(`/cases/${caseId}/ratings`) });
  if (!q.data) return null;
  const done = new Map(q.data.ratings.map((r) => [r.expertId, r]));
  return (
    <section className="space-y-3" data-testid="rate-panel">
      <div>
        <h2 className="text-xl font-semibold">How was your panel?</h2>
        <p className="text-sm text-muted-foreground">Rate each person separately. It helps the next family choose well.</p>
      </div>
      <div className="grid gap-4 md:grid-cols-2">
        {experts.map((e) => <RateCard key={e.id} caseId={caseId} expert={e} done={done.get(e.id)} onDone={() => q.refetch()} />)}
      </div>
    </section>
  );
}

function RateCard({ caseId, expert, done, onDone }: { caseId: string; expert: { id: string; name: string; kind: string }; done?: { stars: number; comment: string }; onDone: () => void }) {
  const [stars, setStars] = useState(0);
  const [comment, setComment] = useState("");
  const [testimonial, setTestimonial] = useState("");
  const [reason, setReason] = useState<string | null>(null);
  const [details, setDetails] = useState("");
  const [busy, setBusy] = useState(false);
  const low = stars > 0 && stars <= 2;
  async function submit() {
    setBusy(true);
    try {
      await api(`/cases/${caseId}/ratings`, { body: { expertId: expert.id, stars, comment: comment.trim() || undefined, testimonial: stars >= 4 && testimonial.trim() ? testimonial.trim() : undefined, problem: low ? { reason, details } : undefined } });
      toast.success(low ? "Thank you. Our team will look into what went wrong." : "Thank you for rating");
      onDone();
    } catch (e) {
      toast.error((e as ApiError).message);
    } finally {
      setBusy(false);
    }
  }
  return (
    <motion.div layout className="rounded-3xl border bg-card p-5" data-testid="rate-card">
      <div className="flex items-center gap-3">
        <Avatar name={expert.name} role={expert.kind} />
        <div>
          <div className="font-semibold">{expert.name}</div>
          <div className="text-xs text-muted-foreground">{expert.kind === "scholar" ? "Scholar" : "Psychologist"}</div>
        </div>
      </div>
      {done ? (
        <div className="mt-4 space-y-1">
          <Stars value={done.stars} />
          {done.comment && <p className="text-sm text-muted-foreground">“{done.comment}”</p>}
          <p className="text-xs text-muted-foreground">Rated. Thank you.</p>
        </div>
      ) : (
        <div className="mt-4 space-y-3">
          <Stars value={stars} onChange={setStars} />
          {stars > 0 && !low && <Textarea rows={2} placeholder="Anything you'd like to tell them? (optional, only they see it)" value={comment} onChange={(e) => setComment(e.target.value)} maxLength={1000} data-testid="rate-comment" />}
          {stars >= 4 && (
            <div className="space-y-1.5 rounded-2xl border border-gold/40 bg-accent/40 p-3">
              <div className="text-sm font-medium">Help another family find {expert.name.split(" ").slice(0, 2).join(" ")}</div>
              <p className="text-xs text-muted-foreground">A few words on their public profile. We never show your name or your case.</p>
              <Textarea rows={2} placeholder="She helped us listen to each other again…" value={testimonial} onChange={(e) => setTestimonial(e.target.value)} maxLength={600} data-testid="rate-testimonial" />
            </div>
          )}
          {low && (
            <div className="space-y-2 rounded-2xl bg-muted/60 p-3">
              <div className="text-sm font-medium">We&apos;re sorry. What went wrong?</div>
              <div className="flex flex-wrap gap-2">
                {USER_REASONS.map(([id, label]) => <Chip key={id} active={reason === id} onClick={() => setReason(id)} testId={`problem-${id}`}>{label}</Chip>)}
              </div>
              <Textarea rows={3} placeholder="Tell us a little more (this opens a report our team reviews)" value={details} onChange={(e) => setDetails(e.target.value)} maxLength={2000} data-testid="problem-details" />
            </div>
          )}
          <Button size="sm" disabled={busy || stars === 0 || (low && (!reason || details.trim().length < 10))} onClick={submit} data-testid="rate-submit">
            {busy && <Loader2 className="size-4 animate-spin" />} Submit rating
          </Button>
        </div>
      )}
    </motion.div>
  );
}

// the family about an expert, or an expert about the family
export function ReportDialog({ caseId, target, onClose }: { caseId: string; target: { kind: "expert"; id: string; name: string } | { kind: "user" }; onClose: () => void }) {
  const [reason, setReason] = useState<string | null>(null);
  const [details, setDetails] = useState("");
  const [busy, setBusy] = useState(false);
  const reasons = target.kind === "expert" ? USER_REASONS : EXPERT_REASONS;
  async function send() {
    setBusy(true);
    try {
      await api(`/cases/${caseId}/reports`, { body: { expertId: target.kind === "expert" ? target.id : undefined, reason, details } });
      toast.success("Report sent. Our team reviews every report, usually within a day.");
      onClose();
    } catch (e) {
      toast.error((e as ApiError).message);
    } finally {
      setBusy(false);
    }
  }
  return (
    <Dialog open onOpenChange={(o) => !o && onClose()}>
      <DialogContent>
        <DialogHeader>
          <DialogTitle className="flex items-center gap-2"><Flag className="size-5 text-primary" /> {target.kind === "expert" ? `Report a problem with ${target.name}` : "Report a concern about this family"}</DialogTitle>
          <DialogDescription>
            {target.kind === "expert" ? "Only our team sees this. The expert is not told who reported." : "If our team confirms abuse, pressure or demands to take sides, the case closes as the terms say: no refund, and the chat is shared with every party."}
          </DialogDescription>
        </DialogHeader>
        <div className="flex flex-wrap gap-2">
          {reasons.map(([id, label]) => <Chip key={id} active={reason === id} onClick={() => setReason(id)} testId={`reason-${id}`}>{label}</Chip>)}
        </div>
        <Textarea rows={4} placeholder="What happened? Dates and words help." value={details} onChange={(e) => setDetails(e.target.value)} maxLength={2000} data-testid="report-details" />
        <DialogFooter>
          <Button variant="ghost" onClick={onClose}>Cancel</Button>
          <Button disabled={busy || !reason || details.trim().length < 10} onClick={send} data-testid="report-send">Send report</Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  );
}

// an expert stops a live sitting for safety: the room ends for everyone and a report opens
export function StopDialog({ onStop, onClose }: { onStop: (reason: string, details: string) => Promise<void>; onClose: () => void }) {
  const [reason, setReason] = useState<string | null>(null);
  const [details, setDetails] = useState("");
  const [busy, setBusy] = useState(false);
  return (
    <Dialog open onOpenChange={(o) => !o && onClose()}>
      <DialogContent className="z-[120]">
        <DialogHeader>
          <DialogTitle className="flex items-center gap-2"><ShieldAlert className="size-5 text-destructive" /> Stop this sitting for safety</DialogTitle>
          <DialogDescription>The room ends for everyone now and our team reviews the recording and chat.</DialogDescription>
        </DialogHeader>
        <div className="flex flex-wrap gap-2">
          {EXPERT_REASONS.map(([id, label]) => <Chip key={id} active={reason === id} onClick={() => setReason(id)} testId={`stop-${id}`}>{label}</Chip>)}
        </div>
        <Textarea rows={3} placeholder="What happened?" value={details} onChange={(e) => setDetails(e.target.value)} maxLength={2000} data-testid="stop-details" />
        <DialogFooter>
          <Button variant="ghost" onClick={onClose}>Keep going</Button>
          <Button variant="destructive" disabled={busy || !reason || details.trim().length < 10} data-testid="stop-confirm"
            onClick={async () => { setBusy(true); try { await onStop(reason!, details); } catch (e) { toast.error((e as ApiError).message); setBusy(false); } }}>
            Stop sitting
          </Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  );
}

// watch-only: played inline, no download control, the viewer's name over the player
export function RecordingsCard({ source, viewer }: { source: string; viewer: string }) {
  const q = useQuery({ queryKey: ["recordings", source], queryFn: () => api<{ shared: boolean; recordings: { id: string; label: string; speaker: string; startedAt: string; url: string }[]; purgedAt?: string | null }>(source, { auth: !source.startsWith("/public") }), staleTime: 5 * 60_000 });
  if (!q.data || !q.data.shared) return null;
  const bySitting = new Map<string, typeof q.data.recordings>();
  for (const r of q.data.recordings) bySitting.set(r.label, [...(bySitting.get(r.label) ?? []), r]);
  return (
    <div className="rounded-3xl border bg-card p-5" data-testid="recordings">
      <h3 className="mb-1 flex items-center gap-2 text-sm font-semibold"><Headphones className="size-4" /> Recordings</h3>
      <p className="mb-3 text-xs text-muted-foreground">For listening only. Deleted 3 days after the last sitting.</p>
      {q.data.purgedAt && <p className="text-sm text-muted-foreground">These recordings were deleted on {when(q.data.purgedAt)} as promised.</p>}
      {!q.data.purgedAt && q.data.recordings.length === 0 && <p className="text-sm text-muted-foreground">Recordings appear here after a sitting.</p>}
      <div className="space-y-4">
        {[...bySitting].map(([label, recs]) => (
          <div key={label}>
            <div className="mb-1 text-xs font-medium text-muted-foreground">{label}</div>
            {recs.map((r) => (
              <div key={r.id} className="relative mb-2 select-none rounded-xl bg-muted/50 p-2" onContextMenu={(e) => e.preventDefault()}>
                <div className="mb-1 flex justify-between text-xs"><span>{r.speaker}</span><span className="text-muted-foreground">{when(r.startedAt)}</span></div>
                <audio controls controlsList="nodownload noplaybackrate" preload="none" src={r.url} className="h-9 w-full" data-testid="recording-audio" />
                <span className="pointer-events-none absolute inset-0 flex items-center justify-center text-[10px] font-medium uppercase tracking-widest text-foreground/10">{viewer}</span>
              </div>
            ))}
          </div>
        ))}
      </div>
    </div>
  );
}
