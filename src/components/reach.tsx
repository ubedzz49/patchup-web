"use client";
// v4 reach: two gentle ways in for people not ready to fill a form (we call you; a free 10-minute
// explainer call), the FAQ, WhatsApp next to SMS, and the notes from our intake call on a case
import { useState } from "react";
import { useQuery } from "@tanstack/react-query";
import { motion } from "motion/react";
import { toast } from "sonner";
import { CalendarClock, ChevronDown, Headphones, Loader2, MessageCircle, PhoneCall, PhoneIncoming } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Switch } from "@/components/ui/switch";
import { Textarea } from "@/components/ui/textarea";
import { Dialog, DialogContent, DialogDescription, DialogFooter, DialogHeader, DialogTitle } from "@/components/ui/dialog";
import { Chip } from "./chip";
import { api, ApiError } from "@/lib/api";
import { when } from "@/lib/format";
import { cn } from "@/lib/utils";

const LANGS = [["en", "English"], ["hi", "हिंदी"], ["ur", "اردو"]] as const;

// ---------------------------------------------------------------------------------- gentle ways in
export function GentleWays() {
  const [open, setOpen] = useState<"intake" | "explain" | null>(null);
  return (
    <section id="talk-first" className="mx-auto max-w-6xl px-4 py-16">
      <div className="text-center">
        <p className="text-sm font-semibold uppercase tracking-widest text-primary">Not ready for a form?</p>
        <h2 className="mt-2 text-3xl font-semibold md:text-4xl">Talk to a person first</h2>
        <p className="mx-auto mt-3 max-w-2xl text-muted-foreground">Some things are easier to say out loud. Both of these are free, and you don&apos;t need an account.</p>
      </div>
      <div className="mt-10 grid gap-6 md:grid-cols-2">
        <motion.button whileHover={{ y: -3 }} onClick={() => setOpen("intake")} data-testid="open-callback" className="group rounded-3xl border bg-card p-7 text-left shadow-sm transition hover:border-primary/40 hover:shadow-md">
          <span className="grid size-12 place-items-center rounded-2xl bg-primary/10 text-primary"><PhoneIncoming className="size-6" /></span>
          <h3 className="mt-5 text-xl font-semibold">Call me instead</h3>
          <p className="mt-2 text-sm leading-relaxed text-muted-foreground">Leave your number and a good time. Someone from our team calls you, listens to what&apos;s happening, and sets up the case with you. Your panel hears our notes, so you only tell the story once.</p>
          <span className="mt-4 inline-flex text-sm font-medium text-primary group-hover:underline">Ask for a call →</span>
        </motion.button>
        <motion.button whileHover={{ y: -3 }} onClick={() => setOpen("explain")} data-testid="open-explain" className="group rounded-3xl border bg-card p-7 text-left shadow-sm transition hover:border-primary/40 hover:shadow-md">
          <span className="grid size-12 place-items-center rounded-2xl bg-gold/20 text-[#9a7420]"><CalendarClock className="size-6" /></span>
          <h3 className="mt-5 text-xl font-semibold">Explain Patch Up first</h3>
          <p className="mt-2 text-sm leading-relaxed text-muted-foreground">Pick a time for a free 10-minute call. We&apos;ll explain how the sittings work, what it costs and who&apos;s on the panel, and answer anything you&apos;re unsure about. No obligation.</p>
          <span className="mt-4 inline-flex text-sm font-medium text-primary group-hover:underline">Book a free call →</span>
        </motion.button>
      </div>
      {open && <CallbackDialog kind={open} onClose={() => setOpen(null)} />}
    </section>
  );
}

