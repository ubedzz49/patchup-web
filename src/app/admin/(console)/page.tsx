"use client";
import { useState } from "react";
import { useQuery, useQueryClient } from "@tanstack/react-query";
import { toast } from "sonner";
import { BarChart3, PhoneIncoming, MessageCircle, Quote, Star, BadgeCheck, Banknote, CalendarPlus, Flag, Headphones, FileText, FolderOpen, Loader2, MessageSquare, PhoneCall, PhoneMissed, ShieldCheck, Users } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { Dialog, DialogContent, DialogFooter, DialogHeader, DialogTitle } from "@/components/ui/dialog";
import { Avatar } from "@/components/expert-card";
import { CaseStatus, OUTCOME } from "@/components/status";
import { catLabel, langLabel, religionLabel } from "@/content/catalog";
import { api, ApiError, putFile } from "@/lib/api";
import { perMin, rupees, when } from "@/lib/format";
import { cn } from "@/lib/utils";
import { useNow } from "@/lib/use-now";
import { CaseCode } from "@/components/case-code";
import { VerifyCallAdmin, type VerifySummary } from "@/components/verify-call";
import { VoiceRecorder } from "@/components/voice-recorder";
import { AnalyticsTab } from "@/components/analytics";

const TABS = [
  { id: "verify", label: "Verification", icon: ShieldCheck },
  { id: "reports", label: "Reports", icon: Flag },
  { id: "followups", label: "Follow-ups", icon: PhoneCall },
  { id: "calls", label: "Call requests", icon: PhoneIncoming },
  { id: "cases", label: "Cases", icon: FolderOpen },
  { id: "testimonials", label: "Testimonials", icon: Quote },
  { id: "users", label: "Users", icon: Users },
  { id: "money", label: "Money", icon: Banknote },
  { id: "analytics", label: "Analytics", icon: BarChart3 },
  { id: "sms", label: "SMS outbox", icon: MessageSquare },
] as const;

export default function AdminPage() {
  const [tab, setTab] = useState<(typeof TABS)[number]["id"]>("verify");
  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-3xl font-semibold">Operations</h1>
        <p className="text-sm text-muted-foreground">Verify experts within 24 hours, watch cases, and release money.</p>
      </div>
      <div className="flex flex-wrap gap-2 border-b pb-3" role="tablist">
        {TABS.map((t) => (
          <button key={t.id} role="tab" aria-selected={tab === t.id} onClick={() => setTab(t.id)} data-testid={`tab-${t.id}`}
            className={cn("inline-flex items-center gap-2 rounded-full px-4 py-2 text-sm font-medium transition", tab === t.id ? "bg-primary text-primary-foreground" : "text-muted-foreground hover:bg-muted")}>
            <t.icon className="size-4" /> {t.label}
          </button>
        ))}
      </div>
      {tab === "verify" && <Verify />}
      {tab === "reports" && <Reports />}
      {tab === "followups" && <FollowUps />}
      {tab === "calls" && <CallRequests />}
      {tab === "cases" && <Cases />}
      {tab === "testimonials" && <TestimonialsTab />}
      {tab === "users" && <UsersTab />}
      {tab === "money" && <Money />}
      {tab === "analytics" && <AnalyticsTab />}
      {tab === "sms" && <Sms />}
    </div>
  );
}

function Table({ head, children, empty }: { head: string[]; children: React.ReactNode; empty?: boolean }) {
  return (
    <div className="overflow-x-auto rounded-2xl border bg-card">
      <table className="w-full text-sm">
        <thead className="bg-muted/60 text-left text-xs uppercase tracking-wide text-muted-foreground">
          <tr>{head.map((h) => <th key={h} className="px-4 py-3 font-medium">{h}</th>)}</tr>
        </thead>
        <tbody className="divide-y">{children}</tbody>
      </table>
      {empty && <p className="p-8 text-center text-sm text-muted-foreground">Nothing here.</p>}
    </div>
  );
}
const td = "px-4 py-3 align-top";

