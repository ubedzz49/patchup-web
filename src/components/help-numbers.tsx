"use client";
import { Phone } from "lucide-react";
import { HELP_NUMBERS, tr } from "@/content/catalog";
import { useSession } from "@/lib/session";

export function HelpNumbers() {
  const { lang } = useSession();
  return (
    <ul className="grid gap-2 sm:grid-cols-2">
      {HELP_NUMBERS.map((h) => (
        <li key={h.n}>
          <a href={`tel:${h.n}`} className="flex items-center gap-3 rounded-xl border bg-card p-3 transition hover:border-primary">
            <span className="grid size-10 place-items-center rounded-full bg-primary/10 text-primary">
              <Phone className="size-4" />
            </span>
            <span>
              <span className="block text-lg font-semibold">{h.n}</span>
              <span className="text-sm text-muted-foreground">{tr(h.what, lang)}</span>
            </span>
          </a>
        </li>
      ))}
    </ul>
  );
}
