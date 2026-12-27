"use client";
// v3 panel tools: the shared board (what we agreed + small steps), the understanding note, the
// panel's private notes, the trusted mediator and anonymous testimonials
import { useState } from "react";
import { useQuery } from "@tanstack/react-query";
import { motion } from "motion/react";
import { toast } from "sonner";
import { Check, FileDown, Handshake, HeartHandshake, Loader2, NotebookPen, Plus, Quote, ScrollText, Sparkles, Sprout, Star, Trash2, UserRoundPlus, X } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { Chip } from "./chip";
import { api, ApiError } from "@/lib/api";
import { when } from "@/lib/format";
import { catLabel } from "@/content/catalog";
import { cn } from "@/lib/utils";

const first = (n: string) => n.trim().split(/\s+/)[0] ?? n;

interface BoardItem { id: string; kind: "agreed" | "homework"; body: string; partyId: string | null; partyName: string | null; createdByName: string; doneAt: string | null; createdAt: string }

// ---------------------------------------------------------------------------------- the board
export function BoardCard({
  source, tickPath, canAdd, addPath, parties, myPartyId, tickAny, active, auth = true,
}: {
  source: string; tickPath: (itemId: string) => string; canAdd: boolean; addPath?: string; parties: { id: string; name: string }[];
  myPartyId: string | null; tickAny: boolean; active: boolean; auth?: boolean;
}) {
  const q = useQuery({ queryKey: ["board", source], queryFn: () => api<{ items: BoardItem[] }>(source, { auth }), refetchInterval: 8000 });
  const [kind, setKind] = useState<"agreed" | "homework">("agreed");
  const [body, setBody] = useState("");
  const [forParty, setForParty] = useState<string | null>(null);
  const [busy, setBusy] = useState(false);
  const items = q.data?.items ?? [];
  const agreed = items.filter((i) => i.kind === "agreed");
  const steps = items.filter((i) => i.kind === "homework");
  if (!canAdd && items.length === 0) return null;

  async function add() {
    setBusy(true);
    try {
      await api(addPath!, { body: { kind, body: body.trim(), ...(kind === "homework" ? { partyId: forParty } : {}) } });
      setBody("");
      toast.success(kind === "agreed" ? "Added to what you agreed" : "Small step added");
      q.refetch();
    } catch (e) {
      toast.error((e as ApiError).message);
    } finally {
      setBusy(false);
    }
  }
  async function tick(i: BoardItem) {
    try {
      await api(tickPath(i.id), { body: { done: !i.doneAt }, auth });
      q.refetch();
    } catch (e) {
      toast.error((e as ApiError).message);
    }
  }
  async function remove(i: BoardItem) {
    try {
      await api(`${addPath}/${i.id}`, { method: "DELETE" });
      q.refetch();
    } catch (e) {
      toast.error((e as ApiError).message);
    }
  }

  return (
    <section className="rounded-3xl border bg-card p-6" data-testid="board">
      <div className="flex items-center gap-2">
        <Handshake className="size-5 text-primary" />
        <h2 className="text-xl font-semibold">What we&apos;ve agreed</h2>
      </div>
      <p className="mt-1 text-sm text-muted-foreground">Small promises, written down so nobody has to remember them alone.</p>

      <ul className="mt-4 space-y-2">
        {agreed.map((i) => (
          <motion.li layout key={i.id} className="flex items-start gap-3 rounded-2xl bg-accent/50 p-3" data-testid="board-agreed">
            <HeartHandshake className="mt-0.5 size-4 shrink-0 text-gold" />
            <div className="min-w-0 flex-1">
              <div className="text-sm font-medium">{i.body}</div>
              <div className="text-xs text-muted-foreground">Written by {i.createdByName} · {when(i.createdAt)}</div>
            </div>
            {canAdd && active && <button aria-label="Remove" className="text-muted-foreground hover:text-destructive" onClick={() => remove(i)}><Trash2 className="size-3.5" /></button>}
          </motion.li>
        ))}
        {agreed.length === 0 && <li className="rounded-2xl border border-dashed p-3 text-sm text-muted-foreground">Nothing written down yet. Your panel adds points as you agree on them.</li>}
      </ul>

      {(steps.length > 0 || canAdd) && (
        <>
          <div className="mt-6 flex items-center gap-2">
            <Sprout className="size-4 text-emerald-600" />
            <h3 className="text-sm font-semibold">Small steps before the next sitting</h3>
          </div>
          <ul className="mt-2 space-y-2">
            {steps.map((i) => {
              const mine = tickAny || !i.partyId || i.partyId === myPartyId;
              return (
                <motion.li layout key={i.id} className="flex items-start gap-3 rounded-2xl border p-3" data-testid="board-step">
                  <button
                    disabled={!mine || !active}
                    onClick={() => tick(i)}
                    aria-label={i.doneAt ? "Mark as not done" : "Mark as done"}
                    data-testid="step-tick"
                    className={cn("mt-0.5 grid size-5 shrink-0 place-items-center rounded-md border-2 transition", i.doneAt ? "border-emerald-500 bg-emerald-500 text-white" : "border-border", mine && active ? "hover:border-emerald-500" : "opacity-50")}
                  >
                    {i.doneAt && <Check className="size-3" />}
                  </button>
                  <div className="min-w-0 flex-1">
                    <div className={cn("text-sm", i.doneAt && "text-muted-foreground line-through")}>{i.body}</div>
                    <div className="text-xs text-muted-foreground">For {i.partyName ? first(i.partyName) : "everyone"} · from {i.createdByName}{i.doneAt ? " · done 🌱" : ""}</div>
                  </div>
                  {canAdd && active && <button aria-label="Remove" className="text-muted-foreground hover:text-destructive" onClick={() => remove(i)}><Trash2 className="size-3.5" /></button>}
                </motion.li>
              );
            })}
          </ul>
        </>
      )}

      {canAdd && active && (
        <div className="mt-5 space-y-3 rounded-2xl bg-muted/50 p-4" data-testid="board-add">
          <div className="flex flex-wrap gap-2">
            <Chip active={kind === "agreed"} onClick={() => setKind("agreed")} testId="board-kind-agreed">Something they agreed</Chip>
            <Chip active={kind === "homework"} onClick={() => setKind("homework")} testId="board-kind-homework">A small step</Chip>
          </div>
          {kind === "homework" && (
            <div className="flex flex-wrap gap-2">
              <Chip active={forParty === null} onClick={() => setForParty(null)}>Everyone</Chip>
              {parties.map((p) => <Chip key={p.id} active={forParty === p.id} onClick={() => setForParty(p.id)} testId={`board-for-${first(p.name)}`}>{first(p.name)}</Chip>)}
            </div>
          )}
          <Textarea rows={2} value={body} onChange={(e) => setBody(e.target.value)} maxLength={400} data-testid="board-body"
            placeholder={kind === "agreed" ? `${parties.map((p) => first(p.name)).join(" and ")} will have dinner together every Friday` : "Call once this week, just to ask how the other is doing"} />
          <Button size="sm" disabled={busy || body.trim().length < 3} onClick={add} data-testid="board-submit">
            {busy ? <Loader2 className="size-4 animate-spin" /> : <Plus className="size-4" />} Add to the board
          </Button>
        </div>
      )}
    </section>
  );
}