function Verify() {
  const [status, setStatus] = useState("pending");
  const [open, setOpen] = useState<string | null>(null);
  const now = useNow(60_000);
  const q = useQuery({ queryKey: ["admin-experts", status], queryFn: () => api<{ experts: any[] }>(`/admin/experts?status=${status}`) });
  const calls = useQuery({ queryKey: ["admin-verify-calls"], enabled: status === "pending", queryFn: () => api<{ queue: any[] }>("/admin/verify-calls"), refetchInterval: 30_000 });
  const callOf = (id: string) => calls.data?.queue.find((x) => x.expertId === id);
  return (
    <div className="space-y-4">
      <div className="flex gap-2">
        {["pending", "approved", "rejected", "draft"].map((s) => (
          <Button key={s} size="sm" variant={status === s ? "default" : "outline"} onClick={() => setStatus(s)} className="capitalize">{s}</Button>
        ))}
      </div>
      <Table head={["Expert", "Role", "Rate", "Submitted", ...(status === "pending" ? ["Call"] : []), ""]} empty={q.data?.experts.length === 0}>
        {(q.data?.experts ?? []).map((e) => {
          const c = callOf(e.id);
          const late = e.submittedAt && status === "pending" && !c?.call && !c?.held && now - new Date(e.submittedAt).getTime() > 20 * 3600_000;
          return (
            <tr key={e.id} data-testid="verify-row">
              <td className={td}><div className="flex items-center gap-3"><Avatar name={e.name ?? "?"} role={e.role} /><div><div className="font-medium">{e.name}</div><div className="text-xs text-muted-foreground">{e.qualification}</div></div></div></td>
              <td className={td}>{e.role === "scholar" ? `Scholar · ${religionLabel(e.religion)}` : "Psychologist"}</td>
              <td className={td}>{perMin(e.ratePaise)}</td>
              <td className={td}>{e.submittedAt ? when(e.submittedAt) : "-"}{late && <div className="text-xs font-medium text-destructive">{c?.overdue ? "Over 24h, book a call" : "Near 24h limit"}</div>}</td>
              {status === "pending" && (
                <td className={td} data-testid="verify-call-cell">
                  {c?.held ? <span className="font-medium text-emerald-700">Call done</span> : c?.call ? <span>Booked · {when(c.call.scheduledAt)}</span> : <span className="text-muted-foreground">Needs a call</span>}
                  {c && c.noShows > 0 && <div className="text-xs text-destructive">{c.noShows} of 5 missed</div>}
                </td>
              )}
              <td className={cn(td, "text-right")}><Button size="sm" variant="outline" onClick={() => setOpen(e.id)} data-testid="verify-open">Review</Button></td>
            </tr>
          );
        })}
      </Table>
      <ReviewDialog id={open} onClose={() => setOpen(null)} />
    </div>
  );
}

function ReviewDialog({ id, onClose }: { id: string | null; onClose: () => void }) {
  const qc = useQueryClient();
  const [reason, setReason] = useState("");
  const [busy, setBusy] = useState(false);
  const q = useQuery({ queryKey: ["admin-expert", id], enabled: !!id, queryFn: () => api<{ expert: any; documents: any[]; verifyCall: VerifySummary }>(`/admin/experts/${id}`) });
  const refresh = () => {
    q.refetch();
    qc.invalidateQueries({ queryKey: ["admin-verify-calls"] });
    qc.invalidateQueries({ queryKey: ["admin-experts"] });
  };
  async function decide(approve: boolean) {
    setBusy(true);
    try {
      await api(`/admin/experts/${id}/verify`, { method: "POST", body: { approve, reason: approve ? undefined : reason } });
      toast.success(approve ? "Expert approved and told by SMS" : "Sent back with your reason");
      qc.invalidateQueries({ queryKey: ["admin-experts"] });
      setReason("");
      onClose();
    } catch (e) {
      toast.error((e as ApiError).message);
    } finally {
      setBusy(false);
    }
  }
  const e = q.data?.expert;
  return (
    <Dialog open={!!id} onOpenChange={(o) => !o && onClose()}>
      <DialogContent className="max-h-[90dvh] overflow-y-auto sm:max-w-2xl">
        <DialogHeader><DialogTitle>Review expert</DialogTitle></DialogHeader>
        {!e ? <Loader2 className="mx-auto size-6 animate-spin" /> : (
          <div className="space-y-4 text-sm">
            <div className="flex items-center gap-3">
              <Avatar name={e.name ?? "?"} role={e.role} size="lg" />
              <div>
                <div className="text-lg font-semibold">{e.name}</div>
                <div className="text-muted-foreground">{e.role === "scholar" ? `Scholar · ${religionLabel(e.religion)}` : "Counsellor / psychologist"} · {e.phone}</div>
              </div>
            </div>
            <dl className="grid grid-cols-2 gap-3 rounded-xl bg-muted/50 p-4">
              <div><dt className="text-xs text-muted-foreground">Qualification</dt><dd>{e.qualification || "-"}</dd></div>
              <div><dt className="text-xs text-muted-foreground">Experience</dt><dd>{e.yearsExperience ?? 0} years</dd></div>
              <div><dt className="text-xs text-muted-foreground">Rate</dt><dd>{perMin(e.ratePaise)}</dd></div>
              <div><dt className="text-xs text-muted-foreground">Languages</dt><dd>{(e.languages ?? []).map(langLabel).join(", ")}</dd></div>
              <div className="col-span-2"><dt className="text-xs text-muted-foreground">Case types</dt><dd>{(e.categories ?? []).map((c: string) => catLabel(c)).join(", ")}</dd></div>
            </dl>
            {e.headline && <p className="font-medium">{e.headline}</p>}
            {e.bio && <p className="whitespace-pre-wrap text-muted-foreground">{e.bio}</p>}
            <div>
              <div className="mb-2 font-medium">Documents {e.role === "psychologist" && <span className="text-xs text-muted-foreground">(RCI licence or equivalent required)</span>}</div>
              {q.data!.documents.length === 0 && <p className="text-destructive">No documents uploaded.</p>}
              <ul className="space-y-2">
                {q.data!.documents.map((d) => (
                  <li key={d.id}><a href={d.url} target="_blank" rel="noreferrer" className="inline-flex items-center gap-2 text-primary underline" data-testid="doc-link"><FileText className="size-4" />{d.kind}: {d.fileName}</a></li>
                ))}
              </ul>
            </div>
            {e.verification === "pending" && <VerifyCallAdmin expertId={e.id} summary={q.data!.verifyCall} onChange={refresh} />}
            {e.verification === "pending" && (
              <Textarea placeholder="Reason, if you send it back (the expert sees this)" value={reason} onChange={(ev) => setReason(ev.target.value)} data-testid="reject-reason" />
            )}
          </div>
        )}
        {e?.verification === "pending" && (
          <DialogFooter>
            <Button variant="outline" disabled={busy || !reason.trim()} onClick={() => decide(false)} data-testid="reject">Send back</Button>
            <Button disabled={busy || !q.data?.verifyCall.held} title={q.data?.verifyCall.held ? undefined : "Have the verification call first"} onClick={() => decide(true)} data-testid="approve"><BadgeCheck className="size-4" /> Approve</Button>
          </DialogFooter>
        )}
      </DialogContent>
    </Dialog>
  );
}