function CallbackDialog({ kind, onClose }: { kind: "intake" | "explain"; onClose: () => void }) {
  const [name, setName] = useState("");
  const [phone, setPhone] = useState("");
  const [language, setLanguage] = useState<string>("hi");
  const [bestTime, setBestTime] = useState("");
  const [note, setNote] = useState("");
  const [slot, setSlot] = useState<string | null>(null);
  const [busy, setBusy] = useState(false);
  const [done, setDone] = useState(false);
  const slots = useQuery({ queryKey: ["explain-slots"], enabled: kind === "explain", queryFn: () => api<{ slots: string[] }>("/public/callbacks/slots", { auth: false }) });
  const byDay = new Map<string, string[]>();
  for (const s of slots.data?.slots ?? []) {
    const day = new Date(s).toLocaleDateString("en-IN", { weekday: "short", day: "numeric", month: "short" });
    byDay.set(day, [...(byDay.get(day) ?? []), s]);
  }
  const ok = name.trim().length >= 2 && /^[6-9]\d{9}$/.test(phone) && (kind === "intake" || !!slot);

  async function send() {
    setBusy(true);
    try {
      await api("/public/callbacks", { auth: false, body: { kind, name: name.trim(), phone, language, ...(kind === "intake" ? { bestTime: bestTime.trim() || undefined, note: note.trim() || undefined } : { slotAt: slot }) } });
      setDone(true);
    } catch (e) {
      toast.error((e as ApiError).message);
      if ((e as ApiError).code === "slot_taken") slots.refetch();
    } finally {
      setBusy(false);
    }
  }

  return (
    <Dialog open onOpenChange={(o) => !o && onClose()}>
      <DialogContent className="max-h-[92dvh] overflow-auto sm:max-w-lg">
        {done ? (
          <div className="py-6 text-center" data-testid="callback-done">
            <span className="mx-auto grid size-14 place-items-center rounded-full bg-emerald-100 text-emerald-700"><PhoneCall className="size-7" /></span>
            <h3 className="mt-4 text-xl font-semibold">Thank you, {name.trim().split(/\s+/)[0]}</h3>
            <p className="mt-2 text-sm text-muted-foreground">
              {kind === "explain" ? `We'll call you on ${when(slot!)}. You'll get an SMS with the time.` : "Someone from our team will call you soon. You'll get an SMS confirming we have your request."}
            </p>
            <Button className="mt-6" onClick={onClose}>Done</Button>
          </div>
        ) : (
          <>
            <DialogHeader>
              <DialogTitle>{kind === "explain" ? "Book a free 10-minute call" : "We'll call you"}</DialogTitle>
              <DialogDescription>
                {kind === "explain" ? "Pick a time that suits you. We call from a regular number and keep it to ten minutes." : "Tell us how to reach you. You can share as little or as much as you like on the call."}
              </DialogDescription>
            </DialogHeader>
            <div className="space-y-4">
              <div className="grid gap-3 sm:grid-cols-2">
                <div className="space-y-1.5"><Label htmlFor="cb-name">Your name</Label><Input id="cb-name" value={name} onChange={(e) => setName(e.target.value)} maxLength={80} data-testid="cb-name" /></div>
                <div className="space-y-1.5"><Label htmlFor="cb-phone">Mobile</Label><Input id="cb-phone" inputMode="numeric" maxLength={10} placeholder="10 digits" value={phone} onChange={(e) => setPhone(e.target.value.replace(/\D/g, ""))} data-testid="cb-phone" /></div>
              </div>
              <div className="space-y-1.5">
                <Label>Language for the call</Label>
                <div className="flex flex-wrap gap-2">{LANGS.map(([id, l]) => <Chip key={id} active={language === id} onClick={() => setLanguage(id)}>{l}</Chip>)}</div>
              </div>
              {kind === "intake" ? (
                <>
                  <div className="space-y-1.5"><Label htmlFor="cb-time">A good time to call <span className="font-normal text-muted-foreground">(optional)</span></Label><Input id="cb-time" value={bestTime} onChange={(e) => setBestTime(e.target.value)} placeholder="Weekday evenings after 7" maxLength={80} data-testid="cb-time" /></div>
                  <div className="space-y-1.5"><Label htmlFor="cb-note">Anything we should know first? <span className="font-normal text-muted-foreground">(optional)</span></Label><Textarea id="cb-note" rows={3} value={note} onChange={(e) => setNote(e.target.value)} maxLength={1000} placeholder="It's about my brother and our father's house…" data-testid="cb-note" /></div>
                </>
              ) : (
                <div className="space-y-3">
                  <Label>Pick a time (IST)</Label>
                  {slots.isLoading && <Loader2 className="size-5 animate-spin text-primary" />}
                  {[...byDay.entries()].slice(0, 3).map(([day, list]) => (
                    <div key={day}>
                      <div className="mb-1.5 text-xs font-medium text-muted-foreground">{day}</div>
                      <div className="flex flex-wrap gap-1.5">
                        {list.map((s) => (
                          <button key={s} onClick={() => setSlot(s)} data-testid="cb-slot"
                            className={cn("rounded-full border px-3 py-1 text-xs font-medium transition", slot === s ? "border-primary bg-primary text-primary-foreground" : "bg-card hover:border-primary/50")}>
                            {new Date(s).toLocaleTimeString("en-IN", { hour: "numeric", minute: "2-digit" })}
                          </button>
                        ))}
                      </div>
                    </div>
                  ))}
                </div>
              )}
              <p className="text-xs text-muted-foreground">If anyone is in danger right now, please call 112. Patch Up is for disagreements that can be solved by talking.</p>
            </div>
            <DialogFooter>
              <Button disabled={!ok || busy} onClick={send} data-testid="cb-send">
                {busy && <Loader2 className="size-4 animate-spin" />} {kind === "explain" ? "Book my call" : "Please call me"}
              </Button>
            </DialogFooter>
          </>
        )}
      </DialogContent>
    </Dialog>
  );
}

