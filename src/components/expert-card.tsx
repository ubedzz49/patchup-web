"use client";
import { Testimonials } from "./panel-tools";
import { useQuery } from "@tanstack/react-query";
import { motion } from "motion/react";
import { BadgeCheck, BookOpen, Brain, Check, HeartHandshake, Languages, Star, Target } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Dialog, DialogContent, DialogHeader, DialogTitle } from "@/components/ui/dialog";
import { SuccessBar } from "./success-bar";
import { catLabel, langLabel, religionLabel, SCHOLAR_TITLE } from "@/content/catalog";
import { api } from "@/lib/api";
import { initials, perMin } from "@/lib/format";
import { cn } from "@/lib/utils";

export interface Expert {
  id: string;
  name: string;
  role: "psychologist" | "scholar";
  religion: string | null;
  headline: string;
  bio: string;
  yearsExperience: number;
  languages: string[];
  categories: string[];
  qualification: string;
  ratePaise: number;
  freeCasesLeft: number;
  stats: { casesTaken: number; closed: number; resolved: number; partly: number; unresolved: number; successRate: number | null };
  rating?: { average: number | null; count: number };
  // the expert's record in the kind of case the family is registering (when asked for)
  focus?: CategoryRecord & { successRate: number | null };
}

export interface CategoryRecord {
  category: string;
  taken: number;
  closed: number;
  resolved: number;
  partly: number;
}

// "4 of 5 resolved" / "2 ongoing, none finished yet" / "New to this kind of case"
function recordWords(r: Pick<CategoryRecord, "taken" | "closed" | "resolved">) {
  if (!r.taken) return "New to this kind of case";
  if (!r.closed) return `${r.taken} ongoing, none finished yet`;
  const ongoing = r.taken - r.closed;
  return `${r.resolved} of ${r.closed} resolved${ongoing > 0 ? ` · ${ongoing} ongoing` : ""}`;
}

function RecordBar({ resolved, partly, closed, className }: { resolved: number; partly: number; closed: number; className?: string }) {
  const pct = (n: number) => (closed ? (n / closed) * 100 : 0);
  return (
    <div className={cn("flex h-1.5 overflow-hidden rounded-full bg-muted", className)}>
      <motion.div className="h-full bg-gradient-to-r from-primary to-gold" initial={{ width: 0 }} whileInView={{ width: `${pct(resolved)}%` }} viewport={{ once: true }} transition={{ duration: 0.9, ease: [0.22, 1, 0.36, 1] }} />
      <motion.div className="h-full bg-gold/40" initial={{ width: 0 }} whileInView={{ width: `${pct(partly)}%` }} viewport={{ once: true }} transition={{ duration: 0.9, delay: 0.2 }} />
    </div>
  );
}

// "Resolved together": finished cases with another expert on the same panel (numbers only)
export interface TogetherPartner {
  id: string;
  name: string;
  kind: "psychologist" | "scholar";
  cases: number;
  mended: number;
}
export interface TogetherReply {
  partners: TogetherPartner[];
  top: { psychologists: TogetherPartner[]; scholars: TogetherPartner[] };
}

export function Avatar({ name, role, size = "md" }: { name: string; role: string; size?: "md" | "lg" }) {
  const bg = role === "scholar" ? "from-[#2e3a87] to-[#b8913b]" : role === "psychologist" ? "from-[#2f7d6d] to-[#8fb8a8]" : "from-primary to-gold";
  return <span className={cn("grid shrink-0 place-items-center rounded-full bg-gradient-to-br font-semibold text-white", bg, size === "lg" ? "size-16 text-xl" : "size-12 text-sm")}>{initials(name)}</span>;
}