function Cases() {
  const q = useQuery({ queryKey: ["admin-cases"], queryFn: () => api<{ cases: any[] }>("/admin/cases") });
  return (
    <Table head={["Case", "Type", "Panel", "Sittings", "Status", "Opened"]} empty={q.data?.cases.length === 0}>
      {(q.data?.cases ?? []).map((c) => (
        <tr key={c.id} data-testid="admin-case">
          <td className={td}><div className="font-medium">{c.display_name ?? c.title}</div><CaseCode code={c.code} className="mt-1" /></td>
          <td className={td}>{catLabel(c.category)}</td>
          <td className={td}>{c.panel || "-"}</td>
          <td className={td}>{c.done} / {c.total}</td>
          <td className={td}><CaseStatus status={c.status} outcome={c.outcome} />{c.outcome && <div className="mt-1 text-xs text-muted-foreground">{OUTCOME[c.outcome]}</div>}</td>
          <td className={td}>{when(c.created_at)}</td>
        </tr>
      ))}
    </Table>
  );
}

function UsersTab() {
  const qc = useQueryClient();
  const [role, setRole] = useState("");
  const [search, setSearch] = useState("");
  const q = useQuery({ queryKey: ["admin-users", role, search], queryFn: () => api<{ users: any[] }>(`/admin/users?${new URLSearchParams({ ...(role && { role }), ...(search && { q: search }) })}`) });
  async function setStatus(id: string, status: string) {
    try {
      await api(`/admin/users/${id}/status`, { method: "POST", body: { status } });
      toast.success(`Marked ${status}`);
      qc.invalidateQueries({ queryKey: ["admin-users"] });
    } catch (e) {
      toast.error((e as ApiError).message);
    }
  }
  return (
    <div className="space-y-4">
      <div className="flex flex-wrap gap-2">
        {[["", "All"], ["user", "Families"], ["psychologist", "Psychologists"], ["scholar", "Scholars"]].map(([r, l]) => (
          <Button key={r} size="sm" variant={role === r ? "default" : "outline"} onClick={() => setRole(r)}>{l}</Button>
        ))}
        <Input className="ml-auto w-60" placeholder="Search name or phone" value={search} onChange={(e) => setSearch(e.target.value)} />
      </div>
      <Table head={["Name", "Phone", "Role", "Faith", "Joined", "Status", ""]} empty={q.data?.users.length === 0}>
        {(q.data?.users ?? []).map((u) => (
          <tr key={u.id} data-testid="admin-user">
            <td className={cn(td, "font-medium")}>{u.name ?? "-"}</td>
            <td className={td}>{u.phone}</td>
            <td className={cn(td, "capitalize")}>{u.role}</td>
            <td className={td}>{religionLabel(u.religion) || "-"}</td>
            <td className={td}>{u.createdAt ? when(u.createdAt) : "-"}</td>
            <td className={cn(td, "capitalize", u.status !== "active" && "font-medium text-destructive")}>{u.status}</td>
            <td className={cn(td, "space-x-1 text-right")}>
              {u.status !== "active" && <Button size="xs" variant="outline" onClick={() => setStatus(u.id, "active")}>Restore</Button>}
              {u.status === "active" && <Button size="xs" variant="outline" onClick={() => setStatus(u.id, "suspended")}>Suspend</Button>}
              {u.status !== "banned" && <Button size="xs" variant="destructive" onClick={() => setStatus(u.id, "banned")}>Ban</Button>}
            </td>
          </tr>
        ))}
      </Table>
    </div>
  );
}