// ---------------------------------------------------------------------------------- understanding note
interface Understanding { note: { body: string; writtenByName: string; publishedAt: string | null; updatedAt: string } | null; acks: { partyId: string; name: string; ackedAt: string | null }[] }

export function UnderstandingCard({
  source, ackPath, canWrite, writePath, myPartyId, caseName, jointsDone, active, auth = true,
}: {
  source: string; ackPath?: string; canWrite: boolean; writePath?: string; myPartyId: string | null; caseName: string; jointsDone: number; active: boolean; auth?: boolean;
}) {
  const q = useQuery({ queryKey: ["understanding", source], queryFn: () => api<Understanding>(source, { auth }), refetchInterval: 8000 });
  const [draft, setDraft] = useState<string | null>(null);
  const [busy, setBusy] = useState<string | null>(null);
  const n = q.data?.note;
  if (!q.data) return null;
  if (!n && !canWrite) return null;
  const myAck = q.data.acks.find((a) => a.partyId === myPartyId);
  const allAcked = q.data.acks.length > 0 && q.data.acks.every((a) => a.ackedAt);

  async function run(key: string, fn: () => Promise<unknown>, ok: string) {
    setBusy(key);
    try {
      await fn();
      toast.success(ok);
      q.refetch();
    } catch (e) {
      toast.error((e as ApiError).message);
    } finally {
      setBusy(null);
    }
  }

  return (
    <section className="relative overflow-hidden rounded-3xl border-2 border-gold/50 bg-gradient-to-br from-accent/70 via-card to-card p-6" data-testid="understanding">
      <div className="flex items-center gap-2">
        <ScrollText className="size-5 text-gold" />
        <h2 className="text-xl font-semibold">Our understanding</h2>
        {n?.publishedAt ? <span className="ml-auto rounded-full bg-emerald-100 px-2.5 py-0.5 text-xs font-medium text-emerald-800">Shared</span> : n && <span className="ml-auto rounded-full bg-amber-100 px-2.5 py-0.5 text-xs font-medium text-amber-900">Draft · only the panel sees it</span>}
      </div>
      <p className="mt-1 text-sm text-muted-foreground">Not a legal document. Just what you understood together, in plain words, so it isn&apos;t forgotten.</p>

      {draft !== null ? (
        <div className="mt-4 space-y-3">
          <Textarea rows={8} value={draft} onChange={(e) => setDraft(e.target.value)} maxLength={6000} data-testid="understanding-body"
            placeholder={"Imran and Salman both want Abbu's house to stay in the family.\nThey agreed that…"} />
          <div className="flex flex-wrap gap-2">
            <Button size="sm" disabled={!!busy || draft.trim().length < 20} data-testid="understanding-save"
              onClick={() => run("save", () => api(writePath!, { method: "PUT", body: { body: draft.trim() } }), "Draft saved").then(() => setDraft(null))}>
              {busy === "save" && <Loader2 className="size-4 animate-spin" />} Save draft
            </Button>
            <Button size="sm" variant="ghost" onClick={() => setDraft(null)}><X className="size-4" /> Cancel</Button>
          </div>
        </div>
      ) : n ? (
        <div className="mt-4">
          <div className="whitespace-pre-wrap rounded-2xl bg-card/80 p-5 font-serif text-[15px] leading-relaxed shadow-sm" data-testid="understanding-text">{n.body}</div>
          <div className="mt-2 text-xs text-muted-foreground">Written by {n.writtenByName}{n.publishedAt ? ` · shared ${when(n.publishedAt)}` : ""}</div>
          {n.publishedAt && (
            <ul className="mt-4 flex flex-wrap gap-2" data-testid="understanding-acks">
              {q.data.acks.map((a) => (
                <li key={a.partyId} className={cn("inline-flex items-center gap-1.5 rounded-full px-3 py-1 text-xs font-medium", a.ackedAt ? "bg-emerald-100 text-emerald-800" : "bg-muted text-muted-foreground")}>
                  {a.ackedAt ? <Check className="size-3" /> : <span className="size-1.5 rounded-full bg-current" />} {first(a.name)} {a.ackedAt ? "acknowledged" : "hasn't read it yet"}
                </li>
              ))}
            </ul>
          )}
          {allAcked && <p className="mt-3 text-sm font-medium text-emerald-800">Everyone has acknowledged this. 🌱</p>}
        </div>
      ) : (
        <p className="mt-4 rounded-2xl border border-dashed p-4 text-sm text-muted-foreground">No note yet. After the first family sitting, write down what the family understood together.</p>
      )}

      <div className="mt-4 flex flex-wrap gap-2">
        {n?.publishedAt && ackPath && myAck && !myAck.ackedAt && active && (
          <Button size="sm" disabled={!!busy} onClick={() => run("ack", () => api(ackPath, { method: "POST", body: {}, auth }), "Thank you. Your panel can see you've read it.")} data-testid="understanding-ack">
            <Check className="size-4" /> I&apos;ve read it, and I agree this is what we understood
          </Button>
        )}
        {canWrite && active && draft === null && (
          <Button size="sm" variant="outline" onClick={() => setDraft(n?.body ?? "")} data-testid="understanding-edit">
            <NotebookPen className="size-4" /> {n ? "Edit" : "Write the note"}
          </Button>
        )}
        {canWrite && active && n && !n.publishedAt && draft === null && (
          <Button size="sm" disabled={!!busy || jointsDone < 1} title={jointsDone < 1 ? "Share it after the first family sitting" : undefined}
            onClick={() => run("pub", () => api(`${writePath}/publish`, { method: "POST", body: {} }), "Shared with the family. Everyone gets an SMS.")} data-testid="understanding-publish">
            <HeartHandshake className="size-4" /> Share with the family
          </Button>
        )}
        {n?.publishedAt && (
          <Button size="sm" variant="ghost" onClick={() => printNote(caseName, n, q.data!.acks)} data-testid="understanding-pdf">
            <FileDown className="size-4" /> Save as PDF
          </Button>
        )}
      </div>
    </section>
  );
}

