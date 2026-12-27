"use client";
import { useQuery } from "@tanstack/react-query";
import { HeartHandshake, Languages, PhoneIncoming, TrendingUp, Users } from "lucide-react";
import { catLabel, langLabel } from "@/content/catalog";
import { api } from "@/lib/api";
import { rupees } from "@/lib/format";
import { cn } from "@/lib/utils";

// v5 admin analytics: where families come from, how far they get, what mends, what it earns.
// Counts cases, never minutes (the same rule as expert records)

interface Analytics {
  totals: { registered: number; awaitingPanel: number; active: number; closed: number; resolutionRate: number | null; groupCases: number; conductClosures: number };
  funnel: { step: string; cases: number }[];
  dropOff: Record<string, number>;
  byCategory: { category: string; registered: number; closed: number; resolved: number; partly: number; unresolved: number; noShow: number; expired: number; resolutionRate: number | null; collectedPaise: number; platformPaise: number }[];
  languages: { language: string; people: number }[];
  calls: { kind: string; requested: number; done: number; linkedCases: number }[];
}
interface Month { month: string; collectedPaise: number; refundedPaise: number; platformPaise: number; expertsPaise: number }

const STEP: Record<string, string> = { registered: "Registered", panel_ready: "Panel ready", first_call: "First one-on-one", family_sitting: "First family sitting", mended: "Mended (fully or partly)" };
const STOP: Record<string, string> = {
  before_panel: "Before the panel was ready",
  before_first_call: "Panel ready, no sitting held",
  before_family_sitting: "After one-on-ones, before sitting together",
  after_family_sitting: "After sitting together, not mended",
};
const monthName = (m: string) => new Date(`${m}-15`).toLocaleDateString("en-IN", { month: "short", year: "numeric" });

function Stat({ label, value, hint, testId }: { label: string; value: string | number; hint?: string; testId?: string }) {
  return (
    <div className="rounded-2xl border bg-card p-4" data-testid={testId}>
      <div className="text-xs text-muted-foreground">{label}</div>
      <div className="mt-1 font-heading text-2xl font-semibold">{value}</div>
      {hint && <div className="text-xs text-muted-foreground">{hint}</div>}
    </div>
  );
}

function Bar({ value, max, className }: { value: number; max: number; className?: string }) {
  return (
    <div className="h-2.5 w-full overflow-hidden rounded-full bg-muted">
      <div className={cn("h-full rounded-full bg-primary transition-all", className)} style={{ width: `${max ? Math.max(2, (value / max) * 100) : 0}%` }} />
    </div>
  );
}