export function ExpertCard({ e, selected, onSelect, onView, paired }: { e: Expert; selected?: boolean; onSelect?: () => void; onView?: () => void; paired?: string }) {
  return (
    <div className={cn("lift flex flex-col rounded-2xl border bg-card p-5", selected ? "border-primary ring-2 ring-primary/25" : "")} data-testid="expert-card">
      <div className="flex gap-3">
        <Avatar name={e.name} role={e.role} />
        <div className="min-w-0 flex-1">
          <div className="flex items-center gap-1.5">
            <span className="truncate font-semibold">{e.name}</span>
            <BadgeCheck className="size-4 shrink-0 text-primary" aria-label="Verified" />
          </div>
          <div className="truncate text-sm text-muted-foreground">{e.headline}</div>
          <div className="mt-1 flex flex-wrap gap-x-3 text-xs text-muted-foreground">
            <span className="inline-flex items-center gap-1">{e.role === "scholar" ? <BookOpen className="size-3" /> : <Brain className="size-3" />}{e.role === "scholar" ? `${religionLabel(e.religion)} · ${SCHOLAR_TITLE[e.religion ?? ""] ?? "Scholar"}` : "Psychologist"}</span>
            <span>{e.yearsExperience} yrs</span>
            {e.rating?.average != null && (
              <span className="inline-flex items-center gap-0.5 font-medium text-foreground" data-testid="expert-rating">
                <Star className="size-3 fill-gold text-gold" />{e.rating.average.toFixed(1)}<span className="font-normal text-muted-foreground">({e.rating.count})</span>
              </span>
            )}
            <span className="inline-flex items-center gap-1"><Languages className="size-3" />{e.languages.map((l) => langLabel(l).split(" ").pop()).join(", ")}</span>
          </div>
        </div>
      </div>
      {paired && (
        <div className="mt-3 inline-flex items-center gap-1.5 self-start rounded-full bg-emerald-50 px-2.5 py-1 text-xs font-medium text-emerald-800 ring-1 ring-emerald-200" data-testid="paired-badge">
          <HeartHandshake className="size-3.5" /> {paired}
        </div>
      )}
      {e.focus && (
        <div className="mt-3 rounded-xl bg-accent/60 px-3 py-2" data-testid="focus-stat">
          <div className="flex items-center justify-between gap-2 text-xs">
            <span className="inline-flex items-center gap-1 font-semibold text-accent-foreground"><Target className="size-3.5" /> {catLabel(e.focus.category)}</span>
            <span className={cn("font-medium", e.focus.closed ? "text-foreground" : "text-muted-foreground")}>{recordWords(e.focus)}</span>
          </div>
          {e.focus.closed > 0 && <RecordBar className="mt-1.5" resolved={e.focus.resolved} partly={e.focus.partly} closed={e.focus.closed} />}
        </div>
      )}
      <SuccessBar className="mt-4" resolved={e.stats.resolved} closed={e.stats.closed} compact />
      <div className="mt-4 flex items-center justify-between">
        <div>
          {e.freeCasesLeft > 0 ? (
            <span className="rounded-full bg-emerald-100 px-2 py-0.5 text-xs font-semibold text-emerald-800">Free · new expert</span>
          ) : (
            <span className="font-heading text-lg font-semibold">{perMin(e.ratePaise)}</span>
          )}
        </div>
        <div className="flex gap-2">
          {onView && <Button variant="ghost" size="sm" onClick={onView}>Profile</Button>}
          {onSelect && (
            <Button size="sm" variant={selected ? "default" : "outline"} onClick={onSelect} data-testid="choose-expert">
              {selected ? <><Check className="size-3.5" /> Chosen</> : "Choose"}
            </Button>
          )}
        </div>
      </div>
    </div>
  );
}

export function ExpertProfileDialog({ id, onClose, focusCategory }: { id: string | null; onClose: () => void; focusCategory?: string | null }) {
  const q = useQuery({ queryKey: ["expert", id], enabled: !!id, queryFn: () => api<{ expert: Expert; byCategory: CategoryRecord[] }>(`/experts/${id}`) });
  const e = q.data?.expert;
  return (
    <Dialog open={!!id} onOpenChange={(o) => !o && onClose()}>
      <DialogContent className="max-h-[90dvh] overflow-auto sm:max-w-lg">
        {e && (
          <>
            <DialogHeader>
              <div className="flex items-center gap-4">
                <Avatar name={e.name} role={e.role} size="lg" />
                <div>
                  <DialogTitle className="text-xl">{e.name}</DialogTitle>
                  <p className="text-sm text-muted-foreground">{e.headline}</p>
                </div>
              </div>
            </DialogHeader>
            <p className="text-sm leading-relaxed">{e.bio}</p>
            <div className="grid grid-cols-3 gap-2 text-center">
              {[["Cases", e.stats.casesTaken], ["Resolved", e.stats.resolved], ["Rating", e.rating?.average != null ? `${e.rating.average.toFixed(1)}★` : "–"]].map(([k, v]) => (
                <div key={k as string} className="rounded-xl bg-muted p-3">
                  <div className="font-heading text-2xl font-semibold">{v}</div>
                  <div className="text-xs text-muted-foreground">{k}</div>
                </div>
              ))}
            </div>
            <SuccessBar resolved={e.stats.resolved} closed={e.stats.closed} />
            <CategoryRecords rows={q.data?.byCategory ?? []} focus={focusCategory ?? null} />
            <div className="space-y-1 text-sm">
              <div><span className="text-muted-foreground">Qualification:</span> {e.qualification}</div>
              <div><span className="text-muted-foreground">Experience:</span> {e.yearsExperience} years</div>
              <div><span className="text-muted-foreground">Languages:</span> {e.languages.map(langLabel).join(", ")}</div>
              <div><span className="text-muted-foreground">Helps with:</span> {e.categories.map((c) => catLabel(c)).join(", ")}</div>
              <div><span className="text-muted-foreground">Rate:</span> {e.freeCasesLeft > 0 ? `Free for ${e.freeCasesLeft} more case(s), then ${perMin(e.ratePaise)}` : perMin(e.ratePaise)}</div>
            </div>
            <ResolvedTogether expertId={e.id} />
            <Testimonials expertId={e.id} limit={4} title="What families said" />
          </>
        )}
      </DialogContent>
    </Dialog>
  );
}

