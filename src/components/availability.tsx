"use client";
import { useEffect, useState } from "react";
import { useQuery, useQueryClient } from "@tanstack/react-query";
import { toast } from "sonner";
import { CalendarDays, Loader2, Plus, X } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { api, ApiError } from "@/lib/api";

// v5: an expert's weekly hours (India time) and days away. Families see suggested times when the
// whole panel is free, so fewer back-and-forth rounds before a sitting is set

type Win = [number, number];
type Weekly = Record<string, Win[]>;
const DAYS = [["1", "Mon"], ["2", "Tue"], ["3", "Wed"], ["4", "Thu"], ["5", "Fri"], ["6", "Sat"], ["0", "Sun"]] as const;
const HALF_HOURS = Array.from({ length: 49 }, (_, i) => i * 30);
const label = (m: number) => {
  const h = Math.floor(m / 60) % 24;
  const mm = m % 60;
  const ap = m >= 720 && m < 1440 ? "pm" : "am";
  return `${h % 12 || 12}${mm ? `:${String(mm).padStart(2, "0")}` : ""} ${ap}`;
};
const PRESETS: { name: string; weekly: Weekly }[] = [
  { name: "Weekday evenings", weekly: Object.fromEntries(["1", "2", "3", "4", "5"].map((d) => [d, [[1080, 1260]]])) },
  { name: "Weekends", weekly: { "6": [[600, 780], [960, 1200]], "0": [[600, 780], [960, 1200]] } },
  { name: "Daytime, Mon to Sat", weekly: Object.fromEntries(["1", "2", "3", "4", "5", "6"].map((d) => [d, [[600, 1020]]])) },
];
const today = () => new Date(Date.now() + 330 * 60_000).toISOString().slice(0, 10);

export function AvailabilityCard() {
  const qc = useQueryClient();
  const q = useQuery({ queryKey: ["availability"], queryFn: () => api<{ isSet: boolean; weekly: Weekly; away: string[] }>("/experts/me/availability") });
  const [weekly, setWeekly] = useState<Weekly>({});
  const [away, setAway] = useState<string[]>([]);
  const [day, setDay] = useState("");
  const [busy, setBusy] = useState(false);
  useEffect(() => {
    if (!q.data) return;
    setWeekly(q.data.weekly);
    setAway(q.data.away);
  }, [q.data]);

  const setDayWins = (d: string, wins: Win[]) => setWeekly((w) => ({ ...w, [d]: wins }));
  async function save() {
    setBusy(true);
    try {
      await api("/experts/me/availability", { method: "PUT", body: { weekly, away } });
      qc.invalidateQueries({ queryKey: ["availability"] });
      toast.success("Hours saved. Families will see times that suit you.");
    } catch (e) {
      toast.error((e as ApiError).message);
    } finally {
      setBusy(false);
    }
  }

  return (
    <section className="rounded-3xl border bg-card p-6" data-testid="availability">
      <div className="flex flex-wrap items-start justify-between gap-3">
        <div>
          <h2 className="flex items-center gap-2 font-heading text-xl font-semibold"><CalendarDays className="size-5 text-primary" /> When you&apos;re free</h2>
          <p className="mt-1 text-sm text-muted-foreground">Your usual week, in India time. Families are shown times when the whole panel is free, so a sitting is set in one round.</p>
        </div>
        {q.data && !q.data.isSet && <span className="rounded-full bg-amber-100 px-3 py-1 text-xs font-medium text-amber-900 dark:bg-amber-950 dark:text-amber-200">Not set yet</span>}
      </div>
      <div className="mt-4 flex flex-wrap gap-2">
        <span className="self-center text-xs text-muted-foreground">Start from:</span>
        {PRESETS.map((p) => (
          <button key={p.name} className="rounded-full border px-3 py-1.5 text-xs hover:border-primary/50" onClick={() => setWeekly(p.weekly)} data-testid={`preset-${p.name.split(" ")[0].toLowerCase()}`}>{p.name}</button>
        ))}
      </div>
      <ul className="mt-4 divide-y rounded-2xl border">
        {DAYS.map(([d, name]) => {
          const wins = weekly[d] ?? [];
          return (
            <li key={d} className="flex flex-wrap items-center gap-2 px-3 py-2.5" data-testid={`day-${d}`}>
              <span className="w-10 text-sm font-medium">{name}</span>
              {wins.length === 0 && <span className="text-xs text-muted-foreground">Not available</span>}
              {wins.map(([a, b], i) => (
                <span key={i} className="flex items-center gap-1 rounded-full bg-primary/10 py-1 pl-2 pr-1 text-xs">
                  <select aria-label={`${name} start`} className="bg-transparent" value={a} onChange={(e) => setDayWins(d, wins.map((w, j) => (j === i ? [Number(e.target.value), Math.max(b, Number(e.target.value) + 30)] : w)))}>
                    {HALF_HOURS.slice(0, -1).map((m) => <option key={m} value={m}>{label(m)}</option>)}
                  </select>
                  –
                  <select aria-label={`${name} end`} className="bg-transparent" value={b} onChange={(e) => setDayWins(d, wins.map((w, j) => (j === i ? [a, Number(e.target.value)] : w)))}>
                    {HALF_HOURS.filter((m) => m > a).map((m) => <option key={m} value={m}>{m === 1440 ? "midnight" : label(m)}</option>)}
                  </select>
                  <button aria-label="Remove" className="rounded-full p-0.5 hover:bg-primary/20" onClick={() => setDayWins(d, wins.filter((_, j) => j !== i))}><X className="size-3" /></button>
                </span>
              ))}
              {wins.length < 3 && (
                <button className="ml-auto flex items-center gap-1 text-xs font-medium text-primary" onClick={() => setDayWins(d, [...wins, wins.length ? [Math.min(wins[wins.length - 1][1] + 60, 1380), Math.min(wins[wins.length - 1][1] + 180, 1440)] : [1080, 1260]])} data-testid={`add-${d}`}>
                  <Plus className="size-3" /> Add time
                </button>
              )}
            </li>
          );
        })}
      </ul>
      <div className="mt-5">
        <div className="text-sm font-medium">Days away</div>
        <p className="text-xs text-muted-foreground">Travel, festivals, family days. No sitting is suggested on these.</p>
        <div className="mt-2 flex flex-wrap items-center gap-2">
          {away.map((d) => (
            <span key={d} className="flex items-center gap-1 rounded-full border px-3 py-1 text-xs" data-testid="away-day">
              {new Date(d + "T12:00:00").toLocaleDateString("en-IN", { day: "numeric", month: "short" })}
              <button aria-label="Remove" onClick={() => setAway((a) => a.filter((x) => x !== d))}><X className="size-3" /></button>
            </span>
          ))}
          <Input type="date" className="h-8 w-40" min={today()} value={day} onChange={(e) => setDay(e.target.value)} data-testid="away-input" />
          <Button size="sm" variant="outline" disabled={!day || away.includes(day)} onClick={() => { setAway((a) => [...a, day].sort()); setDay(""); }} data-testid="away-add">Add</Button>
        </div>
      </div>
      <Button className="mt-5" disabled={busy || !Object.values(weekly).some((w) => w.length)} onClick={save} data-testid="save-hours">
        {busy && <Loader2 className="size-4 animate-spin" />} Save my hours
      </Button>
    </section>
  );
}