export function AnalyticsTab() {
  const q = useQuery({ queryKey: ["admin-analytics"], queryFn: () => api<Analytics>("/admin/analytics") });
  const m = useQuery({ queryKey: ["admin-revenue-monthly"], queryFn: () => api<{ months: Month[] }>("/admin/revenue/monthly") });
  const a = q.data;
  if (!a) return <div className="h-40 animate-pulse rounded-3xl bg-muted" />;
  const top = a.funnel[0]?.cases ?? 0;
  const months = (m.data?.months ?? []).slice(0, 6).reverse();
  const maxMonth = Math.max(1, ...months.map((x) => x.collectedPaise - x.refundedPaise));
  const stopsTotal = Object.values(a.dropOff).reduce((s, n) => s + n, 0);
  const maxLang = Math.max(1, ...a.languages.map((l) => l.people));
  return (
    <div className="space-y-6" data-testid="analytics">
      <div className="grid gap-3 sm:grid-cols-3 lg:grid-cols-6">
        <Stat label="Cases registered" value={a.totals.registered} testId="stat-registered" />
        <Stat label="Active now" value={a.totals.active} hint={`${a.totals.awaitingPanel} waiting for a panel`} />
        <Stat label="Closed" value={a.totals.closed} />
        <Stat label="Mended" value={a.totals.resolutionRate === null ? "–" : `${a.totals.resolutionRate}%`} hint="of closed cases, fully or partly" testId="stat-rate" />
        <Stat label="Group cases" value={a.totals.groupCases} hint="3 or 4 people" testId="stat-groups" />
        <Stat label="Closed for conduct" value={a.totals.conductClosures} />
      </div>

      <div className="grid gap-6 lg:grid-cols-2">
        <section className="rounded-3xl border bg-card p-5" data-testid="funnel">
          <h2 className="flex items-center gap-2 font-semibold"><TrendingUp className="size-4 text-primary" /> How far families get</h2>
          <ul className="mt-4 space-y-3">
            {a.funnel.map((f, i) => (
              <li key={f.step}>
                <div className="flex justify-between text-sm"><span>{STEP[f.step] ?? f.step}</span><span className="font-medium">{f.cases}{i > 0 && top ? <span className="ml-1 text-xs font-normal text-muted-foreground">({Math.round((f.cases / top) * 100)}%)</span> : null}</span></div>
                <Bar value={f.cases} max={top} className={i === a.funnel.length - 1 ? "bg-emerald-500" : undefined} />
              </li>
            ))}
          </ul>
        </section>
        <section className="rounded-3xl border bg-card p-5" data-testid="drop-off">
          <h2 className="flex items-center gap-2 font-semibold"><Users className="size-4 text-primary" /> Where unmended cases stopped</h2>
          {stopsTotal === 0 ? (
            <p className="mt-4 text-sm text-muted-foreground">No case has stopped without mending yet.</p>
          ) : (
            <ul className="mt-4 space-y-3">
              {Object.entries(a.dropOff).map(([k, n]) => (
                <li key={k}>
                  <div className="flex justify-between text-sm"><span>{STOP[k] ?? k}</span><span className="font-medium">{n}</span></div>
                  <Bar value={n} max={stopsTotal} className="bg-amber-500" />
                </li>
              ))}
            </ul>
          )}
        </section>
      </div>

      <section className="rounded-3xl border bg-card p-5">
        <h2 className="flex items-center gap-2 font-semibold"><HeartHandshake className="size-4 text-primary" /> By kind of dispute</h2>
        <div className="mt-3 overflow-x-auto">
          <table className="w-full min-w-[640px] text-sm" data-testid="by-category">
            <thead className="text-left text-xs text-muted-foreground">
              <tr><th className="py-2 font-medium">Dispute</th><th className="font-medium">Cases</th><th className="font-medium">Closed</th><th className="font-medium">Mended</th><th className="w-40 font-medium">Mended rate</th><th className="font-medium">Paid in</th><th className="font-medium">Platform</th></tr>
            </thead>
            <tbody className="divide-y">
              {a.byCategory.map((c) => (
                <tr key={c.category} data-testid="category-row">
                  <td className="py-2.5 font-medium">{catLabel(c.category)}</td>
                  <td>{c.registered}</td>
                  <td>{c.closed}</td>
                  <td>{c.resolved}<span className="text-xs text-muted-foreground"> + {c.partly} partly</span></td>
                  <td>{c.resolutionRate === null ? <span className="text-muted-foreground">–</span> : <div className="flex items-center gap-2 pr-6"><Bar value={c.resolutionRate} max={100} className="bg-emerald-500" /><span className="w-9 shrink-0 text-right text-xs">{c.resolutionRate}%</span></div>}</td>
                  <td>{rupees(c.collectedPaise)}</td>
                  <td>{rupees(c.platformPaise)}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </section>

      <div className="grid gap-6 lg:grid-cols-3">
        <section className="rounded-3xl border bg-card p-5 lg:col-span-2" data-testid="monthly">
          <h2 className="font-semibold">Money by month</h2>
          {months.length === 0 ? (
            <p className="mt-4 text-sm text-muted-foreground">No payments yet.</p>
          ) : (
            <div className="mt-4 flex h-48 items-end gap-3">
              {months.map((x) => {
                const net = x.collectedPaise - x.refundedPaise;
                return (
                  <div key={x.month} className="flex flex-1 flex-col items-center gap-1">
                    <div className="text-[11px] font-medium">{rupees(net)}</div>
                    <div className="relative w-full max-w-14 overflow-hidden rounded-t-lg bg-primary/25" style={{ height: `${Math.max(4, (net / maxMonth) * 140)}px` }} title={`Platform ${rupees(x.platformPaise)}`}>
                      <div className="absolute inset-x-0 bottom-0 bg-primary" style={{ height: `${net ? (x.platformPaise / net) * 100 : 0}%` }} />
                    </div>
                    <div className="text-xs text-muted-foreground">{monthName(x.month)}</div>
                  </div>
                );
              })}
            </div>
          )}
          <p className="mt-3 text-xs text-muted-foreground"><span className="mr-1 inline-block size-2 rounded-sm bg-primary/25" />Paid in after refunds <span className="ml-3 mr-1 inline-block size-2 rounded-sm bg-primary" />Platform share</p>
        </section>
        <section className="space-y-5 rounded-3xl border bg-card p-5">
          <div data-testid="languages">
            <h2 className="flex items-center gap-2 font-semibold"><Languages className="size-4 text-primary" /> Languages families speak</h2>
            <ul className="mt-3 space-y-2">
              {a.languages.slice(0, 6).map((l) => (
                <li key={l.language} className="text-sm">
                  <div className="flex justify-between"><span>{langLabel(l.language)}</span><span className="text-xs text-muted-foreground">{l.people}</span></div>
                  <Bar value={l.people} max={maxLang} />
                </li>
              ))}
            </ul>
          </div>
          <div>
            <h2 className="flex items-center gap-2 font-semibold"><PhoneIncoming className="size-4 text-primary" /> Calls</h2>
            <ul className="mt-2 space-y-1 text-sm">
              {a.calls.length === 0 && <li className="text-muted-foreground">No call requests yet.</li>}
              {a.calls.map((c) => (
                <li key={c.kind} className="flex justify-between"><span>{c.kind === "intake" ? "Call me back" : "Explain calls"}</span><span>{c.done}/{c.requested} called</span></li>
              ))}
              {a.calls[0] && <li className="text-xs text-muted-foreground">{a.calls[0].linkedCases} cases came from an intake call</li>}
            </ul>
          </div>
        </section>
      </div>
    </div>
  );
}
