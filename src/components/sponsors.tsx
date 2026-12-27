"use client";
// v7 "someone else can pay": the family sends a pay link to a relative or friend (often abroad),
// who pays for sittings or pays ahead without seeing anything private
import { useState } from "react";
import { useQuery, useQueryClient } from "@tanstack/react-query";
import { toast } from "sonner";
import { Copy, Gift, HandCoins, Loader2, MessageCircle, Plus, X } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { api, ApiError } from "@/lib/api";
import { rupees } from "@/lib/format";
import { cn } from "@/lib/utils";

interface Sponsor {
  id: string;
  name: string;
  phone: string;
  link: string;
  paidPaise: number;
}
interface SponsorsReply {
  sponsors: Sponsor[];
  credit: { casePaise: number; giftPaise: number; from: string[] };
}

const first = (n: string) => n.trim().split(/\s+/)[0];
const waShare = (s: Sponsor, caseName: string) =>
  `https://wa.me/?text=${encodeURIComponent(`Assalamu alaikum / Namaste ${first(s.name)}, we've started guided family sittings on Patch Up for "${caseName}". If you'd like to help, you can pay for sittings here. You'll only see the sittings and amounts, nothing private: ${s.link}`)}`;

export function SponsorsCard({ caseId, caseName }: { caseId: string; caseName: string }) {
  const qc = useQueryClient();
  const q = useQuery({ queryKey: ["sponsors", caseId], queryFn: () => api<SponsorsReply>(`/payments/sponsors?caseId=${caseId}`), refetchInterval: 15000 });
  const [open, setOpen] = useState(false);
  const [name, setName] = useState("");
  const [phone, setPhone] = useState("");
  const [busy, setBusy] = useState(false);
  const refresh = () => qc.invalidateQueries({ queryKey: ["sponsors", caseId] });

  async function add() {
    setBusy(true);
    try {
      const r = await api<{ sponsor: Sponsor }>("/payments/sponsors", { body: { caseId, name: name.trim(), phone } });
      toast.success(/^\+/.test(r.sponsor.phone) ? `Link ready. Send it to ${first(name)} on WhatsApp.` : `${first(name)} will get an SMS with the link.`);
      setName("");
      setPhone("");
      setOpen(false);
      refresh();
    } catch (e) {
      toast.error((e as ApiError).message);
    } finally {
      setBusy(false);
    }
  }
  const credit = q.data?.credit;
  const creditTotal = (credit?.casePaise ?? 0) + (credit?.giftPaise ?? 0);

  return (
    <div className="rounded-3xl border bg-card p-5" data-testid="sponsors-card">
      <div className="flex items-center gap-2 text-sm font-semibold"><HandCoins className="size-4 text-primary" /> Someone else can pay</div>
      <p className="mt-1 text-xs text-muted-foreground">A brother abroad, an aunt, a friend. Send them a link: they pay for sittings and see only the sittings and amounts, never what&apos;s said. Anything unused goes back to them.</p>

      {creditTotal > 0 && (
        <div className="mt-3 rounded-2xl bg-emerald-50 p-3 text-sm text-emerald-900 ring-1 ring-emerald-100" data-testid="credit-banner">
          <div className="flex items-center gap-1.5 font-semibold"><Gift className="size-4" /> {rupees(creditTotal)} ready to use</div>
          <div className="text-xs">From {credit!.from.join(", ")}. A sitting is paid from it automatically when it covers the whole sitting.</div>
        </div>
      )}

      {(q.data?.sponsors ?? []).length > 0 && (
        <ul className="mt-3 space-y-2">
          {q.data!.sponsors.map((s) => (
            <li key={s.id} className="rounded-2xl border p-3" data-testid="sponsor-row">
              <div className="flex items-center gap-2">
                <div className="grid size-8 place-items-center rounded-full bg-accent text-sm font-semibold text-accent-foreground">{s.name[0]}</div>
                <div className="min-w-0 flex-1">
                  <div className="truncate text-sm font-medium">{s.name}</div>
                  <div className="text-xs text-muted-foreground">{s.phone} · {s.paidPaise > 0 ? <span className="text-emerald-700">paid {rupees(s.paidPaise)}</span> : "hasn't paid yet"}</div>
                </div>
                <button
                  className="text-muted-foreground hover:text-foreground"
                  aria-label={`Remove ${s.name}`}
                  onClick={async () => {
                    await api(`/payments/sponsors/${s.id}`, { method: "DELETE" }).catch(() => null);
                    refresh();
                  }}
                >
                  <X className="size-4" />
                </button>
              </div>
              <div className="mt-2 flex gap-2">
                <Button size="sm" variant="outline" className="h-8 flex-1" onClick={() => navigator.clipboard?.writeText(s.link).then(() => toast.success("Link copied"))} data-testid="copy-pay-link">
                  <Copy className="size-3.5" /> Copy link
                </Button>
                <a href={waShare(s, caseName)} target="_blank" rel="noreferrer" className="inline-flex h-8 flex-1 items-center justify-center gap-1.5 rounded-lg bg-[#25d366] px-3 text-sm font-medium text-white">
                  <MessageCircle className="size-3.5" /> WhatsApp
                </a>
              </div>
            </li>
          ))}
        </ul>
      )}

      {open ? (
        <div className="mt-3 space-y-2">
          <div className="space-y-1"><Label htmlFor="sp-name">Their name</Label><Input id="sp-name" value={name} onChange={(e) => setName(e.target.value)} placeholder="Imran Bhai" maxLength={80} data-testid="sponsor-name" /></div>
          <div className="space-y-1">
            <Label htmlFor="sp-phone">Mobile</Label>
            <Input id="sp-phone" inputMode="tel" value={phone} onChange={(e) => setPhone(e.target.value)} placeholder="98xxxxxxxx or +971 50 123 4567" maxLength={24} data-testid="sponsor-phone" />
            <p className="text-[11px] text-muted-foreground">Abroad? Use + and the country code. You&apos;ll send them the link on WhatsApp.</p>
          </div>
          <div className="flex gap-2">
            <Button size="sm" disabled={busy || name.trim().length < 2 || phone.replace(/\D/g, "").length < 8} onClick={add} data-testid="sponsor-save">
              {busy && <Loader2 className="size-4 animate-spin" />} Create pay link
            </Button>
            <Button size="sm" variant="ghost" onClick={() => setOpen(false)}>Cancel</Button>
          </div>
        </div>
      ) : (
        <Button size="sm" variant="outline" className="mt-3" onClick={() => setOpen(true)} data-testid="add-sponsor">
          <Plus className="size-4" /> Ask someone to help pay
        </Button>
      )}
    </div>
  );
}

// a small, calm picker used on the pay and gift pages
export function MethodPicker({ value, onChange }: { value: string; onChange: (m: string) => void }) {
  return (
    <div className="grid grid-cols-3 gap-2" role="radiogroup" aria-label="Payment method">
      {[["upi", "UPI"], ["card", "Card · any country"], ["netbanking", "Netbanking"]].map(([id, label]) => (
        <button key={id} type="button" role="radio" aria-checked={value === id} onClick={() => onChange(id)} data-testid={`method-${id}`} className={cn("rounded-xl border px-3 py-2 text-xs font-medium transition", value === id ? "border-primary bg-primary/10 text-primary" : "bg-card hover:border-primary/40")}>
          {label}
        </button>
      ))}
    </div>
  );
}
