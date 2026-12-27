"use client";
// v7: gift sittings. Someone (often abroad) pays ahead for a person who hasn't started a case yet.
// The credit waits on the recipient's mobile number and pays their sittings when they register one
import { useState } from "react";
import Link from "next/link";
import { motion } from "motion/react";
import { toast } from "sonner";
import { Check, Copy, Gift, Loader2, MessageCircle } from "lucide-react";
import { Wordmark } from "@/components/brand";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { LangToggle } from "@/components/shell";
import { MethodPicker } from "@/components/sponsors";
import { api, ApiError } from "@/lib/api";
import { rupees } from "@/lib/format";
import { useSession } from "@/lib/session";
import { cn } from "@/lib/utils";

const AMOUNTS = [500, 1000, 2500, 5000];

export default function GiftPage() {
  const { lang } = useSession();
  const [f, setF] = useState({ giverName: "", giverPhone: "", recipientName: "", recipientPhone: "", message: "" });
  const [amount, setAmount] = useState(1000);
  const [method, setMethod] = useState("card");
  const [busy, setBusy] = useState(false);
  const [done, setDone] = useState<{ code: string; link: string } | null>(null);
  const set = (k: keyof typeof f) => (e: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement>) => setF({ ...f, [k]: e.target.value });
  const valid = f.giverName.trim().length >= 2 && f.recipientName.trim().length >= 2 && /^\d{10}$/.test(f.recipientPhone) && amount >= 100 && amount <= 20000;

  async function send() {
    setBusy(true);
    try {
      const r = await api<{ code: string; link: string }>("/public/gifts", {
        auth: false,
        body: { ...f, giverPhone: f.giverPhone.trim() || undefined, message: f.message.trim() || undefined, amountPaise: amount * 100, method, language: lang },
      });
      setDone(r);
    } catch (e) {
      toast.error((e as ApiError).message);
    } finally {
      setBusy(false);
    }
  }

  return (
    <div className="min-h-dvh bg-background">
      <header className="mx-auto flex max-w-2xl items-center justify-between px-4 py-5">
        <Link href="/"><Wordmark /></Link>
        <LangToggle />
      </header>
      <main className="mx-auto max-w-2xl px-4 pb-16">
        <motion.div initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }} className="mb-6 text-center">
          <motion.div className="mx-auto mb-4 grid size-16 place-items-center rounded-3xl bg-primary/10 text-primary" animate={{ rotate: [0, -6, 6, 0] }} transition={{ duration: 2.4, repeat: Infinity, repeatDelay: 2 }}>
            <Gift className="size-8" />
          </motion.div>
          <h1 className="font-heading text-4xl">Gift sittings</h1>
          <p className="mx-auto mt-2 max-w-md text-muted-foreground">For a parent, a sibling, a friend who keeps saying &ldquo;it&apos;s too late now&rdquo;. Pay ahead from anywhere in the world. It waits on their number and pays for their sittings when they&apos;re ready.</p>
        </motion.div>

        {done ? (
          <motion.section initial={{ opacity: 0, scale: 0.97 }} animate={{ opacity: 1, scale: 1 }} className="rounded-3xl border bg-card p-6 text-center" data-testid="gift-done">
            <div className="mx-auto grid size-12 place-items-center rounded-full bg-emerald-100 text-emerald-700"><Check className="size-6" /></div>
            <h2 className="mt-3 text-xl font-semibold">{f.recipientName.split(" ")[0]} has {rupees(amount * 100)} waiting</h2>
            <p className="mt-1 text-sm text-muted-foreground">We&apos;ve sent them an SMS. You can also send the gift card yourself.</p>
            <div className="mt-4 rounded-2xl bg-muted px-4 py-3 font-mono text-lg tracking-widest" data-testid="gift-code">{done.code}</div>
            <div className="mt-4 flex flex-wrap justify-center gap-2">
              <Button variant="outline" onClick={() => { navigator.clipboard?.writeText(done.link); toast.success("Link copied"); }}><Copy className="size-4" /> Copy link</Button>
              <a className="inline-flex h-9 items-center gap-2 rounded-md bg-[#25D366] px-4 text-sm font-medium text-white" target="_blank" rel="noreferrer" href={`https://wa.me/?text=${encodeURIComponent(`I've gifted you sittings on Patch Up: ${done.link}`)}`}>
                <MessageCircle className="size-4" /> WhatsApp
              </a>
              <Link className="inline-flex h-9 items-center rounded-md px-4 text-sm underline" href={`/gift/${done.code}`}>See the gift card</Link>
            </div>
            <p className="mt-5 text-xs text-muted-foreground">If they never use it, it stays theirs for later. Whatever a case doesn&apos;t use is refunded to your card.</p>
          </motion.section>
        ) : (
          <section className="space-y-5 rounded-3xl border bg-card p-6">
            <div className="grid gap-4 sm:grid-cols-2">
              <div><Label htmlFor="gn">Your name</Label><Input id="gn" value={f.giverName} onChange={set("giverName")} placeholder="Imran Sheikh" data-testid="gift-giver" /></div>
              <div><Label htmlFor="gp">Your phone <span className="text-muted-foreground">(optional, any country)</span></Label><Input id="gp" value={f.giverPhone} onChange={set("giverPhone")} placeholder="+971 50 123 4567" data-testid="gift-giver-phone" /></div>
              <div><Label htmlFor="rn">Who is it for?</Label><Input id="rn" value={f.recipientName} onChange={set("recipientName")} placeholder="Abbu" data-testid="gift-recipient" /></div>
              <div><Label htmlFor="rp">Their Indian mobile</Label><Input id="rp" inputMode="numeric" value={f.recipientPhone} onChange={(e) => setF({ ...f, recipientPhone: e.target.value.replace(/\D/g, "").slice(-10) })} placeholder="98XXXXXXXX" data-testid="gift-recipient-phone" /></div>
            </div>
            <div>
              <Label>Amount</Label>
              <div className="mt-2 flex flex-wrap gap-2">
                {AMOUNTS.map((a) => (
                  <button key={a} type="button" onClick={() => setAmount(a)} className={cn("rounded-full border px-4 py-1.5 text-sm transition", amount === a ? "border-primary bg-primary text-primary-foreground" : "hover:border-primary/50")} data-testid={`gift-amount-${a}`}>
                    {rupees(a * 100)}
                  </button>
                ))}
                <div className="relative">
                  <span className="absolute left-3 top-1/2 -translate-y-1/2 text-sm text-muted-foreground">₹</span>
                  <Input inputMode="numeric" value={AMOUNTS.includes(amount) ? "" : String(amount || "")} onChange={(e) => setAmount(Number(e.target.value.replace(/\D/g, "")) || 0)} placeholder="Other" className="h-9 w-28 pl-6" />
                </div>
              </div>
              <p className="mt-1 text-xs text-muted-foreground">₹100 to ₹20,000. A 60 minute sitting with two experts is usually ₹600 to ₹2,400, and many experts&apos; first cases are free.</p>
            </div>
            <div><Label htmlFor="gm">A note <span className="text-muted-foreground">(optional)</span></Label><Textarea id="gm" value={f.message} onChange={set("message")} maxLength={300} placeholder="Abbu, talk to Bhaijaan once. For me." data-testid="gift-message" /></div>
            <div><Label>Pay with</Label><div className="mt-2"><MethodPicker value={method} onChange={setMethod} /></div></div>
            <Button className="w-full" size="lg" disabled={!valid || busy} onClick={send} data-testid="gift-send">
              {busy && <Loader2 className="size-4 animate-spin" />} Gift {rupees(amount * 100)}
            </Button>
            <p className="text-center text-xs text-muted-foreground">Sandbox checkout in this build: no real money moves.</p>
          </section>
        )}
      </main>
    </div>
  );
}
