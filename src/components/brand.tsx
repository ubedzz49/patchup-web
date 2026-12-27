import { cn } from "@/lib/utils";

// a clay pot with one crack mended in gold (kintsugi): the whole product in one mark
export function Logo({ className }: { className?: string }) {
  return (
    <svg viewBox="0 0 48 48" className={cn("size-9", className)} aria-hidden>
      <defs>
        <linearGradient id="pu-clay" x1="0" y1="0" x2="0" y2="1">
          <stop offset="0" stopColor="#d9805f" />
          <stop offset="1" stopColor="#b2553a" />
        </linearGradient>
        <linearGradient id="pu-gold" x1="0" y1="0" x2="1" y2="1">
          <stop offset="0" stopColor="#f2d27a" />
          <stop offset="1" stopColor="#c9a24a" />
        </linearGradient>
      </defs>
      <path d="M17 8h14l-2 5c6 3 10 9 10 16 0 9-7 15-15 15S9 38 9 29c0-7 4-13 10-16z" fill="url(#pu-clay)" />
      <path d="M17 8h14" stroke="#8f3f28" strokeWidth="2" strokeLinecap="round" />
      <path d="M22 14l3 7-4 5 5 6-2 8" fill="none" stroke="url(#pu-gold)" strokeWidth="2.4" strokeLinecap="round" strokeLinejoin="round" />
    </svg>
  );
}

// compact: just the pot on narrow phones, so the header keeps room for language and sign in
export function Wordmark({ className, compact }: { className?: string; compact?: boolean }) {
  return (
    <span className={cn("inline-flex items-center gap-2", className)}>
      <Logo />
      <span className={cn("font-heading text-xl font-semibold tracking-tight", compact && "hidden min-[420px]:inline")}>
        Patch <span className="text-primary">Up</span>
      </span>
    </span>
  );
}