function Money() {
  const qc = useQueryClient();
  const sum = useQuery({ queryKey: ["admin-revenue"], queryFn: () => api<any>("/admin/revenue/summary") });
  const pays = useQuery({ queryKey: ["admin-payments"], queryFn: () => api<{ payments: any[] }>("/admin/payments") });
  const outs = useQuery({ queryKey: ["admin-payouts"], queryFn: () => api<{ payouts: any[] }>("/admin/payouts") });
  async function markPaid(id: string) {
    try {
      await api(`/admin/payouts/${id}/mark-paid`, { method: "POST", body: {} });
      toast.success("Payout marked paid");
      qc.invalidateQueries({ queryKey: ["admin-payouts"] });
      qc.invalidateQueries({ queryKey: ["admin-revenue"] });
    } catch (e) {
      toast.error((e as ApiError).message);
    }
  }
  const s = sum.data;
  const cards = s ? [
    ["Collected", s.collectedPaise], ["Refunded", -s.refundedPaise], ["Platform (20% + no-join 2%)", s.platformPaise], ["Experts earned", s.expertsPaise], ["Payouts due", s.payouts.released ?? 0], ["Payouts paid", s.payouts.paid ?? 0],
  ] : [];
  return (
    <div className="space-y-6">
      <div className="grid gap-3 sm:grid-cols-3 lg:grid-cols-6">
        {cards.map(([l, v]) => (
          <div key={l as string} className="rounded-2xl border bg-card p-4" data-testid="revenue-card">
            <div className="text-xs text-muted-foreground">{l}</div>
            <div className="mt-1 text-xl font-semibold">{rupees(Math.abs(v as number))}</div>
          </div>
        ))}
      </div>
      <h2 className="text-lg font-semibold">Payouts</h2>
      <Table head={["Expert", "Case", "Amount", "Released", "Status", ""]} empty={outs.data?.payouts.length === 0}>
        {(outs.data?.payouts ?? []).map((p) => (
          <tr key={p.id} data-testid="payout-row">
            <td className={cn(td, "font-medium")}>{p.expert_name ?? p.expert_id.slice(0, 8)}</td>
            <td className={cn(td, "font-mono text-xs")}>{p.case_id.slice(0, 8)}</td>
            <td className={td}>{rupees(p.amount_paise)}</td>
            <td className={td}>{when(p.released_at)}</td>
            <td className={cn(td, "capitalize")}>{p.status === "released" ? "Due" : "Paid"}</td>
            <td className={cn(td, "text-right")}>{p.status === "released" && <Button size="xs" onClick={() => markPaid(p.id)} data-testid="mark-paid">Mark paid</Button>}</td>
          </tr>
        ))}
      </Table>
      <h2 className="text-lg font-semibold">Payments</h2>
      <Table head={["Sitting", "Minutes", "Amount", "Refunded", "Status", "When"]} empty={pays.data?.payments.length === 0}>
        {(pays.data?.payments ?? []).map((p) => (
          <tr key={p.id}>
            <td className={td}>{p.label}</td>
            <td className={td}>{p.minutes}</td>
            <td className={td}>{rupees(p.amount_paise)}</td>
            <td className={td}>{p.refunded_paise ? rupees(p.refunded_paise) : "-"}</td>
            <td className={cn(td, "capitalize")}>{p.status}</td>
            <td className={td}>{when(p.created_at)}</td>
          </tr>
        ))}
      </Table>
    </div>
  );
}

function Sms() {
  const [phone, setPhone] = useState("");
  const q = useQuery({ queryKey: ["admin-sms", phone], queryFn: () => api<{ items: any[] }>(`/admin/sms${phone.length === 10 ? `?phone=${phone}` : ""}`), refetchInterval: 10000 });
  return (
    <div className="space-y-4">
      <Input className="w-60" placeholder="Filter by phone" inputMode="numeric" maxLength={10} value={phone} onChange={(e) => setPhone(e.target.value.replace(/\D/g, ""))} />
      <Table head={["To", "Template", "Message", "Status", "When"]} empty={q.data?.items.length === 0}>
        {(q.data?.items ?? []).map((m) => (
          <tr key={m.id}>
            <td className={td}>{m.phone}{m.channel === "whatsapp" && <span className="mt-1 flex items-center gap-1 text-xs font-medium text-[#1f8f4e]"><MessageCircle className="size-3" /> WhatsApp</span>}</td>
            <td className={cn(td, "font-mono text-xs")}>{m.template}</td>
            <td className={cn(td, "max-w-md")}>{m.body}</td>
            <td className={cn(td, "capitalize")}>{m.status}</td>
            <td className={td}>{when(m.created_at)}</td>
          </tr>
        ))}
      </Table>
    </div>
  );
}

const REASON: Record<string, string> = {
  unprofessional: "Unprofessional", biased: "Took sides", no_show: "Didn't show up", pressure: "Pressure", privacy: "Privacy", abuse: "Abuse", threats: "Threats", bias_demand: "Demanded sides", other: "Other",
};
const SOURCE: Record<string, string> = { manual: "Report", rating: "Low rating", stopped_sitting: "Sitting stopped" };

function Reports() {
  const [status, setStatus] = useState("open");
  const [open, setOpen] = useState<any | null>(null);
  const q = useQuery({ queryKey: ["admin-reports", status], queryFn: () => api<{ reports: any[] }>(`/admin/reports?status=${status}`) });
  return (
    <div className="space-y-4">
      <div className="flex gap-2">
        {["open", "confirmed", "dismissed"].map((s) => (
          <Button key={s} size="sm" variant={status === s ? "default" : "outline"} onClick={() => setStatus(s)} className="capitalize">{s}</Button>
        ))}
      </div>
      <Table head={["About", "From", "Reason", "Case", "When", ""]} empty={q.data?.reports.length === 0}>
        {(q.data?.reports ?? []).map((r) => (
          <tr key={r.id} data-testid="report-row">
            <td className={td}><div className="font-medium">{r.against.name}</div><div className="text-xs capitalize text-muted-foreground">{r.against.kind === "user" ? "family" : "expert"}</div></td>
            <td className={td}>{r.reporter.name}</td>
            <td className={td}><span className="rounded-full bg-destructive/10 px-2 py-0.5 text-xs font-medium text-destructive">{REASON[r.reason] ?? r.reason}</span><div className="mt-1 text-xs text-muted-foreground">{SOURCE[r.source]}</div></td>
            <td className={td}><div>{r.caseTitle}</div><CaseCode code={r.caseCode} className="mt-1" /></td>
            <td className={td}>{when(r.createdAt)}</td>
            <td className={cn(td, "text-right")}><Button size="sm" variant="outline" onClick={() => setOpen(r)} data-testid="report-open">Review</Button></td>
          </tr>
        ))}
      </Table>
      {open && <ReportReview report={open} onClose={() => setOpen(null)} />}
    </div>
  );
}