// the people an expert has mended families with: up to three psychologists and three scholars,
// only those with at least one mended case, and nothing at all when there are none
export function ResolvedTogether({ expertId }: { expertId: string }) {
  const q = useQuery({ queryKey: ["together", expertId], queryFn: () => api<TogetherReply>(`/public/together/${expertId}`, { auth: false }) });
  const top = q.data?.top;
  if (!top || (!top.psychologists.length && !top.scholars.length)) return null;
  const group = (title: string, list: TogetherPartner[]) =>
    list.length > 0 && (
      <div>
        <div className="mb-1.5 text-xs font-medium uppercase tracking-wide text-muted-foreground">{title}</div>
        <ul className="space-y-2">
          {list.map((p) => (
            <li key={p.id} className="flex items-center gap-3 rounded-xl border bg-card px-3 py-2" data-testid="together-row">
              <Avatar name={p.name} role={p.kind} />
              <div className="min-w-0 flex-1">
                <div className="truncate text-sm font-medium">{p.name}</div>
                <div className="text-xs text-muted-foreground">{p.cases} {p.cases === 1 ? "case" : "cases"} together</div>
              </div>
              <div className="text-right">
                <div className="font-heading text-lg font-semibold text-emerald-700">{p.mended}/{p.cases}</div>
                <div className="text-[11px] text-muted-foreground">mended</div>
              </div>
            </li>
          ))}
        </ul>
      </div>
    );
  return (
    <section className="space-y-3 rounded-2xl bg-emerald-50/60 p-4 ring-1 ring-emerald-100" data-testid="resolved-together">
      <div className="flex items-center gap-2 text-sm font-semibold"><HeartHandshake className="size-4 text-emerald-700" /> Resolved together</div>
      <p className="-mt-1 text-xs text-muted-foreground">Finished family cases on the same panel. Numbers only, never case details.</p>
      {group("Psychologists", top.psychologists)}
      {group("Scholars", top.scholars)}
    </section>
  );
}


function CategoryRow({ r, mine }: { r: CategoryRecord; mine?: boolean }) {
  return (
    <li className={cn("rounded-xl border px-3 py-2.5", mine ? "border-primary/40 bg-primary/5 ring-1 ring-primary/20" : "bg-card")} data-testid={mine ? "category-record-focus" : "category-record"}>
      <div className="flex items-center justify-between gap-3 text-sm">
        <span className="flex items-center gap-2 font-medium">
          {catLabel(r.category)}
          {mine && <span className="rounded-full bg-primary px-2 py-0.5 text-[10px] font-semibold uppercase tracking-wide text-primary-foreground">Your type of case</span>}
        </span>
        <span className="shrink-0 text-xs text-muted-foreground">{recordWords(r)}</span>
      </div>
      {r.closed > 0 && (
        <div className="mt-2 flex items-center gap-2">
          <RecordBar className="flex-1" resolved={r.resolved} partly={r.partly} closed={r.closed} />
          <span className="w-9 text-right font-heading text-sm font-semibold">{Math.round((r.resolved / r.closed) * 100)}%</span>
        </div>
      )}
    </li>
  );
}

// the expert's record in every kind of case they've taken, with the family's own kind pinned on top
export function CategoryRecords({ rows, focus }: { rows: CategoryRecord[]; focus: string | null }) {
  const pinned = focus ? rows.find((r) => r.category === focus) ?? { category: focus, taken: 0, closed: 0, resolved: 0, partly: 0 } : null;
  const rest = rows.filter((r) => r.category !== focus);
  if (!pinned && !rest.length) return null;
  return (
    <section data-testid="category-records">
      <div className="mb-2 flex items-center justify-between">
        <div className="text-sm font-semibold">Record by type of case</div>
        <div className="flex items-center gap-3 text-[11px] text-muted-foreground">
          <span className="inline-flex items-center gap-1"><span className="size-2 rounded-full bg-primary" />resolved</span>
          <span className="inline-flex items-center gap-1"><span className="size-2 rounded-full bg-gold/40" />partly</span>
        </div>
      </div>
      <ul className="space-y-2">
        {pinned && <CategoryRow r={pinned} mine />}
        {rest.map((r) => <CategoryRow key={r.category} r={r} />)}
      </ul>
      <p className="mt-1.5 text-[11px] text-muted-foreground">Finished cases only. Counts cases, never minutes.</p>
    </section>
  );
}
