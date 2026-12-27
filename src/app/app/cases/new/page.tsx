"use client";
import { useMemo, useState } from "react";
import { useRouter } from "next/navigation";
import { useQueries, useQuery } from "@tanstack/react-query";
import { AnimatePresence, motion } from "motion/react";
import { toast } from "sonner";
import * as Icons from "lucide-react";
import { ArrowLeft, ArrowRight, Check, HeartHandshake, Loader2, ShieldAlert, ShieldCheck, Trash2, UserPlus } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { Switch } from "@/components/ui/switch";
import { Checkbox } from "@/components/ui/checkbox";
import { Chip } from "@/components/chip";
import { VoiceRecorder } from "@/components/voice-recorder";
import { ExpertCard, ExpertProfileDialog, type Expert, type TogetherReply } from "@/components/expert-card";
import { HelpNumbers } from "@/components/help-numbers";
import { CATEGORIES, RELIGIONS, SCHOLAR_RELIGIONS, jointMinutes, religionLabel, tr } from "@/content/catalog";
import { api, ApiError, putFile } from "@/lib/api";
import { rupees } from "@/lib/format";
import { useSession } from "@/lib/session";
import { cn } from "@/lib/utils";

type Screening = { physicalHarm: boolean | null; threatsOrFear: boolean | null; dowryOrAbuse: boolean | null; selfHarm: boolean | null; courtOrPolice: boolean | null };
type Party = { name: string; relation: string; phone: string; religion: string };

const QUESTIONS: { key: keyof Screening; q: string }[] = [
  { key: "physicalHarm", q: "Has anyone been hit, pushed, locked in, or physically hurt?" },
  { key: "threatsOrFear", q: "Has anyone been threatened, or is anyone afraid for their safety?" },
  { key: "dowryOrAbuse", q: "Is there any dowry demand, humiliation, harassment or abuse, including between husband and wife?" },
  { key: "selfHarm", q: "Is anyone thinking about hurting themselves?" },
  { key: "courtOrPolice", q: "Is this matter already with a court or the police?" },
];

const TERMS = [
  ["Not legal mediation", "Patch Up is a guided conversation service. It is not mediation under the Mediation Act 2023, not legal advice, and nothing agreed here is a legally binding settlement."],
  ["Not therapy or medical treatment", "If anyone is in danger, call 112."],
  ["Husband and wife", "Welcome only when there is no dowry demand, violence, humiliation, harassment or abuse. If any of these comes out later, the panel will stop the case and share help numbers."],
  ["Every sitting is recorded", "You choose below whether recordings are shared with the people in the case. We keep recordings until 3 days after the last sitting, then delete them, unless a report or complaint is open."],
  ["Code of conduct", "No abuse, threats, or pressuring an expert to take a side, in chat or sittings. If an expert reports a breach and we confirm it, the case is closed without refund and the chat is shared with everyone by SMS link."],
  ["You pay for everyone", "Each sitting is paid before it starts. Unused minutes are refunded automatically."],
  ["If someone never joins", "10% of the amount paid for the missed sitting is kept (8% for the experts in the ratio of their rates, 2% for Patch Up) and 90% is refunded."],
  ["30 days", "All sittings should happen within 30 days of the case starting."],
];

const STEPS = ["stepSafety", "stepIssue", "stepPeople", "stepPanel", "stepTerms"] as const;

