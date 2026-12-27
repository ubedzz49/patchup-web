"use client";
// v7: the page a relative or friend opens from a family's pay link. No account. They see the case's
// name, who asked, and each sitting with its amount, never the story, the chat or anyone's notes
import { use, useState } from "react";
import { useQuery } from "@tanstack/react-query";
import { motion } from "motion/react";
import { toast } from "sonner";
import { CalendarClock, Check, HandCoins, Heart, Loader2, Lock, Sparkles } from "lucide-react";
import { Wordmark } from "@/components/brand";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { LangToggle } from "@/components/shell";
import { MethodPicker } from "@/components/sponsors";
import { api, ApiError } from "@/lib/api";
import { rupees, when } from "@/lib/format";
import { useCaseLang } from "@/lib/use-case-lang";
import { cn } from "@/lib/utils";

interface PayPage {
  sponsor: { name: string };
  case: { name: string; askedBy: string; status: string; language: string; panel: { name: string; kind: string }[] };
  sittings: { id: string; label: string; minutes: number; status: string; scheduledAt: string | null; amountPaise: number; paidBy: string | null; payable: boolean }[];
  remainingPaise: number;
  aheadLeftPaise: number;
  aheadTotalPaise: number;
  paidByYouPaise: number;
}

export default function PayLinkPage({ params }: { params: Promise<{ token: string }> }) {
  const { token } = use(params);
  const q = useQuery({ queryKey: ["pay", token], queryFn: () => api<PayPage>(`/public/pay/${token}`, { auth: false }), retry: false, refetchInterval: 15000 });
  useCaseLang(q.data?.case.language);
  const [method, setMethod] = useState("upi");
  const [busy, setBusy] = useState<string | null>(null);
  const [custom, setCustom] = useState("");

  if (q.isError) {
    return (
      <div className="grid min-h-dvh place-items-center px-4 text-center">
        <div>
          <Wordmark />
          <p className="mt-6 max-w-sm text-muted-foreground">{(q.error as ApiError).message}</p>
        </div>
      </div>
    );
  }
  if (!q.data) return <div className="grid min-h-dvh place-items-center"><Loader2 className="size-6 animate-spin text-primary" /></div>;
  const d = q.data;
  const open = d.case.status === "active" || d.case.status === "awaiting_panel";

  async function paySitting(id: string) {
    setBusy(id);
    try {
      await api(`/public/pay/${token}/sittings/${id}`, { auth: false, body: { method } });
      toast.success("Thank you. That sitting is paid.");
      q.refetch();
    } catch (e) {
      toast.error((e as ApiError).message);
    } finally {
      setBusy(null);
    }
  }
  async function payAhead(amountPaise: number) {
    setBusy("ahead");
    try {
      const r = await api<{ paidNow: number }>(`/public/pay/${token}/ahead`, { auth: false, body: { amountPaise, method } });
      toast.success(r.paidNow ? `Thank you. ${r.paidNow} scheduled sitting${r.paidNow > 1 ? "s were" : " was"} paid straight away.` : "Thank you. Sittings will be paid from this as they're booked.");
      setCustom("");
      q.refetch();
    } catch (e) {
      toast.error((e as ApiError).message);
    } finally {
      setBusy(null);
    }
  }
  const customPaise = Math.round(Number(custom || 0) * 100);

  return (
    <div className="min-h-dvh bg-background">
      <header className="mx-auto flex max-w-3xl items-center justify-between px-4 py-5">
        <Wordmark />
        <LangToggle />
      </header>
      <main className="mx-auto max-w-3xl space-y-6 px-4 pb-16">
        <motion.section initial={{ opacity: 0, y: 12 }} animate={{ opacity: 1, y: 0 }} className="relative overflow-hidden rounded-3xl bg-gradient-to-br from-primary to-[#9a3412] p-7 text-primary-foreground shadow-lg">
          <motion.div aria-hidden className="absolute -right-10 -top-10 size-48 rounded-full bg-white/10" animate={{ scale: [1, 1.08, 1] }} transition={{ duration: 6, repeat: Infinity }} />
          <div className="relative">
            <div className="flex items-center gap-2 text-sm font-medium text-primary-foreground/80"><Heart className="size-4" /> {d.sponsor.name}, you&apos;ve been asked to help</div>
            <h1 className="mt-3 text-3xl font-semibold leading-tight" data-testid="pay-case-name">{d.case.name.includes(": ") ? <>{d.case.name.slice(0, d.case.name.indexOf(": "))}: <span className="font-display font-medium italic text-[#fbe3a0]">{d.case.name.slice(d.case.name.indexOf(": ") + 2)}</span></> : d.case.name}</h1>
            <p className="mt-3 max-w-xl text-primary-foreground/90">{d.case.askedBy} started guided family sittings {d.case.panel.length ? `with ${d.case.panel.map((p) => p.name).join(" and ")}` : "with a verified panel"}. Paying for a sitting is a quiet way to say you want them to talk again.</p>
            <div className="mt-5 flex flex-wrap gap-2 text-xs">
              <span className="inline-flex items-center gap-1 rounded-full bg-white/15 px-3 py-1"><Lock className="size-3" /> You see sittings and amounts only</span>
              <span className="inline-flex items-center gap-1 rounded-full bg-white/15 px-3 py-1"><HandCoins className="size-3" /> Anything unused comes back to you</span>
            </div>
          </div>
        </motion.section>

        {d.paidByYouPaise > 0 && (
          <div className="flex items-center gap-3 rounded-2xl bg-emerald-50 p-4 text-sm text-emerald-900 ring-1 ring-emerald-100" data-testid="paid-by-you">
            <Check className="size-5" /> You&apos;ve given {rupees(d.paidByYouPaise)} so far{d.aheadLeftPaise > 0 ? `, and ${rupees(d.aheadLeftPaise)} of it is waiting for the next sittings` : ""}. Thank you.
          </div>
        )}

        {open && (
          <section className="rounded-3xl border bg-card p-5">
            <h2 className="font-semibold">How would you like to pay?</h2>
            <p className="mb-3 text-xs text-muted-foreground">Sandbox checkout in this build: no real money moves.</p>
            <MethodPicker value={method} onChange={setMethod} />
          </section>
        )}

        {open && d.remainingPaise > 0 && (
          <section className="rounded-3xl border border-gold/40 bg-accent/50 p-5" data-testid="pay-ahead">
            <div className="flex items-center gap-2 font-semibold"><Sparkles className="size-4 text-primary" /> Pay ahead</div>
            <p className="mt-1 text-sm text-muted-foreground">Sittings are paid from it automatically as they&apos;re booked. If the family needs less, the rest comes back to you when the case closes.</p>
            <div className="mt-4 flex flex-wrap items-center gap-2">
              <Button disabled={!!busy} onClick={() => payAhead(d.remainingPaise)} data-testid="pay-ahead-all">
                {busy === "ahead" && <Loader2 className="size-4 animate-spin" />} Cover everything left · {rupees(d.remainingPaise)}
              </Button>
              <div className="flex items-center gap-2">
                <span className="text-sm text-muted-foreground">or</span>
                <div className="relative">
                  <span className="absolute left-3 top-1/2 -translate-y-1/2 text-sm text-muted-foreground">₹</span>
                  <Input inputMode="numeric" value={custom} onChange={(e) => setCustom(e.target.value.replace(/\D/g, ""))} placeholder="1000" className="w-28 pl-6" data-testid="pay-ahead-amount" />
                </div>
                <Button variant="outline" disabled={!!busy || customPaise < 100_00} onClick={() => payAhead(customPaise)} data-testid="pay-ahead-custom">Give</Button>
              </div>
            </div>
          </section>
        )}

        <section className="rounded-3xl border bg-card p-5">
          <h2 className="mb-3 font-semibold">The sittings</h2>
          <ul className="space-y-2">
            {d.sittings.map((s, i) => (
              <motion.li key={s.id} initial={{ opacity: 0, y: 6 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: i * 0.03 }} className={cn("flex items-center gap-3 rounded-2xl border p-3", s.paidBy && "bg-muted/40")} data-testid="pay-sitting">
                <div className="min-w-0 flex-1">
                  <div className="truncate text-sm font-medium">{s.label}</div>
                  <div className="flex flex-wrap gap-x-3 text-xs text-muted-foreground">
                    <span>{s.minutes} min</span>
                    {s.scheduledAt && <span className="inline-flex items-center gap-1"><CalendarClock className="size-3" /> {when(s.scheduledAt)}</span>}
                  </div>
                </div>
                <div className="text-right">
                  <div className="text-sm font-semibold">{s.amountPaise ? rupees(s.amountPaise) : "Free"}</div>
                  {s.paidBy ? (
                    <div className="text-xs text-emerald-700">{s.paidBy === "you" ? "Paid by you" : s.paidBy === "family" ? "Paid by the family" : s.paidBy === "free" ? "No charge" : `Paid by ${s.paidBy}`}</div>
                  ) : s.payable ? (
                    <Button size="sm" className="mt-1 h-7" disabled={!!busy} onClick={() => paySitting(s.id)} data-testid="pay-this-sitting">
                      {busy === s.id && <Loader2 className="size-3.5 animate-spin" />} Pay
                    </Button>
                  ) : (
                    <div className="text-xs text-muted-foreground">{s.status === "planned" || s.status === "proposing" ? "Not booked yet" : ""}</div>
                  )}
                </div>
              </motion.li>
            ))}
          </ul>
        </section>
        {!open && <p className="text-center text-sm text-muted-foreground">This case has closed. Thank you for being there for this family.</p>}
      </main>
    </div>
  );
}
