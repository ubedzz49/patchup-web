import { cn } from "@/lib/utils";

const CASE: Record<string, [string, string]> = {
  awaiting_panel: ["Waiting for panel", "bg-amber-100 text-amber-900"],
  active: ["In progress", "bg-emerald-100 text-emerald-900"],
  stalled: ["Paused", "bg-amber-100 text-amber-900"],
  closed: ["Closed", "bg-stone-200 text-stone-800"],
  cancelled: ["Cancelled", "bg-stone-200 text-stone-700"],
};
const SITTING: Record<string, [string, string]> = {
  planned: ["Not scheduled", "bg-muted text-muted-foreground"],
  proposing: ["Picking a time", "bg-amber-100 text-amber-900"],
  scheduled: ["Awaiting payment", "bg-orange-100 text-orange-900"],
  paid: ["Ready", "bg-emerald-100 text-emerald-900"],
  completed: ["Done", "bg-sky-100 text-sky-900"],
  missed: ["Missed", "bg-rose-100 text-rose-900"],
  cancelled: ["Cancelled", "bg-stone-200 text-stone-700"],
};
export const OUTCOME: Record<string, string> = { resolved: "Resolved", partly: "Partly resolved", unresolved: "Not resolved", party_no_show: "The other side didn't join", violation: "Closed for conduct", cancelled: "Cancelled", expired: "Time ran out" };

export function CaseStatus({ status, outcome }: { status: string; outcome?: string | null }) {
  const [label, cls] = CASE[status] ?? [status, "bg-muted"];
  return <span className={cn("inline-flex rounded-full px-2.5 py-0.5 text-xs font-medium", cls)}>{status === "closed" && outcome ? OUTCOME[outcome] : label}</span>;
}

export function SittingStatus({ status }: { status: string }) {
  const [label, cls] = SITTING[status] ?? [status, "bg-muted"];
  return <span className={cn("inline-flex shrink-0 rounded-full px-2.5 py-0.5 text-xs font-medium", cls)} data-testid="sitting-status">{label}</span>;
}
