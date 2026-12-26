"use client";
import { cn } from "@/lib/utils";

export function Chip({ active, onClick, children, testId }: { active: boolean; onClick: () => void; children: React.ReactNode; testId?: string }) {
  return (
    <button type="button" onClick={onClick} data-testid={testId} className={cn("rounded-full border px-3.5 py-2 text-sm transition", active ? "border-primary bg-primary text-primary-foreground shadow-sm" : "bg-card hover:border-primary/50")}>
      {children}
    </button>
  );
}
