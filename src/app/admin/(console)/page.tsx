"use client";
import { useState } from "react";
import { useQuery, useQueryClient } from "@tanstack/react-query";
import { toast } from "sonner";
import { BadgeCheck, Banknote, FileText, FolderOpen, Loader2, MessageSquare, ShieldCheck, Users } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { Dialog, DialogContent, DialogFooter, DialogHeader, DialogTitle } from "@/components/ui/dialog";
import { Avatar } from "@/components/expert-card";
import { CaseStatus, OUTCOME } from "@/components/status";
import { catLabel, langLabel, religionLabel } from "@/content/catalog";
import { api, ApiError } from "@/lib/api";
import { perMin, rupees, when } from "@/lib/format";
import { cn } from "@/lib/utils";
import { useNow } from "@/lib/use-now";

const TABS = [
  { id: "verify", label: "Verification", icon: ShieldCheck },
  { id: "cases", label: "Cases", icon: FolderOpen },
  { id: "users", label: "Users", icon: Users },
  { id: "money", label: "Money", icon: Banknote },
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
      {tab === "cases" && <Cases />}
      {tab === "users" && <UsersTab />}
      {tab === "money" && <Money />}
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
  return (
    <div className="space-y-4">
      <div className="flex gap-2">
        {["pending", "approved", "rejected", "draft"].map((s) => (
          <Button key={s} size="sm" variant={status === s ? "default" : "outline"} onClick={() => setStatus(s)} className="capitalize">{s}</Button>
        ))}
      </div>
      <Table head={["Expert", "Role", "Rate", "Submitted", ""]} empty={q.data?.experts.length === 0}>
        {(q.data?.experts ?? []).map((e) => {
          const late = e.submittedAt && status === "pending" && now - new Date(e.submittedAt).getTime() > 20 * 3600_000;
          return (
            <tr key={e.id} data-testid="verify-row">
              <td className={td}><div className="flex items-center gap-3"><Avatar name={e.name ?? "?"} role={e.role} /><div><div className="font-medium">{e.name}</div><div className="text-xs text-muted-foreground">{e.qualification}</div></div></div></td>
              <td className={td}>{e.role === "scholar" ? `Scholar · ${religionLabel(e.religion)}` : "Counsellor"}</td>
              <td className={td}>{perMin(e.ratePaise)}</td>
              <td className={td}>{e.submittedAt ? when(e.submittedAt) : "-"}{late && <div className="text-xs font-medium text-destructive">Near 24h limit</div>}</td>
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
  const q = useQuery({ queryKey: ["admin-expert", id], enabled: !!id, queryFn: () => api<{ expert: any; documents: any[] }>(`/admin/experts/${id}`) });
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
            {e.verification === "pending" && (
              <Textarea placeholder="Reason, if you send it back (the expert sees this)" value={reason} onChange={(ev) => setReason(ev.target.value)} data-testid="reject-reason" />
            )}
          </div>
        )}
        {e?.verification === "pending" && (
          <DialogFooter>
            <Button variant="outline" disabled={busy || !reason.trim()} onClick={() => decide(false)} data-testid="reject">Send back</Button>
            <Button disabled={busy} onClick={() => decide(true)} data-testid="approve"><BadgeCheck className="size-4" /> Approve</Button>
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
          <td className={cn(td, "font-medium")}>{c.title}</td>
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
        {[["", "All"], ["user", "Families"], ["psychologist", "Counsellors"], ["scholar", "Scholars"]].map(([r, l]) => (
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
            <td className={cn(td, "font-mono text-xs")}>{p.expert_id.slice(0, 8)}</td>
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
            <td className={td}>{m.phone}</td>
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