// ---------------------------------------------------------------------------------- FAQ
export const FAQ: { q: string; a: string }[] = [
  { q: "Is this legal mediation?", a: "No. Patch Up offers guided conversations with a psychologist and, if you wish, a scholar of your faith. It isn't mediation under the Mediation Act 2023, it isn't legal advice, and nothing agreed here is a legally binding settlement. If you need formal paperwork, take your understanding to a lawyer." },
  { q: "The other person doesn't use apps. Can they still join?", a: "Yes. Only the person who registers the case needs an account. Everyone else gets an SMS (and WhatsApp, if they like) with a private link. They tap it, and they're in the sitting. Nothing to install." },
  { q: "What if the other side never joins?", a: "We gently remind them. If they still don't join, you can close the case as \"The other side didn't join\". You get 90% back; 8% goes to the experts for their time and 2% to Patch Up." },
  { q: "How much does it cost?", a: "Each expert sets their own rate, from ₹1 to ₹20 a minute, and you see every rate before you choose. You pay sitting by sitting, unused minutes come back automatically, and panel prep time is never charged. Many new experts take their first three cases free." },
  { q: "Are the sittings recorded?", a: "Yes, for everyone's safety. Recordings are private: only you, your panel and our safety team can access them, and only if you chose to share them with the family. They're deleted three days after the last sitting, unless a safety report is open." },
  { q: "Do I need a scholar?", a: "No. A psychologist is always on the panel. A scholar is optional. Many families find guidance from their faith helps; others don't want it. When the two sides follow different faiths, you can choose a scholar from each." },
  { q: "Can someone we both respect sit in?", a: "Yes. You can add a trusted elder or friend as a mediator. They join the panel prep and the family sittings for free, without an account, and get an SMS before each one." },
  { q: "What kinds of disputes can't you take?", a: "Anything involving violence, threats, abuse, dowry demands, harassment, self-harm, or a matter already in court. These need protection, not a conversation. We'll show you helplines straight away." },
  { q: "How long does it take?", a: "Everything happens within 30 days: short one-to-ones, then three family sittings called Listening, Understanding and Mending. If things settle sooner, you can close the case after any family sitting." },
  { q: "Which languages do you support?", a: "Sittings can be held in eleven languages: English, Hindi, Urdu, Bengali, Marathi, Gujarati, Punjabi, Tamil, Telugu, Kannada and Malayalam. Experts list the ones they speak, so you can choose a panel that talks the way your family does. The website itself is in English, Hindi and Urdu." },
  { q: "Can more than two people be in one case?", a: "Yes, up to four. Three brothers and a sister dividing a house, or a couple and both mothers: everyone gets their own one-on-ones and check-ins, and the family sittings run a little longer (75 minutes for three people, 90 for four) so every voice is heard." },
  { q: "Does an AI listen to our sittings?", a: "Only to help your panel take notes. After a sitting, the recording is turned into a transcript and a short summary that only your psychologist and scholar can see. They check it against what they heard; nobody else reads it, and it is deleted with the recordings, three days after the last sitting." },
];