// a clean one-page print view; the browser's "Save as PDF" does the rest
function printNote(caseName: string, n: NonNullable<Understanding["note"]>, acks: Understanding["acks"]) {
  const w = window.open("", "_blank", "width=820,height=1000");
  if (!w) return;
  const esc = (s: string) => s.replace(/[&<>"]/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;" })[c]!);
  w.document.write(`<!doctype html><html><head><meta charset="utf-8"><title>${esc(caseName)} · Our understanding</title>
  <style>body{font-family:Georgia,serif;color:#2b2420;max-width:640px;margin:56px auto;padding:0 24px;line-height:1.7}
  h1{font-size:26px;margin:0}.k{font:600 11px/1 -apple-system,Helvetica,sans-serif;letter-spacing:.2em;color:#b4572f;text-transform:uppercase}
  .note{white-space:pre-wrap;font-size:16px;margin:28px 0;padding:24px;border:1px solid #e6d3a8;border-radius:12px;background:#fffaf0}
  .m{font:13px/1.6 -apple-system,Helvetica,sans-serif;color:#6b5f57}.f{margin-top:40px;font:11px/1.6 -apple-system,Helvetica,sans-serif;color:#8a7f77;border-top:1px solid #eee;padding-top:12px}</style></head>
  <body><div class="k">Patch Up · Our understanding</div><h1>${esc(caseName)}</h1>
  <div class="note">${esc(n.body)}</div>
  <div class="m">Written by ${esc(n.writtenByName)}${n.publishedAt ? ` · shared ${new Date(n.publishedAt).toLocaleDateString("en-IN", { dateStyle: "long" })}` : ""}</div>
  <div class="m">${acks.map((a) => `${esc(a.name)}: ${a.ackedAt ? `acknowledged on ${new Date(a.ackedAt).toLocaleDateString("en-IN", { dateStyle: "long" })}` : "not yet acknowledged"}`).join("<br>")}</div>
  <div class="f">This note records what the family understood together during guided sittings on Patch Up. It is not a legal agreement, a court order or a mediation settlement.</div>
  <script>setTimeout(()=>print(),300)</script></body></html>`);
  w.document.close();
}

