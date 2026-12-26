"use client";
import { useEffect, useRef, useState } from "react";
import { useQuery, useQueryClient } from "@tanstack/react-query";
import { Send } from "lucide-react";
import { toast } from "sonner";
import { Button } from "@/components/ui/button";
import { Textarea } from "@/components/ui/textarea";
import { api, ApiError } from "@/lib/api";
import { timeOnly } from "@/lib/format";
import { cn } from "@/lib/utils";

const tone: Record<string, string> = { psychologist: "bg-[#e1eee8] text-[#1f4d43]", scholar: "bg-[#e6e7f5] text-[#262f6b]", user: "bg-primary/10" };

export function Chat({ caseId, meId, readOnly }: { caseId: string; meId: string; readOnly?: boolean }) {
  const qc = useQueryClient();
  const [text, setText] = useState("");
  const [sending, setSending] = useState(false);
  const end = useRef<HTMLDivElement>(null);
  const q = useQuery({ queryKey: ["messages", caseId], queryFn: () => api<{ messages: any[] }>(`/cases/${caseId}/messages`), refetchInterval: 4000 });
  const msgs = q.data?.messages ?? [];
  // braces matter: newer Chromium returns a Promise from scrollIntoView, which React would call as a cleanup
  useEffect(() => {
    end.current?.scrollIntoView({ block: "nearest" });
  }, [msgs.length]);

  async function send() {
    if (!text.trim()) return;
    setSending(true);
    try {
      await api(`/cases/${caseId}/messages`, { body: { body: text.trim() } });
      setText("");
      qc.invalidateQueries({ queryKey: ["messages", caseId] });
    } catch (e) {
      toast.error((e as ApiError).message);
    } finally {
      setSending(false);
    }
  }

  return (
    <div className="flex h-[32rem] flex-col rounded-3xl border bg-card" data-testid="chat">
      <div className="flex-1 space-y-3 overflow-y-auto p-4">
        {msgs.length === 0 && <p className="py-10 text-center text-sm text-muted-foreground">No messages yet.</p>}
        {msgs.map((m) =>
          m.sender_kind === "system" ? (
            <div key={m.id} className="mx-auto max-w-[90%] rounded-xl bg-muted/70 px-3 py-2 text-center text-xs text-muted-foreground" data-testid="system-message">
              {m.body}
            </div>
          ) : (
            <div key={m.id} className={cn("flex flex-col", m.sender_id === meId ? "items-end" : "items-start")}>
              <span className="mb-0.5 px-1 text-[11px] text-muted-foreground">
                {m.sender_id === meId ? "You" : m.sender_name} · {timeOnly(m.created_at)}
              </span>
              <div className={cn("max-w-[85%] whitespace-pre-wrap rounded-2xl px-3 py-2 text-sm", m.sender_id === meId ? "rounded-tr-sm bg-primary text-primary-foreground" : cn("rounded-tl-sm", tone[m.sender_kind] ?? "bg-muted"))} data-testid="chat-message">
                {m.body}
              </div>
            </div>
          ),
        )}
        <div ref={end} />
      </div>
      {!readOnly && (
        <div className="border-t p-3">
          <div className="flex items-end gap-2">
            <Textarea
              rows={1}
              value={text}
              placeholder="Write a message…"
              className="max-h-32 min-h-10 resize-none"
              onChange={(e) => setText(e.target.value)}
              onKeyDown={(e) => {
                if (e.key === "Enter" && !e.shiftKey) {
                  e.preventDefault();
                  send();
                }
              }}
              data-testid="chat-input"
            />
            <Button size="icon" className="size-10" disabled={sending || !text.trim()} onClick={send} aria-label="Send" data-testid="chat-send">
              <Send className="size-4" />
            </Button>
          </div>
          <p className="mt-1.5 text-[11px] text-muted-foreground">Please keep it kind. Messages follow the code of conduct.</p>
        </div>
      )}
    </div>
  );
}