function ReportReview({ report, onClose }: { report: any; onClose: () => void }) {
  const qc = useQueryClient();
  const [note, setNote] = useState("");
  const [busy, setBusy] = useState(false);
  const q = useQuery({ queryKey: ["admin-report", report.id], queryFn: () => api<{ messages: any[]; sittings: any[]; recordings: any[] }>(`/admin/reports/${report.id}`) });
  async function decide(decision: "confirm" | "dismiss") {
    setBusy(true);
    try {
      const r = await api<{ caseClosed: boolean }>(`/admin/reports/${report.id}/resolve`, { body: { decision, note } });
      toast.success(decision === "dismiss" ? "Report dismissed" : r.caseClosed ? "Confirmed. Case closed, transcript sent to everyone in the case." : "Report confirmed");
      qc.invalidateQueries({ queryKey: ["admin-reports"] });
      onClose();
    } catch (e) {
      toast.error((e as ApiError).message);
      setBusy(false);
    }
  }
  const closesCase = report.against.kind === "user" && report.caseStatus === "active";
  return (
    <Dialog open onOpenChange={(o) => !o && onClose()}>
      <DialogContent className="max-h-[90dvh] overflow-y-auto sm:max-w-3xl">
        <DialogHeader><DialogTitle>Report: {REASON[report.reason] ?? report.reason} · {report.caseTitle}</DialogTitle></DialogHeader>
        <div className="space-y-4 text-sm">
          <div className="rounded-xl bg-muted/50 p-4">
            <div className="text-xs text-muted-foreground">{report.reporter.name} about {report.against.name} · {SOURCE[report.source]} · {when(report.createdAt)}</div>
            <p className="mt-2 whitespace-pre-wrap">{report.details}</p>
          </div>
          {!q.data ? <Loader2 className="mx-auto size-5 animate-spin" /> : (
            <div className="grid gap-4 md:grid-cols-2">
              <div>
                <div className="mb-2 font-medium">Case chat</div>
                <ol className="max-h-72 space-y-1.5 overflow-y-auto rounded-xl border p-2" data-testid="report-chat">
                  {q.data.messages.map((m, i) => (
                    <li key={i} className={cn("rounded-lg p-2 text-xs", m.sender_kind === "system" ? "bg-muted text-muted-foreground" : "bg-card")}>
                      {m.sender_kind !== "system" && <span className="font-medium">{m.sender_name}: </span>}{m.body}
                    </li>
                  ))}
                </ol>
              </div>
              <div className="space-y-3">
                <div>
                  <div className="mb-2 font-medium">Sittings</div>
                  <ul className="space-y-1 text-xs">
                    {q.data.sittings.filter((s) => s.status !== "planned").map((s) => (
                      <li key={s.id} className="flex justify-between gap-2"><span>{s.label}</span><span className="text-muted-foreground">{s.status}{s.actual_minutes != null ? ` · ${s.actual_minutes} min` : ""}{s.stopped_reason ? ` · stopped: ${REASON[s.stopped_reason] ?? s.stopped_reason}` : ""}</span></li>
                    ))}
                  </ul>
                </div>
                <div>
                  <div className="mb-2 flex items-center gap-1 font-medium"><Headphones className="size-4" /> Recordings</div>
                  {q.data.recordings.length === 0 && <p className="text-xs text-muted-foreground">None.</p>}
                  {q.data.recordings.map((r) => (
                    <div key={r.id} className="mb-2">
                      <div className="text-xs text-muted-foreground">{r.label} · {r.speaker}</div>
                      <audio controls preload="none" src={r.url} className="h-8 w-full" />
                    </div>
                  ))}
                </div>
              </div>
            </div>
          )}
          {report.status === "open" && (
            <>
              <Textarea placeholder="Your decision note (kept on record)" value={note} onChange={(e) => setNote(e.target.value)} data-testid="resolve-note" />
              {closesCase && <p className="rounded-xl bg-destructive/10 p-3 text-xs text-destructive">Confirming closes this case for a conduct breach: no refund for paid sittings, and the chat transcript is sent to everyone in the case by SMS.</p>}
            </>
          )}
        </div>
        {report.status === "open" && (
          <DialogFooter>
            <Button variant="outline" disabled={busy || note.trim().length < 3} onClick={() => decide("dismiss")} data-testid="dismiss-report">Dismiss</Button>
            <Button variant="destructive" disabled={busy || note.trim().length < 3} onClick={() => decide("confirm")} data-testid="confirm-report">Confirm</Button>
          </DialogFooter>
        )}
      </DialogContent>
    </Dialog>
  );
}

