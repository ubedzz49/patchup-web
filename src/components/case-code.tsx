import { Hash } from "lucide-react";
import { cn } from "@/lib/utils";

// the short public case code ("PU-7K3Q9M"), quoted to support or read over the phone
export function CaseCode({ code, className }: { code?: string | null; className?: string }) {
  if (!code) return null;
  return (
    <span className={cn("inline-flex items-center gap-0.5 rounded-md bg-muted px-1.5 py-0.5 font-mono text-[11px] font-medium tracking-wider text-muted-foreground", className)} data-testid="case-code">
      <Hash className="size-3" />
      {code}
    </span>
  );
}
