"use client";
import { Suspense, useState } from "react";
import { useSearchParams } from "next/navigation";
import { useQuery } from "@tanstack/react-query";
import { MessageSquare, Smartphone } from "lucide-react";
import { Input } from "@/components/ui/input";
import { api } from "@/lib/api";
import { when } from "@/lib/format";

// local build only: shows the SMS a phone number "received" from the outbox provider
function Inbox() {
  const params = useSearchParams();
  const [phone, setPhone] = useState(params.get("phone") ?? "");
  const q = useQuery({ queryKey: ["dev-sms", phone], enabled: /^[6-9]\d{9}$/.test(phone), queryFn: () => api<{ items: any[] }>(`/public/dev-sms?phone=${phone}`, { auth: false }), refetchInterval: 3000 });
  const link = (body: string) => body.split(/(https?:\/\/\S+)/g).map((part, i) => (/^https?:\/\//.test(part) ? <a key={i} href={part} className="break-all text-sky-700 underline" data-testid="sms-link">{part}</a> : part));
  return (
    <div className="grid min-h-dvh place-items-center bg-stone-100 p-4">
      <div className="w-full max-w-sm overflow-hidden rounded-[2.5rem] border-8 border-stone-900 bg-white shadow-2xl">
        <div className="flex items-center gap-2 bg-stone-900 px-5 py-3 text-sm text-white"><Smartphone className="size-4" /> Test phone · SMS and WhatsApp</div>
        <div className="border-b p-3">
          <Input placeholder="10 digit number" inputMode="numeric" maxLength={10} value={phone} onChange={(e) => setPhone(e.target.value.replace(/\D/g, ""))} data-testid="sms-phone" />
        </div>
        <ul className="h-[32rem] space-y-3 overflow-auto bg-stone-50 p-3">
          {(q.data?.items ?? []).map((m) => (
            <li key={m.id} className={m.channel === "whatsapp" ? "rounded-2xl rounded-tl-sm bg-[#e7f6ec] p-3 text-sm shadow-sm" : "rounded-2xl rounded-tl-sm bg-white p-3 text-sm shadow-sm"} data-testid={m.channel === "whatsapp" ? "whatsapp" : "sms"}>
              <div className="mb-1 flex items-center gap-1 text-[11px] text-stone-500"><MessageSquare className="size-3" /> {m.channel === "whatsapp" ? "WhatsApp · Patch Up" : "PTCHUP"} · {when(m.created_at)}</div>
              {link(m.body)}
            </li>
          ))}
          {q.data && q.data.items.length === 0 && <li className="py-10 text-center text-sm text-stone-500">No messages</li>}
        </ul>
      </div>
    </div>
  );
}
export default function DevSms() {
  return <Suspense><Inbox /></Suspense>;
}
