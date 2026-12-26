import { cn } from "@/lib/utils";

// "3 of 5 resolved · 60%". Before any case closes it says so instead of showing 0%
export function SuccessBar({ resolved, closed, className, compact }: { resolved: number; closed: number; className?: string; compact?: boolean }) {
  const pct = closed > 0 ? Math.round((resolved / closed) * 100) : null;
  return (
    <div className={cn("w-full", className)}>
      <div className="mb-1 flex items-baseline justify-between text-xs">
        <span className="text-muted-foreground">{pct === null ? "No closed cases yet" : `${resolved} of ${closed} resolved`}</span>
        {pct !== null && <span className={cn("font-semibold", compact ? "text-sm" : "text-base")}>{pct}%</span>}
      </div>
      <div className="h-2 overflow-hidden rounded-full bg-muted">
        <div className="h-full rounded-full bg-gradient-to-r from-primary to-gold transition-all" style={{ width: `${pct ?? 0}%` }} />
      </div>
    </div>
  );
}
