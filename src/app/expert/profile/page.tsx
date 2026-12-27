"use client";
import { WhatsAppToggle } from "@/components/reach";
import { AvailabilityCard } from "@/components/availability";
import { useEffect, useRef, useState } from "react";
import { useQuery, useQueryClient } from "@tanstack/react-query";
import { toast } from "sonner";
import { BadgeCheck, Clock3, FileText, Loader2, Upload } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { Chip } from "@/components/chip";
import { CATEGORIES, LANGUAGES, SCHOLAR_RELIGIONS, tr } from "@/content/catalog";
import { api, ApiError, putFile } from "@/lib/api";
import { rupees } from "@/lib/format";
import { useSession } from "@/lib/session";

const DOC_KINDS: Record<string, [string, string][]> = {
  psychologist: [["rci_licence", "RCI licence"], ["degree", "Psychology degree"], ["certificate", "Counselling certificate"], ["other", "Other"]],
  scholar: [["religious_qualification", "Religious qualification"], ["institution_letter", "Letter from institution"], ["certificate", "Certificate"], ["other", "Other"]],
};

export default function ExpertProfile() {
  const { me, lang } = useSession();
  const qc = useQueryClient();
  const q = useQuery({ queryKey: ["expert-me"], queryFn: () => api<{ expert: any; documents: any[] }>("/experts/me") });
  const [form, setForm] = useState({ headline: "", bio: "", yearsExperience: 0, languages: [] as string[], categories: [] as string[], qualification: "", ratePaise: 500, religion: "" });
  const [busy, setBusy] = useState(false);
  const [docKind, setDocKind] = useState(me?.role === "scholar" ? "religious_qualification" : "rci_licence");
  const [uploading, setUploading] = useState(false);
  const file = useRef<HTMLInputElement>(null);
  const e = q.data?.expert;

  useEffect(() => {
    if (!e) return;
    setForm({ headline: e.headline, bio: e.bio, yearsExperience: e.yearsExperience, languages: e.languages, categories: e.categories, qualification: e.qualification, ratePaise: e.ratePaise, religion: e.religion ?? "" });
  }, [e]);

  const toggle = (k: "languages" | "categories", v: string) => setForm((f) => ({ ...f, [k]: f[k].includes(v) ? f[k].filter((x) => x !== v) : [...f[k], v] }));
  const valid = form.headline.trim().length >= 3 && form.bio.trim().length >= 20 && form.languages.length > 0 && form.categories.length > 0 && form.qualification.trim().length >= 2 && (me?.role !== "scholar" || !!form.religion);

  async function save() {
    setBusy(true);
    try {
      await api("/experts/me", { method: "PUT", body: { ...form, headline: form.headline.trim(), bio: form.bio.trim(), qualification: form.qualification.trim(), religion: me?.role === "scholar" ? form.religion : undefined } });
      toast.success(e?.verification === "approved" ? "Profile updated" : "Sent for review. We'll text you a time for a short call with our team.");
      qc.invalidateQueries({ queryKey: ["expert-me"] });
    } catch (err) {
      toast.error((err as ApiError).message);
    } finally {
      setBusy(false);
    }
  }

  async function upload(f: File) {
    if (f.size > 10 * 1024 * 1024) return toast.error("Please upload a file under 10 MB");
    setUploading(true);
    try {
      const type = f.type === "application/pdf" || f.type === "image/png" ? f.type : "image/jpeg";
      const r = await api<{ uploadUrl: string }>("/experts/me/documents", { body: { kind: docKind, fileName: f.name.slice(0, 120), contentType: type } });
      await putFile(r.uploadUrl, f, type);
      toast.success("Document uploaded");
      qc.invalidateQueries({ queryKey: ["expert-me"] });
    } catch (err) {
      toast.error((err as ApiError).message);
    } finally {
      setUploading(false);
      if (file.current) file.current.value = "";
    }
  }

  if (!e) return <div className="grid h-64 place-items-center"><Loader2 className="size-6 animate-spin text-primary" /></div>;

  return (
    <div className="mx-auto max-w-3xl space-y-8">
      <div>
        <h1 className="text-3xl font-semibold">Your expert profile</h1>
        <p className="mt-2 text-muted-foreground">Families see this before inviting you. Your record counts cases, not minutes.</p>
        <div className="mt-4">
          {e.verification === "approved" && <span className="inline-flex items-center gap-1.5 rounded-full bg-emerald-100 px-3 py-1 text-sm font-medium text-emerald-800"><BadgeCheck className="size-4" /> Verified</span>}
          {e.verification === "pending" && <span className="inline-flex items-center gap-1.5 rounded-full bg-amber-100 px-3 py-1 text-sm font-medium text-amber-900" data-testid="pending-badge"><Clock3 className="size-4" /> Under review, usually within 24 hours</span>}
          {e.verification === "rejected" && <div className="rounded-xl bg-rose-50 p-3 text-sm text-rose-900"><b>Needs a change:</b> {e.rejectionReason}</div>}
        </div>
      </div>

      <WhatsAppToggle source="/whatsapp" />
      {e && <AvailabilityCard />}
      <section className="space-y-5 rounded-3xl border bg-card p-6">
        <div className="space-y-2">
          <Label>One line about you</Label>
          <Input value={form.headline} maxLength={120} placeholder={me?.role === "scholar" ? "e.g. Alim, 15 years guiding families in Lucknow" : "e.g. Family therapist, RCI licensed"} onChange={(x) => setForm({ ...form, headline: x.target.value })} data-testid="headline" />
        </div>
        <div className="space-y-2">
          <Label>About you</Label>
          <Textarea rows={5} value={form.bio} maxLength={2000} placeholder="How you work with families, what you believe helps people reconcile" onChange={(x) => setForm({ ...form, bio: x.target.value })} data-testid="bio" />
        </div>
        <div className="grid gap-4 sm:grid-cols-2">
          <div className="space-y-2">
            <Label>Qualification</Label>
            <Input value={form.qualification} maxLength={300} onChange={(x) => setForm({ ...form, qualification: x.target.value })} data-testid="qualification" />
          </div>
          <div className="space-y-2">
            <Label>Years of experience</Label>
            <Input type="number" min={0} max={70} value={form.yearsExperience} onChange={(x) => setForm({ ...form, yearsExperience: Math.max(0, Math.min(70, Number(x.target.value) || 0)) })} data-testid="years" />
          </div>
        </div>
        {me?.role === "scholar" && (
          <div className="space-y-2">
            <Label>Faith you represent</Label>
            <div className="flex flex-wrap gap-2">{SCHOLAR_RELIGIONS.map((r) => <Chip key={r.id} active={form.religion === r.id} onClick={() => setForm({ ...form, religion: r.id })} testId={`faith-${r.id}`}>{tr(r.label, lang)}</Chip>)}</div>
          </div>
        )}
        <div className="space-y-2">
          <Label>Languages you can hold a sitting in</Label>
          <div className="flex flex-wrap gap-2">{LANGUAGES.map((l) => <Chip key={l.id} active={form.languages.includes(l.id)} onClick={() => toggle("languages", l.id)} testId={`lang-${l.id}`}>{l.label}</Chip>)}</div>
        </div>
        <div className="space-y-2">
          <Label>Kinds of cases you help with</Label>
          <div className="flex flex-wrap gap-2">{CATEGORIES.map((c) => <Chip key={c.id} active={form.categories.includes(c.id)} onClick={() => toggle("categories", c.id)} testId={`expcat-${c.id}`}>{tr(c.label, lang)}</Chip>)}</div>
        </div>
        <div className="space-y-2">
          <Label>Your rate: <span className="font-heading text-lg">{rupees(form.ratePaise)}</span> per minute</Label>
          <input type="range" min={100} max={2000} step={100} value={form.ratePaise} onChange={(x) => setForm({ ...form, ratePaise: Number(x.target.value) })} className="w-full accent-[var(--primary)]" data-testid="rate" />
          <p className="text-xs text-muted-foreground">₹1 to ₹20. Your first three cases are free for families. After that you receive 80% of your rate; Patch Up keeps 20%.</p>
        </div>
        <Button className="h-11 px-6" disabled={!valid || busy} onClick={save} data-testid="save-expert">
          {busy && <Loader2 className="size-4 animate-spin" />} {e.verification === "approved" ? "Save changes" : "Submit for verification"}
        </Button>
      </section>

      <section className="space-y-4 rounded-3xl border bg-card p-6">
        <div>
          <h2 className="text-xl font-semibold">Qualification documents</h2>
          <p className="text-sm text-muted-foreground">Only our verification team sees these. PDF, JPG or PNG under 10 MB.</p>
        </div>
        <ul className="space-y-2">
          {q.data!.documents.map((d) => (
            <li key={d.id} className="flex items-center gap-3 rounded-xl bg-muted/60 p-3 text-sm" data-testid="doc-row">
              <FileText className="size-4 text-primary" /> <span className="flex-1 truncate">{d.file_name}</span>
              <span className="text-xs text-muted-foreground">{DOC_KINDS[me?.role ?? "psychologist"].find(([k]) => k === d.kind)?.[1] ?? d.kind}</span>
            </li>
          ))}
          {q.data!.documents.length === 0 && <li className="text-sm text-muted-foreground">No documents yet.</li>}
        </ul>
        <div className="flex flex-wrap items-center gap-2">
          <select className="h-9 rounded-lg border bg-background px-3 text-sm" value={docKind} onChange={(x) => setDocKind(x.target.value)}>
            {(DOC_KINDS[me?.role ?? "psychologist"] ?? []).map(([k, l]) => <option key={k} value={k}>{l}</option>)}
          </select>
          <input ref={file} type="file" accept="application/pdf,image/jpeg,image/png" className="hidden" onChange={(x) => x.target.files?.[0] && upload(x.target.files[0])} data-testid="doc-file" />
          <Button variant="outline" disabled={uploading} onClick={() => file.current?.click()}>
            {uploading ? <Loader2 className="size-4 animate-spin" /> : <Upload className="size-4" />} Upload document
          </Button>
        </div>
      </section>
    </div>
  );
}