// cases that hit day 30 while waiting on the family: call them, then extend once or close
function FollowUps() {
  const qc = useQueryClient();
  const q = useQuery({ queryKey: ["admin-stalled"], queryFn: () => api<{ cases: any[] }>("/admin/cases/stalled"), refetchInterval: 30_000 });
  const [notes, setNotes] = useState<Record<string, string>>({});
  const [closing, setClosing] = useState<{ id: string; refund: boolean } | null>(null);
  const [busy, setBusy] = useState(false);
  const now = useNow(60_000);
  async function act(path: string, body: unknown, ok: string) {
    setBusy(true);
    try {
      await api(path, { body });
      toast.success(ok);
      qc.invalidateQueries({ queryKey: ["admin-stalled"] });
      qc.invalidateQueries({ queryKey: ["admin-cases"] });
    } catch (e) {
      toast.error((e as ApiError).message);
    } finally {
      setBusy(false);
    }
  }
  const logCall = (id: string, reached: boolean) =>
    act(`/admin/cases/${id}/contacts`, { reached, note: notes[id] ?? "" }, reached ? "Call logged. The automatic close is off; you decide." : "Logged as no answer").then(() => setNotes((n) => ({ ...n, [id]: "" })));
  const cases = q.data?.cases ?? [];
  return (
    <div className="space-y-4">
      <p className="text-sm text-muted-foreground">Cases that reached day 30 with sittings still waiting on the family. Call them, then give 15 more days (once) or close. If nobody reaches them within 7 days, the case closes on its own without a refund for paid sittings that weren&apos;t held.</p>
      {cases.length === 0 && <div className="rounded-2xl border bg-card p-8 text-center text-sm text-muted-foreground">No families to follow up with. Lovely.</div>}
      {cases.map((c) => {
        const hoursLeft = c.autoCloseAt ? Math.max(0, Math.round((new Date(c.autoCloseAt).getTime() - now) / 3600_000)) : null;
        return (
          <div key={c.id} className="space-y-4 rounded-2xl border bg-card p-5" data-testid="followup-row">
            <div className="flex flex-wrap items-start justify-between gap-3">
              <div>
                <div className="font-semibold">{c.displayName}</div>
                <div className="mt-1 flex flex-wrap items-center gap-2 text-xs text-muted-foreground">
                  <CaseCode code={c.code} />
                  <span>{c.owner.name} · {c.owner.phone}</span>
                  <span>· paused {when(c.stalledAt)}</span>
                  <span>· {c.sittingsDone} of {c.sittingsTotal} sittings done</span>
                </div>
                {c.unresponsiveExperts.length > 0 && <div className="mt-1 text-xs text-destructive">Also waiting on: {c.unresponsiveExperts.join(", ")} (never picked a time)</div>}
              </div>
              {c.reached ? (
                <span className="rounded-full bg-emerald-100 px-3 py-1 text-xs font-medium text-emerald-900">Family reached · your call</span>
              ) : (
                <span className={cn("rounded-full px-3 py-1 text-xs font-medium", hoursLeft !== null && hoursLeft < 48 ? "bg-rose-100 text-rose-900" : "bg-amber-100 text-amber-900")} data-testid="followup-autoclose">
                  Closes without refund in {hoursLeft! >= 24 ? `${Math.floor(hoursLeft! / 24)}d ${hoursLeft! % 24}h` : `${hoursLeft}h`}
                </span>
              )}
            </div>
            {c.contacts.length > 0 && (
              <ul className="space-y-1 rounded-xl bg-muted/50 p-3 text-xs">
                {c.contacts.map((k: any) => (
                  <li key={k.id} className="flex gap-2">
                    <span className="shrink-0 text-muted-foreground">{when(k.createdAt)}</span>
                    <span className={k.reached ? "text-emerald-700" : "text-muted-foreground"}>{k.reached ? "Spoke to them" : "No answer"}</span>
                    {k.note && <span>· {k.note}</span>}
                  </li>
                ))}
              </ul>
            )}
            <div className="flex flex-wrap items-center gap-2">
              <Input className="min-w-56 flex-1" placeholder="What happened on the call? (optional)" value={notes[c.id] ?? ""} onChange={(e) => setNotes((n) => ({ ...n, [c.id]: e.target.value }))} data-testid="followup-note" />
              <Button size="sm" variant="outline" disabled={busy} onClick={() => logCall(c.id, true)} data-testid="followup-reached"><PhoneCall className="size-4" /> Spoke to them</Button>
              <Button size="sm" variant="outline" disabled={busy} onClick={() => logCall(c.id, false)} data-testid="followup-noanswer"><PhoneMissed className="size-4" /> No answer</Button>
            </div>
            <div className="flex flex-wrap gap-2 border-t pt-4">
              <Button size="sm" disabled={busy || !c.canExtend} title={c.canExtend ? undefined : "Already extended once"} onClick={() => act(`/admin/cases/${c.id}/extend`, {}, "15 more days given. The family got an SMS.")} data-testid="followup-extend">
                <CalendarPlus className="size-4" /> Give 15 more days
              </Button>
              <Button size="sm" variant="outline" disabled={busy} onClick={() => setClosing({ id: c.id, refund: true })} data-testid="followup-close-refund">Close with refund</Button>
              <Button size="sm" variant="ghost" className="text-destructive" disabled={busy} onClick={() => setClosing({ id: c.id, refund: false })} data-testid="followup-close-forfeit">Close without refund</Button>
            </div>
          </div>
        );
      })}
      <Dialog open={!!closing} onOpenChange={(o) => !o && setClosing(null)}>
        <DialogContent>
          <DialogHeader><DialogTitle>{closing?.refund ? "Close with a refund?" : "Close without a refund?"}</DialogTitle></DialogHeader>
          <p className="text-sm text-muted-foreground">
            {closing?.refund
              ? "The case closes as “Time ran out”. Anything paid for sittings that weren't held goes back to the family. Experts keep what they earned for the minutes they sat."
              : "Use this when the case doesn't look genuine or the family stopped responding. Sittings that were paid but not held are kept by Patch Up. Experts keep what they earned for the minutes they sat."}
          </p>
          <DialogFooter>
            <Button variant="outline" onClick={() => setClosing(null)}>Not now</Button>
            <Button variant={closing?.refund ? "default" : "destructive"} disabled={busy} data-testid="followup-close-confirm"
              onClick={() => closing && act(`/admin/cases/${closing.id}/stall-close`, { refund: closing.refund }, "Case closed. The family got an SMS.").then(() => setClosing(null))}>
              {busy && <Loader2 className="size-4 animate-spin" />} Close case
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </div>
  );
}

