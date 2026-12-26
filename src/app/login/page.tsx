"use client";
import { Suspense, useEffect, useState } from "react";
import { useRouter, useSearchParams } from "next/navigation";
import { motion } from "motion/react";
import { toast } from "sonner";
import { BookOpen, Brain, HeartHandshake, Loader2 } from "lucide-react";
import Link from "next/link";
import { Wordmark } from "@/components/brand";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { LangToggle } from "@/components/shell";
import { api, ApiError } from "@/lib/api";
import { homeFor, useSession } from "@/lib/session";
import { cn } from "@/lib/utils";

type JoinRole = "user" | "psychologist" | "scholar";

function LoginInner() {
  const { t, signIn, me } = useSession();
  const router = useRouter();
  const params = useSearchParams();
  const next = params.get("next");
  const [phone, setPhone] = useState("");
  const [code, setCode] = useState("");
  const [sent, setSent] = useState(false);
  const [busy, setBusy] = useState(false);
  const [role, setRole] = useState<JoinRole>((params.get("as") as JoinRole) || "user");

  useEffect(() => {
    if (me) router.replace(me.needsOnboarding ? "/onboarding" : next && me.role === "user" ? next : homeFor(me.role));
  }, [me, next, router]);

  useEffect(() => {
    document.documentElement.dataset.role = role;
  }, [role]);

  async function send() {
    setBusy(true);
    try {
      const r = await api<{ devCode?: string }>("/auth/otp/send", { body: { phone }, auth: false });
      setSent(true);
      // local build: no SMS provider yet, so the code is shown (and is also in the SMS outbox)
      if (r.devCode) {
        setCode(r.devCode);
        toast.info(`Demo code: ${r.devCode}`, { description: "Shown only in the local build" });
      }
    } catch (e) {
      toast.error((e as ApiError).message);
    } finally {
      setBusy(false);
    }
  }

  async function verify() {
    setBusy(true);
    try {
      const r = await api<{ token: string; user: { role: string; needsOnboarding: boolean } }>("/auth/otp/verify", { body: { phone, code, role }, auth: false });
      signIn(r.token);
    } catch (e) {
      toast.error((e as ApiError).message);
      setBusy(false);
    }
  }

  const roles: { id: JoinRole; icon: typeof Brain; title: string; sub: string }[] = [
    { id: "user", icon: HeartHandshake, title: t("roleUser"), sub: t("roleUserSub") },
    { id: "psychologist", icon: Brain, title: t("rolePsych"), sub: t("rolePsychSub") },
    { id: "scholar", icon: BookOpen, title: t("roleScholar"), sub: t("roleScholarSub") },
  ];

  return (
    <div className="grain grid min-h-dvh md:grid-cols-[1fr_1.1fr]">
      <div className="relative hidden flex-col justify-between overflow-hidden bg-primary p-10 text-primary-foreground md:flex">
        <Link href="/"><Wordmark className="[&_span]:text-primary-foreground" /></Link>
        <div>
          <h2 className="text-4xl font-semibold leading-tight">{t("tagline")}</h2>
          <p className="mt-4 max-w-md text-primary-foreground/80">{t("heroSub")}</p>
        </div>
        <div className="pointer-events-none absolute -bottom-24 -right-24 size-96 rounded-full bg-white/10 blur-2xl" />
        <p className="text-xs text-primary-foreground/70">Private · Verified experts · Others join by SMS link</p>
      </div>
      <div className="flex flex-col">
        <div className="flex items-center justify-between p-4">
          <Link href="/" className="md:hidden"><Wordmark /></Link>
          <LangToggle className="ml-auto" />
        </div>
        <motion.div initial={{ opacity: 0, y: 12 }} animate={{ opacity: 1, y: 0 }} className="mx-auto w-full max-w-md flex-1 px-6 py-10">
          <h1 className="text-3xl font-semibold">{t("loginTitle")}</h1>
          <p className="mt-2 text-muted-foreground">{t("loginSub")}</p>

          <div className="mt-8 space-y-2">
            <Label htmlFor="phone">{t("mobile")}</Label>
            <div className="flex gap-2">
              <span className="grid h-11 place-items-center rounded-lg border bg-muted px-3 text-sm text-muted-foreground">+91</span>
              <Input id="phone" inputMode="numeric" autoComplete="tel-national" maxLength={10} placeholder="98765 43210" className="h-11 text-base" value={phone} onChange={(e) => setPhone(e.target.value.replace(/\D/g, ""))} disabled={sent} data-testid="phone" />
            </div>
          </div>

          {!sent ? (
            <Button className="mt-6 h-11 w-full text-base" disabled={phone.length !== 10 || busy} onClick={send} data-testid="send-code">
              {busy && <Loader2 className="size-4 animate-spin" />} {t("sendCode")}
            </Button>
          ) : (
            <>
              <div className="mt-6 space-y-2">
                <Label htmlFor="code">{t("enterCode")}</Label>
                <Input id="code" inputMode="numeric" maxLength={6} className="h-11 text-center text-xl tracking-[0.5em]" value={code} onChange={(e) => setCode(e.target.value.replace(/\D/g, ""))} data-testid="code" />
                <button className="text-xs text-muted-foreground underline" onClick={() => { setSent(false); setCode(""); }}>Change number</button>
              </div>
              <div className="mt-6">
                <div className="mb-2 text-sm font-medium">{t("iAmA")}</div>
                <div className="grid gap-2">
                  {roles.map((r) => (
                    <button key={r.id} onClick={() => setRole(r.id)} data-testid={`role-${r.id}`} className={cn("flex items-center gap-3 rounded-xl border p-3 text-left transition", role === r.id ? "border-primary bg-primary/5 ring-2 ring-primary/20" : "hover:border-primary/40")}>
                      <span className={cn("grid size-10 place-items-center rounded-full", role === r.id ? "bg-primary text-primary-foreground" : "bg-muted")}>
                        <r.icon className="size-5" />
                      </span>
                      <span>
                        <span className="block text-sm font-semibold">{r.title}</span>
                        <span className="text-xs text-muted-foreground">{r.sub}</span>
                      </span>
                    </button>
                  ))}
                </div>
                <p className="mt-2 text-xs text-muted-foreground">Already have an account? Your existing role is kept.</p>
              </div>
              <Button className="mt-6 h-11 w-full text-base" disabled={code.length !== 6 || busy} onClick={verify} data-testid="verify">
                {busy && <Loader2 className="size-4 animate-spin" />} {t("verify")}
              </Button>
            </>
          )}
        </motion.div>
      </div>
    </div>
  );
}

export default function LoginPage() {
  return (
    <Suspense>
      <LoginInner />
    </Suspense>
  );
}
