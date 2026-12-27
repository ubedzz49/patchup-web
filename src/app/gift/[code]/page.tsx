"use client";
// v7: the gift card the recipient opens from their SMS
import { use } from "react";
import Link from "next/link";
import { useQuery } from "@tanstack/react-query";
import { motion } from "motion/react";
import { Gift, Loader2 } from "lucide-react";
import { Wordmark } from "@/components/brand";
import { LangToggle } from "@/components/shell";
import { api, ApiError } from "@/lib/api";
import { rupees } from "@/lib/format";

interface GiftView { gift: { giverName: string; recipientName: string; message: string | null; amountPaise: number; availablePaise: number } }

export default function GiftCardPage({ params }: { params: Promise<{ code: string }> }) {
  const { code } = use(params);
  const q = useQuery({ queryKey: ["gift", code], queryFn: () => api<GiftView>(`/public/gifts/${code}`, { auth: false }), retry: false });
  return (
    <div className="min-h-dvh bg-background">
      <header className="mx-auto flex max-w-xl items-center justify-between px-4 py-5">
        <Link href="/"><Wordmark /></Link>
        <LangToggle />
      </header>
      <main className="mx-auto max-w-xl px-4 pb-16">
        {q.isError && <p className="mt-16 text-center text-muted-foreground">{(q.error as ApiError).message}</p>}
        {q.isLoading && <div className="grid place-items-center py-24"><Loader2 className="size-6 animate-spin text-primary" /></div>}
        {q.data && (
          <motion.section initial={{ opacity: 0, rotateX: 12, y: 20 }} animate={{ opacity: 1, rotateX: 0, y: 0 }} transition={{ type: "spring", stiffness: 120, damping: 16 }} className="relative overflow-hidden rounded-[2rem] bg-gradient-to-br from-primary via-[#b45309] to-[#7c2d12] p-8 text-primary-foreground shadow-xl" data-testid="gift-card">
            <motion.div aria-hidden className="absolute -right-16 -top-16 size-64 rounded-full bg-white/10" animate={{ scale: [1, 1.1, 1] }} transition={{ duration: 7, repeat: Infinity }} />
            <motion.div aria-hidden className="absolute -bottom-20 -left-10 size-56 rounded-full bg-white/5" animate={{ scale: [1.1, 1, 1.1] }} transition={{ duration: 9, repeat: Infinity }} />
            <div className="relative">
              <Gift className="size-8" />
              <p className="mt-6 text-sm uppercase tracking-[0.2em] text-primary-foreground/70">A gift for {q.data.gift.recipientName}</p>
              <div className="mt-2 font-heading text-6xl" data-testid="gift-amount">{rupees(q.data.gift.availablePaise)}</div>
              <p className="mt-1 text-primary-foreground/80">of guided sittings, from {q.data.gift.giverName}</p>
              {q.data.gift.message && <blockquote className="mt-6 border-l-2 border-white/40 pl-4 font-heading text-xl italic">&ldquo;{q.data.gift.message}&rdquo;</blockquote>}
            </div>
          </motion.section>
        )}
        {q.data && (
          <div className="mt-6 space-y-3 text-center">
            <p className="text-sm text-muted-foreground">It&apos;s saved on your mobile number. When you start a case with that number, your sittings are paid from it automatically. There&apos;s no rush.</p>
            <Link href="/login" className="inline-flex h-11 items-center rounded-full bg-primary px-6 font-medium text-primary-foreground" data-testid="gift-start">Start a case when you&apos;re ready</Link>
          </div>
        )}
      </main>
    </div>
  );
}