// ---------------------------------------------------------------------------------- panel notes
interface Note { sittingId: string; expertId: string; expertName: string; expertKind: string; body: string; updatedAt: string }

interface AiNote {
  sittingId: string;
  status: "working" | "done" | "empty";
  transcript: string | null;
  summary: string | null;
  updatedAt: string;
}

// the AI draft of one sitting: a summary to start from, the transcript one tap away. Private to
// the panel and deleted with the recordings, so anything worth keeping goes into a panel note
function AiDraft({ note, enabled, canCopy, onCopy }: { note?: AiNote; enabled: boolean; canCopy: boolean; onCopy: (text: string) => void }) {
  const [open, setOpen] = useState(false);
  if (!enabled) return null;
  if (!note || note.status === "working")
    return (
      <div className="flex items-center gap-2 rounded-xl border border-dashed p-3 text-xs text-muted-foreground" data-testid="ai-draft-pending">
        <Sparkles className="size-3.5 text-primary" /> {note ? "Writing the AI summary of this sitting…" : "The AI summary appears here a few minutes after a recorded sitting."}
      </div>
    );
  if (note.status === "empty")
    return <div className="rounded-xl border border-dashed p-3 text-xs text-muted-foreground" data-testid="ai-draft-empty"><Sparkles className="mr-1 inline size-3.5 text-primary" />Too little was said in this sitting for an AI summary.</div>;
  return (
    <div className="rounded-xl border border-primary/20 bg-primary/5 p-3 text-sm" data-testid="ai-draft">
      <div className="mb-1.5 flex items-center gap-2 text-xs font-semibold text-primary">
        <Sparkles className="size-3.5" /> AI summary · a draft, check it against what you heard
      </div>
      <div className="whitespace-pre-wrap leading-relaxed" data-testid="ai-summary">{note.summary}</div>
      <div className="mt-2 flex flex-wrap items-center gap-3 text-xs">
        {canCopy && <button className="font-medium text-primary underline-offset-2 hover:underline" onClick={() => onCopy(note.summary ?? "")} data-testid="ai-copy">Start my note from this</button>}
        {note.transcript && <button className="text-muted-foreground underline-offset-2 hover:underline" onClick={() => setOpen((o) => !o)} data-testid="ai-transcript-toggle">{open ? "Hide transcript" : "Read the transcript"}</button>}
        <span className="ml-auto text-muted-foreground">Deleted with the recordings</span>
      </div>
      {open && <pre className="mt-2 max-h-72 overflow-auto whitespace-pre-wrap rounded-lg bg-background p-3 font-sans text-xs leading-relaxed" data-testid="ai-transcript">{note.transcript}</pre>}
    </div>
  );
}