// families' public words about experts: shown on profiles and the homepage, hidden here if needed
function TestimonialsTab() {
  const q = useQuery({ queryKey: ["admin-testimonials"], queryFn: () => api<{ testimonials: { id: string; stars: number; body: string; hidden: boolean; createdAt: string; caseCode: string; category: string; expertName: string }[] }>("/admin/testimonials") });
  const rows = q.data?.testimonials ?? [];
  async function toggle(id: string, hidden: boolean) {
    try {
      await api(`/admin/testimonials/${id}/hide`, { body: { hidden } });
      toast.success(hidden ? "Hidden from the public" : "Showing again");
      q.refetch();
    } catch (e) {
      toast.error((e as ApiError).message);
    }
  }
  return (
    <div className="space-y-3">
      <p className="text-sm text-muted-foreground">Families can leave a few kind words with a 4★ or 5★ rating. They appear on the expert&apos;s profile and the homepage without any names. Hide anything that names people or shares private details.</p>
      <Table head={["Words", "About", "Case", "When", ""]} empty={!rows.length}>
        {rows.map((t) => (
          <tr key={t.id} className={cn(t.hidden && "opacity-50")} data-testid="testimonial-row">
            <td className={cn(td, "max-w-md")}>
              <div className="mb-1 inline-flex">{Array.from({ length: t.stars }).map((_, i) => <Star key={i} className="size-3 fill-gold text-gold" />)}</div>
              <div>“{t.body}”</div>
            </td>
            <td className={td}>{t.expertName}</td>
            <td className={td}><CaseCode code={t.caseCode} /><div className="text-xs text-muted-foreground">{catLabel(t.category)}</div></td>
            <td className={cn(td, "whitespace-nowrap text-xs text-muted-foreground")}>{when(t.createdAt)}</td>
            <td className={td}>
              <Button size="sm" variant="outline" onClick={() => toggle(t.id, !t.hidden)} data-testid="testimonial-toggle">{t.hidden ? "Show" : "Hide"}</Button>
            </td>
          </tr>
        ))}
      </Table>
    </div>
  );
}

// v4: "Call me instead" and "Explain Patch Up first" requests. Call, log what happened, and for an
// intake call record or upload the conversation: it follows the caller into the case they register
function CallRequests() {
  const [all, setAll] = useState(false);
  const q = useQuery({ queryKey: ["admin-callbacks", all], queryFn: () => api<{ callbacks: any[] }>(`/admin/callbacks${all ? "?status=all" : ""}`), refetchInterval: 15000 });
  const rows = q.data?.callbacks ?? [];
  return (
    <div className="space-y-4">
      <div className="flex flex-wrap items-center gap-3">
        <p className="flex-1 text-sm text-muted-foreground">People who asked us to call. Explain calls are booked for a time; intake calls want help starting a case. Try to call intake requests within a day.</p>
        <Button size="sm" variant="outline" onClick={() => setAll((a) => !a)}>{all ? "Show open only" : "Show all"}</Button>
      </div>
      {rows.length === 0 && <p className="rounded-2xl border bg-card p-8 text-center text-sm text-muted-foreground">No one is waiting for a call.</p>}
      <div className="grid gap-4 lg:grid-cols-2">
        {rows.map((c) => <CallRequestCard key={c.id} c={c} onChange={() => q.refetch()} />)}
      </div>
    </div>
  );
}