export function Faq() {
  const [open, setOpen] = useState<number | null>(0);
  return (
    <section id="faq" className="mx-auto max-w-3xl px-4 py-20">
      <h2 className="text-center text-3xl font-semibold md:text-4xl">Questions families ask us</h2>
      <ul className="mt-10 space-y-3">
        {FAQ.map((f, i) => (
          <li key={f.q} className="rounded-2xl border bg-card" data-testid="faq-item">
            <button className="flex w-full items-center gap-3 p-5 text-left" onClick={() => setOpen(open === i ? null : i)} aria-expanded={open === i}>
              <span className="flex-1 font-medium">{f.q}</span>
              <ChevronDown className={cn("size-4 shrink-0 text-muted-foreground transition", open === i && "rotate-180")} />
            </button>
            {open === i && <p className="px-5 pb-5 text-sm leading-relaxed text-muted-foreground">{f.a}</p>}
          </li>
        ))}
      </ul>
    </section>
  );
}

// ---------------------------------------------------------------------------------- WhatsApp
export function WhatsAppToggle({ source, auth = true, compact = false }: { source: string; auth?: boolean; compact?: boolean }) {
  const q = useQuery({ queryKey: ["whatsapp", source], queryFn: () => api<{ on: boolean }>(source, { auth }) });
  const [busy, setBusy] = useState(false);
  if (!q.data) return null;
  return (
    <div className={cn("flex items-center gap-3 rounded-2xl border bg-card", compact ? "p-3" : "p-4")} data-testid="whatsapp-toggle">
      <span className="grid size-9 shrink-0 place-items-center rounded-full bg-[#e7f6ec] text-[#1f8f4e]"><MessageCircle className="size-4" /></span>
      <div className="min-w-0 flex-1">
        <div className="text-sm font-semibold">Also send updates on WhatsApp</div>
        <div className="text-xs text-muted-foreground">Same messages as SMS: sitting times, reminders and links.</div>
      </div>
      <Switch
        checked={q.data.on}
        disabled={busy}
        data-testid="whatsapp-switch"
        onCheckedChange={async (on) => {
          setBusy(true);
          try {
            await api(source, { method: "PUT", body: { on }, auth });
            toast.success(on ? "You'll get updates on WhatsApp too" : "WhatsApp updates turned off");
            q.refetch();
          } catch (e) {
            toast.error((e as ApiError).message);
          } finally {
            setBusy(false);
          }
        }}
      />
    </div>
  );
}

// ---------------------------------------------------------------------------------- intake call
export function IntakeCallCard({ call }: { call: { calledAt: string; note: string; recordingUrl: string | null } | null }) {
  if (!call) return null;
  return (
    <section className="rounded-3xl border bg-card p-6" data-testid="intake-call">
      <div className="flex items-center gap-2">
        <Headphones className="size-5 text-primary" />
        <h2 className="text-lg font-semibold">From our first call</h2>
        <span className="ml-auto text-xs text-muted-foreground">{when(call.calledAt)}</span>
      </div>
      <p className="mt-1 text-xs text-muted-foreground">This family asked us to call them. These are our team&apos;s notes, so nobody has to tell the story twice.</p>
      {call.note && <p className="mt-3 whitespace-pre-wrap rounded-2xl bg-muted/60 p-4 text-sm leading-relaxed">{call.note}</p>}
      {call.recordingUrl && <audio controls src={call.recordingUrl} className="mt-3 w-full" data-testid="intake-recording" />}
    </section>
  );
}