export function PanelNotes({ caseId, sittings, meId }: { caseId: string; sittings: { id: string; label: string; status: string; expertIds: string[] }[]; meId: string }) {
  const q = useQuery({ queryKey: ["notes", caseId], queryFn: () => api<{ notes: Note[] }>(`/cases/${caseId}/notes`), refetchInterval: 15000 });
  const aiQ = useQuery({ queryKey: ["ai-notes", caseId], queryFn: () => api<{ enabled: boolean; notes: AiNote[] }>(`/cases/${caseId}/ai-notes`), refetchInterval: 15000 });
  const [editing, setEditing] = useState<string | null>(null);
  const [text, setText] = useState("");
  const [busy, setBusy] = useState(false);
  const notes = q.data?.notes ?? [];
  const done = sittings.filter((s) => s.status === "completed");
  if (done.length === 0) {
    return (
      <section className="rounded-3xl border border-dashed bg-card p-5" data-testid="panel-notes">
        <div className="flex items-center gap-2 text-sm font-semibold"><NotebookPen className="size-4 text-primary" /> Panel notes</div>
        <p className="mt-1 text-xs text-muted-foreground">Private to the panel. After each sitting, jot down what you noticed so the next one starts where this one ended.</p>
      </section>
    );
  }
  async function save(sid: string) {
    setBusy(true);
    try {
      await api(`/cases/${caseId}/sittings/${sid}/notes`, { method: "PUT", body: { body: text } });
      setEditing(null);
      q.refetch();
      toast.success("Note saved. The rest of the panel can read it.");
    } catch (e) {
      toast.error((e as ApiError).message);
    } finally {
      setBusy(false);
    }
  }
  return (
    <section className="rounded-3xl border bg-card p-5" data-testid="panel-notes">
      <div className="flex items-center gap-2 text-sm font-semibold"><NotebookPen className="size-4 text-primary" /> Panel notes <span className="ml-auto text-xs font-normal text-muted-foreground">Only the panel sees these</span></div>
      <ul className="mt-3 space-y-4">
        {done.slice().reverse().map((s) => {
          const here = notes.filter((n) => n.sittingId === s.id);
          const mine = here.find((n) => n.expertId === meId);
          const canWrite = s.expertIds.includes(meId);
          return (
            <li key={s.id} className="space-y-2">
              <div className="text-xs font-medium text-muted-foreground">{s.label}</div>
              <AiDraft note={aiQ.data?.notes.find((n) => n.sittingId === s.id)} enabled={!!aiQ.data?.enabled} canCopy={canWrite} onCopy={(t) => { setText((mine?.body ? mine.body + "\n\n" : "") + t); setEditing(s.id); }} />
              {here.map((n) => (
                <div key={n.expertId} className="rounded-xl bg-muted/60 p-3 text-sm" data-testid="panel-note">
                  <div className="whitespace-pre-wrap">{n.body}</div>
                  <div className="mt-1 text-xs text-muted-foreground">{n.expertName} · {when(n.updatedAt)}</div>
                </div>
              ))}
              {canWrite && (editing === s.id ? (
                <div className="space-y-2">
                  <Textarea rows={4} value={text} onChange={(e) => setText(e.target.value)} maxLength={4000} data-testid="note-body" placeholder="What did you notice? What should the next sitting pick up?" />
                  <div className="flex gap-2">
                    <Button size="sm" disabled={busy} onClick={() => save(s.id)} data-testid="note-save">{busy && <Loader2 className="size-4 animate-spin" />} Save note</Button>
                    <Button size="sm" variant="ghost" onClick={() => setEditing(null)}>Cancel</Button>
                  </div>
                </div>
              ) : (
                <button className="text-xs font-medium text-primary underline-offset-2 hover:underline" onClick={() => { setText(mine?.body ?? ""); setEditing(s.id); }} data-testid="note-write">
                  {mine ? "Edit my note" : "+ Add my note"}
                </button>
              ))}
            </li>
          );
        })}
      </ul>
    </section>
  );
}