function CallRequestCard({ c, onChange }: { c: any; onChange: () => void }) {
  const [note, setNote] = useState(c.adminNote ?? "");
  const [busy, setBusy] = useState<string | null>(null);
  const [audio, setAudio] = useState<Blob | null>(null);
  const open = c.status === "new" || c.status === "no_answer";
  async function act(status: string) {
    setBusy(status);
    try {
      await api(`/admin/callbacks/${c.id}`, { body: { status, ...(note.trim() ? { note: note.trim() } : {}) } });
      toast.success(status === "done" ? "Logged. Thank you for calling." : status === "no_answer" ? "Logged. They got an SMS that we tried." : "Closed");
      onChange();
    } catch (e) {
      toast.error((e as ApiError).message);
    } finally {
      setBusy(null);
    }
  }
  async function upload(file: Blob) {
    setBusy("rec");
    try {
      const type = file.type && ["audio/webm", "audio/ogg", "audio/mp4", "audio/mpeg", "audio/wav"].includes(file.type.split(";")[0]) ? file.type.split(";")[0] : "audio/webm";
      const u = await api<{ key: string; uploadUrl: string }>(`/admin/callbacks/${c.id}/recording-url`, { body: { contentType: type } });
      await putFile(u.uploadUrl, file, type);
      await api(`/admin/callbacks/${c.id}/recording`, { body: { key: u.key } });
      toast.success("Recording saved. It will travel with their case.");
      setAudio(null);
      onChange();
    } catch (e) {
      toast.error((e as ApiError).message);
    } finally {
      setBusy(null);
    }
  }
  return (
    <div className={cn("rounded-2xl border bg-card p-5", !open && "opacity-80")} data-testid="callback-row">
      <div className="flex flex-wrap items-start gap-3">
        <span className={cn("grid size-10 place-items-center rounded-xl", c.kind === "explain" ? "bg-gold/20 text-[#9a7420]" : "bg-primary/10 text-primary")}>
          {c.kind === "explain" ? <CalendarPlus className="size-5" /> : <PhoneIncoming className="size-5" />}
        </span>
        <div className="min-w-0 flex-1">
          <div className="font-semibold">{c.name} <span className="font-normal text-muted-foreground">· {c.phone}</span></div>
          <div className="text-xs text-muted-foreground">
            {c.kind === "explain" ? `Explain call · ${when(c.slotAt)}` : `Wants help starting a case${c.bestTime ? ` · best time: ${c.bestTime}` : ""}`} · {langLabel(c.language)} · asked {when(c.createdAt)}
          </div>
        </div>
        <span className={cn("rounded-full px-2.5 py-0.5 text-xs font-medium", c.status === "done" ? "bg-emerald-100 text-emerald-800" : c.status === "no_answer" ? "bg-amber-100 text-amber-900" : c.status === "closed" ? "bg-muted text-muted-foreground" : "bg-primary/10 text-primary")}>
          {c.status === "new" ? "Waiting" : c.status === "no_answer" ? `No answer ×${c.attempts}` : c.status === "done" ? "Called" : "Closed"}
        </span>
      </div>
      {c.note && <p className="mt-3 rounded-xl bg-muted/60 p-3 text-sm">“{c.note}”</p>}
      {c.caseCode && <p className="mt-2 text-xs text-emerald-800">Registered case <CaseCode code={c.caseCode} /> · our notes and recording are on it</p>}
      <Textarea className="mt-3" rows={3} value={note} onChange={(e) => setNote(e.target.value)} placeholder={c.kind === "intake" ? "What did they tell you? These notes go to their panel." : "How did the call go?"} data-testid="callback-note" />
      {c.kind === "intake" && (
        <div className="mt-3 space-y-2">
          {c.recordingUrl && <audio controls src={c.recordingUrl} className="w-full" data-testid="callback-recording" />}
          {!c.recordingUrl && (
            <>
              <div className="text-xs font-medium text-muted-foreground">Record the call (on speaker) or upload a recording, with their permission</div>
              <VoiceRecorder value={audio} onChange={setAudio} />
              <div className="flex flex-wrap items-center gap-2">
                {audio && <Button size="sm" disabled={!!busy} onClick={() => upload(audio)} data-testid="callback-save-recording">{busy === "rec" && <Loader2 className="size-4 animate-spin" />} Save recording</Button>}
                <label className="cursor-pointer text-xs text-primary underline">
                  or upload a file
                  <input type="file" accept="audio/*" className="hidden" data-testid="callback-file" onChange={(e) => e.target.files?.[0] && upload(e.target.files[0])} />
                </label>
              </div>
            </>
          )}
        </div>
      )}
      {open && (
        <div className="mt-3 flex flex-wrap gap-2">
          <Button size="sm" disabled={!!busy} onClick={() => act("done")} data-testid="callback-done-btn"><PhoneCall className="size-4" /> We spoke</Button>
          <Button size="sm" variant="outline" disabled={!!busy} onClick={() => act("no_answer")} data-testid="callback-noanswer"><PhoneMissed className="size-4" /> No answer</Button>
          <Button size="sm" variant="ghost" disabled={!!busy} onClick={() => act("closed")}>Close</Button>
        </div>
      )}
      {!open && c.status === "done" && note.trim() !== (c.adminNote ?? "") && (
        <Button size="sm" variant="outline" className="mt-3" disabled={!!busy} onClick={() => act("done")}>Save notes</Button>
      )}
    </div>
  );
}
