"use client";
import { use } from "react";
import { useQuery } from "@tanstack/react-query";
import { Loader2, ShieldAlert } from "lucide-react";
import { Wordmark } from "@/components/brand";
import { api } from "@/lib/api";
import { when } from "@/lib/format";
import { cn } from "@/lib/utils";
import { CaseCode } from "@/components/case-code";

// the chat transcript every party receives by SMS when a case is closed for a breach of the terms
export default function TranscriptPage({ params }: { params: Promise<{ token: string }> }) {
  const { token } = use(params);
  const q = useQuery({ queryKey: ["transcript", token], queryFn: () => api<{ case: { title: string; closedAt: string }; messages: { sender_kind: string; sender_name: string; body: string; created_at: string }[] }>(`/public/transcript/${token}`, { auth: false }), retry: false });
  return (
    <div className="min-h-dvh bg-background">
      <div className="mx-auto max-w-2xl p-4"><Wordmark /></div>
      <main className="mx-auto max-w-2xl space-y-4 px-4 pb-16">
        {q.isLoading && <Loader2 className="mx-auto size-6 animate-spin text-primary" />}
        {q.isError && <p className="py-20 text-center text-muted-foreground">This link is not valid or has expired.</p>}
        {q.data && (
          <>
            <div className="rounded-3xl border bg-card p-6">
              <ShieldAlert className="size-6 text-primary" />
              <h1 className="mt-3 text-2xl font-semibold">{q.data.case.title}</h1>
              <CaseCode code={(q.data.case as { code?: string }).code} className="mt-1" />
              <p className="mt-2 text-sm text-muted-foreground">
                This case was closed on {when(q.data.case.closedAt)} after our team reviewed a report and found the conduct terms were broken. As everyone agreed at the start, the conversation is shared with all of you.
              </p>
            </div>
            <ol className="space-y-2" data-testid="transcript">
              {q.data.messages.map((m, i) => (
                <li key={i} className={cn("rounded-2xl p-3 text-sm", m.sender_kind === "system" ? "bg-muted text-center text-muted-foreground" : "border bg-card")}>
                  {m.sender_kind !== "system" && <div className="mb-1 flex justify-between text-xs text-muted-foreground"><span className="font-medium text-foreground">{m.sender_name}</span><span>{when(m.created_at)}</span></div>}
                  <p className="whitespace-pre-wrap">{m.body}</p>
                </li>
              ))}
            </ol>
          </>
        )}
      </main>
    </div>
  );
}