// ---------------------------------------------------------------------------------- mediator
export function MediatorCard({ caseId, mediator, editable, onChange }: { caseId: string; mediator: { name: string; phone?: string } | null; editable: boolean; onChange: () => void }) {
  const [open, setOpen] = useState(false);
  const [name, setName] = useState("");
  const [phone, setPhone] = useState("");
  const [busy, setBusy] = useState(false);
  if (!mediator && !editable) return null;
  async function save(body: object, ok: string) {
    setBusy(true);
    try {
      await api(`/cases/${caseId}/mediator`, { method: "PUT", body });
      toast.success(ok);
      setOpen(false);
      onChange();
    } catch (e) {
      toast.error((e as ApiError).message);
    } finally {
      setBusy(false);
    }
  }
  return (
    <div className="rounded-3xl border bg-card p-5" data-testid="mediator-card">
      <div className="flex items-center gap-2 text-sm font-semibold"><UserRoundPlus className="size-4 text-primary" /> Trusted mediator</div>
      {mediator ? (
        <div className="mt-3 flex items-center gap-3">
          <div className="grid size-9 place-items-center rounded-full bg-accent font-semibold text-accent-foreground">{mediator.name[0]}</div>
          <div className="min-w-0 flex-1">
            <div className="text-sm font-medium" data-testid="mediator-name">{mediator.name}</div>
            <div className="text-xs text-muted-foreground">Joins panel prep and family sittings · {mediator.phone ?? "gets an SMS before each"}</div>
          </div>
          {editable && <button className="text-xs text-muted-foreground underline" onClick={() => save({ remove: true }, "Mediator removed")}>Remove</button>}
        </div>
      ) : (
        <p className="mt-1 text-xs text-muted-foreground">An elder or friend both sides respect can sit in on the family sittings. They don&apos;t pay and don&apos;t need an account.</p>
      )}
      {editable && !mediator && (open ? (
        <div className="mt-3 space-y-2">
          <div className="space-y-1"><Label htmlFor="mname">Their name</Label><Input id="mname" value={name} onChange={(e) => setName(e.target.value)} placeholder="Chacha Rafiq" data-testid="mediator-input-name" /></div>
          <div className="space-y-1"><Label htmlFor="mphone">Mobile</Label><Input id="mphone" inputMode="tel" value={phone} onChange={(e) => setPhone(e.target.value)} placeholder="98xxxxxxxx" data-testid="mediator-input-phone" /></div>
          <Button size="sm" disabled={busy || name.trim().length < 2 || phone.replace(/\D/g, "").length < 10} onClick={() => save({ name: name.trim(), phone }, `${first(name)} added. They'll get an SMS.`)} data-testid="mediator-save">
            {busy && <Loader2 className="size-4 animate-spin" />} Add mediator
          </Button>
        </div>
      ) : (
        <Button size="sm" variant="outline" className="mt-3" onClick={() => setOpen(true)} data-testid="mediator-add"><Plus className="size-4" /> Add a mediator</Button>
      ))}
    </div>
  );
}

// ---------------------------------------------------------------------------------- testimonials
export interface Testimonial { id: string; expertId: string; expertName: string; expertKind: string; stars: number; body: string; category: string; createdAt: string }

export function Testimonials({ expertId, limit = 6, title, showExpert = false }: { expertId?: string; limit?: number; title?: string; showExpert?: boolean }) {
  const q = useQuery({ queryKey: ["testimonials", expertId ?? "all"], queryFn: () => api<{ testimonials: Testimonial[] }>(`/public/testimonials${expertId ? `?expertId=${expertId}` : ""}`, { auth: false }) });
  const items = (q.data?.testimonials ?? []).slice(0, limit);
  if (!items.length) return null;
  return (
    <div data-testid="testimonials">
      {title && <div className="mb-2 text-sm font-semibold">{title}</div>}
      <div className={cn("grid gap-3", showExpert && "sm:grid-cols-2 lg:grid-cols-3")}>
        {items.map((t) => (
          <figure key={t.id} className="rounded-2xl border bg-card p-4" data-testid="testimonial">
            <Quote className="size-4 text-gold" />
            <blockquote className="mt-2 text-sm leading-relaxed">{t.body}</blockquote>
            <figcaption className="mt-3 flex items-center gap-2 text-xs text-muted-foreground">
              <span className="inline-flex">{Array.from({ length: t.stars }).map((_, i) => <Star key={i} className="size-3 fill-gold text-gold" />)}</span>
              <span>A family · {catLabel(t.category)}{showExpert ? ` · about ${t.expertName}` : ""}</span>
            </figcaption>
          </figure>
        ))}
      </div>
    </div>
  );
}