export default function NewCase() {
  const { me, t, lang } = useSession();
  const router = useRouter();
  const [step, setStep] = useState(0);
  const [busy, setBusy] = useState(false);
  const [blocked, setBlocked] = useState<null | "safety" | "self_harm" | "legal">(null);
  const [screening, setScreening] = useState<Screening>({ physicalHarm: null, threatsOrFear: null, dowryOrAbuse: null, selfHarm: null, courtOrPolice: null });

  const [category, setCategory] = useState<string | null>(null);
  const [subType, setSubType] = useState<string | null>(null);
  const [title, setTitle] = useState("");
  const [description, setDescription] = useState("");
  const [voice, setVoice] = useState<Blob | null>(null);
  const [sinceText, setSince] = useState("");
  const [hoped, setHoped] = useState("");

  const [ownerIsParty, setOwnerIsParty] = useState(true);
  const [parties, setParties] = useState<Party[]>([
    { name: "", relation: "Me", phone: "", religion: "" },
    { name: "", relation: "", phone: "", religion: "" },
  ]);

  // the family builds its own panel: a psychologist, a scholar, or both (at least one)
  const [wantsPsych, setWantsPsych] = useState(true);
  const [wantsScholar, setWantsScholar] = useState(true);
  const [psych, setPsych] = useState<string | null>(null);
  const [scholars, setScholars] = useState<string[]>([]);
  const [view, setView] = useState<string | null>(null);
  const [shareRec, setShareRec] = useState(true);
  const [medOn, setMedOn] = useState(false);
  const [medName, setMedName] = useState("");
  const [medPhone, setMedPhone] = useState("");
  const [agree, setAgree] = useState(false);

  const effectiveParties = parties.map((p, i) => (ownerIsParty && i === 0 ? { ...p, name: me?.name ?? p.name, religion: p.religion || me?.religion || "" } : p));
  const partyFaiths = [...new Set(effectiveParties.map((p) => p.religion).filter((r) => SCHOLAR_RELIGIONS.some((s) => s.id === r)))];
  const [scholarFaith, setScholarFaith] = useState<string>("");
  const faithForScholar = scholarFaith || partyFaiths[0] || "";

  // each card carries the expert's record in this family's kind of case, best record first
  const focusQ = category ? `&focus=${category}` : "";
  const psychQ = useQuery({ queryKey: ["experts", "psychologist", category], enabled: step === 3 && wantsPsych, queryFn: () => api<{ experts: Expert[] }>(`/experts?role=psychologist${focusQ}`) });
  const scholarQ = useQuery({ queryKey: ["experts", "scholar", category], enabled: step === 3 && wantsScholar, queryFn: () => api<{ experts: Expert[] }>(`/experts?role=scholar${focusQ}`) });
  const allExperts = [...(psychQ.data?.experts ?? []), ...(scholarQ.data?.experts ?? [])];
  const byId = (id: string | null) => allExperts.find((e) => e.id === id);
  const chosenPsych = wantsPsych ? psych : null;
  const chosenScholars = wantsScholar ? scholars : [];
  const scholarKey = chosenScholars.join();

  // "Mended 3 of 5 with Maulana Arif": once someone is chosen, the other experts they have finished
  // cases with say so on their cards
  const chosen = [chosenPsych, ...chosenScholars].filter(Boolean) as string[];
  const togetherQs = useQueries({ queries: chosen.map((id) => ({ queryKey: ["together", id], enabled: step === 3, queryFn: () => api<TogetherReply>(`/public/together/${id}`, { auth: false }) })) });
  const pairedWith = (expertId: string) => {
    for (const [i, id] of chosen.entries()) {
      if (id === expertId) continue;
      const hit = togetherQs[i]?.data?.partners.find((x) => x.id === expertId);
      if (hit && hit.mended > 0) return `Mended ${hit.mended} of ${hit.cases} with ${byId(id)?.name ?? "your choice"}`;
    }
    return undefined;
  };

  // price if every billed minute is used: 1-on-1s, family sittings and check-ins (panel prep free)
  const estimate = useMemo(() => {
    const p = byId(chosenPsych);
    const sch = chosenScholars.map(byId).filter(Boolean) as Expert[];
    if (!p && !sch.length) return null;
    const rate = (e?: Expert) => (e ? (e.freeCasesLeft > 0 ? 0 : e.ratePaise) : 0);
    const n = effectiveParties.length;
    const all = rate(p) + sch.reduce((s, e) => s + rate(e), 0);
    const schAvg = sch.length ? sch.reduce((s, e) => s + rate(e), 0) / sch.length : 0;
    // one-on-ones: 15 minutes with each kind of expert, or 30 with the only one
    const ones = p && sch.length ? n * 15 * (rate(p) + schAvg) : p ? n * 30 * rate(p) : n * 30 * schAvg;
    // family sittings run 60 minutes for two people, 15 more for each extra person
    return Math.round(ones + 3 * jointMinutes(n) * all + 2 * n * 15 * all);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [chosenPsych, scholarKey, allExperts.length, effectiveParties.length]);

  const MAX_PEOPLE = 4;
  const addPerson = () => setParties((ps) => (ps.length < MAX_PEOPLE ? [...ps, { name: "", relation: "", phone: "", religion: "" }] : ps));
  const removePerson = (i: number) => setParties((ps) => (ps.length > 2 ? ps.filter((_, j) => j !== i) : ps));

  function canNext(): boolean {
    if (step === 0) return Object.values(screening).every((v) => v !== null);
    if (step === 1) return !!category && !!subType && title.trim().length >= 3 && description.trim().length >= 20;
    if (step === 2) return effectiveParties.every((p, i) => p.name.trim().length >= 2 && p.relation.trim().length >= 2 && ((ownerIsParty && i === 0) || /^[6-9]\d{9}$/.test(p.phone))) && (!medOn || (medName.trim().length >= 2 && /^[6-9]\d{9}$/.test(medPhone)));
    if (step === 3) return (wantsPsych || wantsScholar) && (!wantsPsych || !!psych) && (!wantsScholar || scholars.length >= 1);
    return agree;
  }

  async function next() {
    if (step === 0) {
      setBusy(true);
      try {
        const r = await api<{ ok: boolean; reason?: "safety" | "self_harm" | "legal" }>("/cases/screening", { body: screening });
        if (!r.ok) return setBlocked(r.reason!);
      } catch (e) {
        return toast.error((e as ApiError).message);
      } finally {
        setBusy(false);
      }
    }
    setStep((s) => s + 1);
    window.scrollTo({ top: 0, behavior: "smooth" });
  }

  async function submit() {
    setBusy(true);
    try {
      let voiceNoteKey: string | undefined;
      if (voice) {
        const type = voice.type || "audio/webm";
        const u = await api<{ key: string; uploadUrl: string }>("/cases/voice-note-url", { body: { contentType: type } });
        await putFile(u.uploadUrl, voice, type);
        voiceNoteKey = u.key;
      }
      const r = await api<{ id: string }>("/cases", {
        body: {
          screening,
          ownerIsParty,
          category,
          subType,
          title: title.trim(),
          description: description.trim(),
          voiceNoteKey,
          sinceText: sinceText.trim(),
          hopedOutcome: hoped.trim(),
          // the case runs in the language this person is using the app in
          preferredLanguage: lang,
          parties: effectiveParties.map((p, i) => ({ name: p.name.trim(), relation: p.relation.trim(), phone: ownerIsParty && i === 0 ? "0000000000" : p.phone, ...(p.religion ? { religion: p.religion } : {}) })),
          wantsScholar,
          psychologistId: chosenPsych,
          scholarIds: wantsScholar ? scholars : [],
          shareRecordings: shareRec,
          acceptTerms: true,
          ...(medOn ? { mediator: { name: medName.trim(), phone: medPhone } } : {}),
        },
      });
      toast.success("Sent to your panel");
      router.replace(`/app/cases/${r.id}`);
    } catch (e) {
      toast.error((e as ApiError).message);
      setBusy(false);
    }
  }

  if (blocked) {
    return (
      <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} className="mx-auto max-w-2xl rounded-3xl border bg-card p-8" data-testid="screening-blocked">
        <ShieldAlert className="size-10 text-primary" />
        <h1 className="mt-4 text-3xl font-semibold">{t("blockedTitle")}</h1>
        <p className="mt-3 text-muted-foreground">
          {blocked === "legal"
            ? "Matters already with a court or the police need legal help, which Patch Up doesn't give. A lawyer or your local legal services authority (call 15100) can guide you."
            : blocked === "self_harm"
              ? "You don't have to carry this alone. Please talk to someone right now. Tele-MANAS (14416) is free, confidential and open all day and night."
              : t("blockedBody")}
        </p>
        <div className="mt-6"><HelpNumbers /></div>
        <p className="mt-6 text-sm text-muted-foreground">Nothing you answered has been saved.</p>
        <Button variant="outline" className="mt-6" onClick={() => router.replace("/app")}>Back to home</Button>
      </motion.div>
    );
  }

  return (
    <div className="mx-auto max-w-4xl">
      <div className="mb-8">
        <p className="text-sm text-muted-foreground">{lang === "hi" ? "पहला कदम उठाने के लिए शुक्रिया" : "You're taking the first step. That takes courage."}</p>
        <ol className="mt-4 grid grid-cols-5 gap-2">
          {STEPS.map((s, i) => (
            <li key={s} className="space-y-2">
              <div className={cn("h-1.5 rounded-full transition", i <= step ? "bg-primary" : "bg-muted")} />
              <div className={cn("hidden text-xs sm:block", i === step ? "font-semibold text-foreground" : "text-muted-foreground")}>{t(s)}</div>
            </li>
          ))}
        </ol>
      </div>

      <AnimatePresence mode="wait">
        <motion.div key={step} initial={{ opacity: 0, x: 20 }} animate={{ opacity: 1, x: 0 }} exit={{ opacity: 0, x: -20 }} transition={{ duration: 0.25 }}>
          {step === 0 && (
            <section>
              <h1 className="flex items-center gap-2 text-3xl font-semibold"><ShieldCheck className="size-7 text-primary" /> {t("stepSafety")}</h1>
              <p className="mt-2 text-muted-foreground">{t("screeningIntro")}</p>
              <div className="mt-8 space-y-3">
                {QUESTIONS.map((q) => (
                  <div key={q.key} className="flex flex-col gap-3 rounded-2xl border bg-card p-4 sm:flex-row sm:items-center sm:justify-between" data-testid={`screen-${q.key}`}>
                    <p className="text-sm font-medium">{q.q}</p>
                    <div className="flex shrink-0 gap-2">
                      {[false, true].map((v) => (
                        <Chip key={String(v)} active={screening[q.key] === v} onClick={() => setScreening((s) => ({ ...s, [q.key]: v }))} testId={`screen-${q.key}-${v ? "yes" : "no"}`}>
                          {v ? "Yes" : "No"}
                        </Chip>
                      ))}
                    </div>
                  </div>
                ))}
              </div>
            </section>
          )}

          {step === 1 && (
            <section className="space-y-8">
              <div>
                <h1 className="text-3xl font-semibold">{t("stepIssue")}</h1>
                <p className="mt-2 text-muted-foreground">Write it the way you would tell a friend. Only your panel will read it.</p>
              </div>
              <div>
                <Label className="mb-3 block">What is it about?</Label>
                <div className="grid grid-cols-2 gap-2 sm:grid-cols-4">
                  {CATEGORIES.map((c) => {
                    const Icon = (Icons as unknown as Record<string, Icons.LucideIcon>)[c.icon] ?? Icons.Circle;
                    return (
                      <button key={c.id} onClick={() => { setCategory(c.id); setSubType(c.subs.length === 1 ? c.subs[0].id : null); }} data-testid={`cat-${c.id}`} className={cn("flex flex-col items-start gap-2 rounded-2xl border p-4 text-left transition", category === c.id ? "border-primary bg-primary/5 ring-2 ring-primary/20" : "bg-card hover:border-primary/40")}>
                        <Icon className="size-5 text-primary" />
                        <span className="text-sm font-medium">{tr(c.label, lang)}</span>
                      </button>
                    );
                  })}
                </div>
              </div>
              {category && (
                <div>
                  <Label className="mb-3 block">More exactly</Label>
                  <div className="flex flex-wrap gap-2">
                    {CATEGORIES.find((c) => c.id === category)!.subs.map((s) => (
                      <Chip key={s.id} active={subType === s.id} onClick={() => setSubType(s.id)} testId={`sub-${s.id}`}>
                        {tr(s.label, lang)}
                      </Chip>
                    ))}
                  </div>
                  {category === "husband_wife" && <p className="mt-3 rounded-xl bg-accent p-3 text-sm text-accent-foreground">Husband and wife matters are welcome when there is no dowry demand, violence, humiliation or abuse.</p>}
                </div>
              )}
              <div className="space-y-2">
                <Label htmlFor="title">Give it a short name</Label>
                <Input id="title" placeholder="e.g. My brother and I, about the old house" value={title} onChange={(e) => setTitle(e.target.value)} maxLength={120} className="h-11" data-testid="case-title" />
              </div>
              <div className="space-y-2">
                <Label htmlFor="desc">What has been happening?</Label>
                <Textarea id="desc" rows={6} placeholder="When did it start? What hurts the most? What have you already tried?" value={description} onChange={(e) => setDescription(e.target.value)} maxLength={4000} data-testid="case-desc" />
                <div className="text-right text-xs text-muted-foreground">{description.trim().length < 20 ? `${20 - description.trim().length} more characters` : `${description.length}/4000`}</div>
              </div>
              <VoiceRecorder value={voice} onChange={setVoice} />
              <div className="grid gap-4 sm:grid-cols-2">
                <div className="space-y-2">
                  <Label htmlFor="since">How long has this been going on?</Label>
                  <Input id="since" placeholder="e.g. About a year" value={sinceText} onChange={(e) => setSince(e.target.value)} maxLength={100} className="h-11" />
                </div>
                <div className="space-y-2">
                  <Label htmlFor="hope">What would a good outcome look like?</Label>
                  <Input id="hope" placeholder="e.g. That we speak again and sit together at Eid" value={hoped} onChange={(e) => setHoped(e.target.value)} maxLength={1000} className="h-11" />
                </div>
              </div>
            </section>
          )}

          {step === 2 && (
            <section className="space-y-6">
              <div>
                <h1 className="text-3xl font-semibold">{t("stepPeople")}</h1>
                <p className="mt-2 text-muted-foreground">We&apos;ll send each person a gentle SMS with a link once your panel is ready. They don&apos;t need to sign up.</p>
              </div>
              <div className="flex items-center justify-between rounded-2xl border bg-card p-4">
                <div>
                  <div className="text-sm font-semibold">I am one of the people in this matter</div>
                  <div className="text-xs text-muted-foreground">Turn off if you are registering for others (for example, for your two sons)</div>
                </div>
                <Switch checked={ownerIsParty} onCheckedChange={(v) => { setOwnerIsParty(v); setParties((ps) => ps.map((p, i) => (i === 0 ? { ...p, relation: v ? "Me" : "" } : p))); }} data-testid="owner-is-party" />
              </div>
              {parties.map((p, i) => {
                const mine = ownerIsParty && i === 0;
                const set = (patch: Partial<Party>) => setParties((ps) => ps.map((x, j) => (j === i ? { ...x, ...patch } : x)));
                return (
                  <div key={i} className="rounded-2xl border bg-card p-5" data-testid={`party-${i}`}>
                    <div className="mb-4 flex items-center gap-2">
                      <span className="grid size-8 place-items-center rounded-full bg-primary/10 text-sm font-semibold text-primary">{((mine ? me?.name : p.name)?.trim()[0] ?? String(i + 1)).toUpperCase()}</span>
                      <span className="font-semibold">{mine ? "You" : p.name.trim().split(/\s+/)[0] || `Person ${i + 1}`}</span>
                      {i >= 2 && (
                        <Button variant="ghost" size="sm" className="ml-auto text-muted-foreground" onClick={() => removePerson(i)} data-testid={`party-${i}-remove`}>
                          <Trash2 className="size-4" /> Remove
                        </Button>
                      )}
                    </div>
                    <div className="grid gap-4 sm:grid-cols-3">
                      <div className="space-y-2">
                        <Label>Name</Label>
                        <Input value={mine ? (me?.name ?? "") : p.name} disabled={mine} onChange={(e) => set({ name: e.target.value })} maxLength={80} data-testid={`party-${i}-name`} />
                      </div>
                      <div className="space-y-2">
                        <Label>{mine ? "You are" : "Relation to you"}</Label>
                        <Input value={p.relation} placeholder={mine ? "e.g. Elder brother" : "e.g. Younger brother"} onChange={(e) => set({ relation: e.target.value })} maxLength={60} data-testid={`party-${i}-relation`} />
                      </div>
                      <div className="space-y-2">
                        <Label>Mobile</Label>
                        {mine ? <Input value="Your number" disabled /> : <Input inputMode="numeric" maxLength={10} placeholder="10 digits" value={p.phone} onChange={(e) => set({ phone: e.target.value.replace(/\D/g, "") })} data-testid={`party-${i}-phone`} />}
                      </div>
                    </div>
                    <div className="mt-4 grid gap-4 sm:grid-cols-2">
                      <div className="space-y-2">
                        <Label>Faith <span className="font-normal text-muted-foreground">(helps choose a scholar)</span></Label>
                        <select className="h-9 w-full rounded-lg border bg-background px-3 text-sm" value={mine ? p.religion || me?.religion || "" : p.religion} onChange={(e) => set({ religion: e.target.value })} data-testid={`party-${i}-religion`}>
                          <option value="">Not sure / skip</option>
                          {RELIGIONS.map((r) => <option key={r.id} value={r.id}>{tr(r.label, lang)}</option>)}
                        </select>
                      </div>
                    </div>
                  </div>
                );
              })}
              {parties.length < MAX_PEOPLE ? (
                <button type="button" onClick={addPerson} className="flex w-full items-center justify-center gap-2 rounded-2xl border border-dashed bg-card p-4 text-sm font-medium text-primary transition hover:border-primary/50" data-testid="add-person">
                  <UserPlus className="size-4" /> Add another person <span className="font-normal text-muted-foreground">(up to {MAX_PEOPLE}, for example three brothers and a sister)</span>
                </button>
              ) : (
                <p className="text-center text-xs text-muted-foreground">Four people is the most one case can hold, so every voice gets heard.</p>
              )}
              {parties.length > 2 && <p className="-mt-3 text-center text-xs text-muted-foreground" data-testid="group-note">With {parties.length} people, each family sitting runs {jointMinutes(parties.length)} minutes, and everyone gets their own one-on-ones and check-ins.</p>}
              <div className="rounded-2xl border border-dashed bg-card p-5" data-testid="mediator-block">
                <div className="flex items-center justify-between gap-4">
                  <div>
                    <div className="text-sm font-semibold">Is there someone both sides respect?</div>
                    <div className="text-xs text-muted-foreground">An elder, an uncle, a family friend. They can sit in on the family sittings as a mediator, for free, without an account. Optional.</div>
                  </div>
                  <Switch checked={medOn} onCheckedChange={setMedOn} data-testid="mediator-toggle" />
                </div>
                {medOn && (
                  <div className="mt-4 grid gap-4 sm:grid-cols-2">
                    <div className="space-y-2"><Label>Their name</Label><Input value={medName} onChange={(e) => setMedName(e.target.value)} maxLength={80} placeholder="e.g. Chacha Rafiq" data-testid="mediator-name-input" /></div>
                    <div className="space-y-2"><Label>Mobile</Label><Input inputMode="numeric" maxLength={10} placeholder="10 digits" value={medPhone} onChange={(e) => setMedPhone(e.target.value.replace(/\D/g, ""))} data-testid="mediator-phone-input" /></div>
                  </div>
                )}
              </div>
            </section>
          )}

          {step === 3 && (
            <section className="space-y-8">
              <div>
                <h1 className="text-3xl font-semibold">{t("stepPanel")}</h1>
                <p className="mt-2 text-muted-foreground">Build the panel that suits your family: a psychologist, a scholar of your faith, or both. Every expert is verified, and each card shows the languages they speak and how many cases they&apos;ve helped mend.</p>
              </div>
              <div className="rounded-2xl border bg-card p-5">
                <div className="flex items-center justify-between gap-4">
                  <div>
                    <div className="flex items-center gap-2 font-semibold">Include a psychologist <span className="rounded-full bg-muted px-2 py-0.5 text-[11px] font-medium text-muted-foreground">Optional</span></div>
                    <div className="text-sm text-muted-foreground">Trained to keep hard conversations safe and moving forward.</div>
                  </div>
                  <Switch checked={wantsPsych} onCheckedChange={(v) => { setWantsPsych(v); if (!v) setPsych(null); }} data-testid="wants-psych" />
                </div>
              </div>
              {wantsPsych && (
                <div>
                  <h2 className="mb-3 text-xl font-semibold">Psychologist</h2>
                  <div className="grid gap-3 md:grid-cols-2">
                    {(psychQ.data?.experts ?? []).map((e) => <ExpertCard key={e.id} e={e} selected={psych === e.id} paired={pairedWith(e.id)} onSelect={() => setPsych(psych === e.id ? null : e.id)} onView={() => setView(e.id)} />)}
                  </div>
                </div>
              )}
              <div className="rounded-2xl border bg-card p-5">
                <div className="flex items-center justify-between gap-4">
                  <div>
                    <div className="flex items-center gap-2 font-semibold">Include a religious scholar <span className="rounded-full bg-muted px-2 py-0.5 text-[11px] font-medium text-muted-foreground">Optional</span></div>
                    <div className="text-sm text-muted-foreground">Some families find guidance from their faith helps. Two scholars when the family follows different faiths.</div>
                  </div>
                  <Switch checked={wantsScholar} onCheckedChange={(v) => { setWantsScholar(v); if (!v) setScholars([]); }} data-testid="wants-scholar" />
                </div>
              </div>
              {!wantsPsych && !wantsScholar && <p className="rounded-xl bg-destructive/10 p-3 text-sm text-destructive" data-testid="need-expert">Choose at least one expert: a psychologist, a scholar, or both.</p>}
              {wantsScholar && (
                <div>
                  <div className="mb-3 flex flex-wrap items-center gap-2">
                    <h2 className="mr-2 text-xl font-semibold">Scholar</h2>
                    {SCHOLAR_RELIGIONS.map((r) => <Chip key={r.id} active={faithForScholar === r.id} onClick={() => setScholarFaith(r.id)} testId={`scholar-faith-${r.id}`}>{tr(r.label, lang)}</Chip>)}
                  </div>
                  {partyFaiths.length > 1 && <p className="mb-3 rounded-xl bg-accent p-3 text-sm text-accent-foreground">The two sides follow different faiths ({partyFaiths.map(religionLabel).join(" and ")}). You can choose one scholar of each.</p>}
                  <div className="grid gap-3 md:grid-cols-2">
                    {(scholarQ.data?.experts ?? []).filter((e) => !faithForScholar || e.religion === faithForScholar).map((e) => {
                      const sel = scholars.includes(e.id);
                      return (
                        <ExpertCard
                          key={e.id}
                          e={e}
                          selected={sel}
                          paired={pairedWith(e.id)}
                          onView={() => setView(e.id)}
                          onSelect={() =>
                            setScholars((cur) => {
                              if (sel) return cur.filter((x) => x !== e.id);
                              // at most one scholar per faith, and two only when the parties differ
                              const others = cur.filter((x) => byId(x)?.religion !== e.religion);
                              return partyFaiths.length > 1 ? [...others, e.id].slice(-2) : [e.id];
                            })
                          }
                        />
                      );
                    })}
                  </div>
                </div>
              )}
              <ExpertProfileDialog id={view} onClose={() => setView(null)} focusCategory={category} />
            </section>
          )}

          {step === 4 && (
            <section className="space-y-6">
              <div>
                <h1 className="text-3xl font-semibold">{t("stepTerms")}</h1>
                <p className="mt-2 text-muted-foreground">Please read these. They keep everyone safe and the process fair.</p>
              </div>
              <ol className="space-y-3">
                {TERMS.map(([h, b], i) => (
                  <li key={h} className="flex gap-4 rounded-2xl border bg-card p-4">
                    <span className="grid size-7 shrink-0 place-items-center rounded-full bg-primary/10 text-xs font-semibold text-primary">{i + 1}</span>
                    <div>
                      <div className="text-sm font-semibold">{h}</div>
                      <p className="text-sm text-muted-foreground">{b}</p>
                    </div>
                  </li>
                ))}
              </ol>
              <div className="flex items-center justify-between rounded-2xl border bg-card p-4">
                <div>
                  <div className="text-sm font-semibold">Share recordings with the people in this case</div>
                  <div className="text-xs text-muted-foreground">Sittings are always recorded for safety. This only decides whether everyone can listen back.</div>
                </div>
                <Switch checked={shareRec} onCheckedChange={setShareRec} data-testid="share-rec" />
              </div>
              {estimate !== null && (
                <div className="rounded-2xl border border-gold/40 bg-accent/60 p-5">
                  <div className="text-sm text-accent-foreground">If every minute of every sitting is used</div>
                  <div className="font-heading text-3xl font-semibold" data-testid="estimate">{rupees(estimate)}</div>
                  <div className="text-xs text-muted-foreground">Paid sitting by sitting. Unused minutes come back.{chosen.length > 1 ? " Panel prep time is free." : ""}</div>
                </div>
              )}
              <label className="flex cursor-pointer items-start gap-3 rounded-2xl border bg-card p-4">
                <Checkbox checked={agree} onCheckedChange={(v) => setAgree(!!v)} data-testid="agree" />
                <span className="text-sm">I have read and agree to these terms, on behalf of everyone I have added.</span>
              </label>
            </section>
          )}
        </motion.div>
      </AnimatePresence>

      <div className="mt-10 flex items-center justify-between border-t pt-6">
        <Button variant="ghost" onClick={() => (step === 0 ? router.back() : setStep((s) => s - 1))}>
          <ArrowLeft className="size-4" /> {t("back")}
        </Button>
        {step < 4 ? (
          <Button size="lg" className="h-11 rounded-full px-6" disabled={!canNext() || busy} onClick={next} data-testid="wizard-next">
            {busy && <Loader2 className="size-4 animate-spin" />} {t("next")} <ArrowRight className="size-4" />
          </Button>
        ) : (
          <Button size="lg" className="h-11 rounded-full px-6" disabled={!canNext() || busy} onClick={submit} data-testid="wizard-submit">
            {busy ? <Loader2 className="size-4 animate-spin" /> : <HeartHandshake className="size-4" />} {t("submitCase")}
          </Button>
        )}
      </div>
      {step === 4 && <p className="mt-3 flex items-center justify-end gap-1 text-xs text-muted-foreground"><Check className="size-3" /> Nothing is charged now</p>}
    </div>
  );
}
