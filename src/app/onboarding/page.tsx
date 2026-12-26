"use client";
import { useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import { motion } from "motion/react";
import { toast } from "sonner";
import { Loader2 } from "lucide-react";
import { Wordmark } from "@/components/brand";
import { QuoteCard } from "@/components/quote-card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { LangToggle } from "@/components/shell";
import { LANGUAGES, RELIGIONS } from "@/content/catalog";
import { api, ApiError } from "@/lib/api";
import { useSession } from "@/lib/session";
import { Chip } from "@/components/chip";

export default function Onboarding() {
  const { me, token, loading, t, lang, refresh } = useSession();
  const router = useRouter();
  const [name, setName] = useState("");
  const [religion, setReligion] = useState<string | null>(null);
  const [language, setLanguage] = useState("en");
  const [gender, setGender] = useState<string | null>(null);
  const [busy, setBusy] = useState(false);

  useEffect(() => {
    if (!loading && !token) router.replace("/login");
    if (me) {
      setName((n) => n || me.name || "");
      setReligion((r) => r ?? me.religion);
      setLanguage(me.language ?? "en");
    }
  }, [loading, token, me, router]);

  async function save() {
    setBusy(true);
    try {
      await api("/users/me", { method: "PATCH", body: { name: name.trim(), religion, language, ...(gender ? { gender } : {}) } });
      refresh();
      router.replace(me?.role === "user" ? "/app" : "/expert/profile");
    } catch (e) {
      toast.error((e as ApiError).message);
      setBusy(false);
    }
  }

  return (
    <div className="grain min-h-dvh">
      <div className="mx-auto flex max-w-5xl items-center justify-between p-4">
        <Wordmark />
        <LangToggle />
      </div>
      <div className="mx-auto grid max-w-5xl gap-10 px-4 py-8 md:grid-cols-[1.2fr_1fr]">
        <motion.div initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }}>
          <h1 className="text-3xl font-semibold">{t("onbTitle")}</h1>
          <p className="mt-2 text-muted-foreground">{t("onbSub")}</p>
          <div className="mt-8 space-y-7">
            <div className="space-y-2">
              <Label htmlFor="name">{t("yourName")}</Label>
              <Input id="name" className="h-11 text-base" value={name} onChange={(e) => setName(e.target.value)} maxLength={80} data-testid="name" />
            </div>
            <div className="space-y-2">
              <Label>{t("yourFaith")}</Label>
              <div className="flex flex-wrap gap-2">
                {RELIGIONS.map((r) => (
                  <Chip key={r.id} active={religion === r.id} onClick={() => setReligion(r.id)} testId={`religion-${r.id}`}>
                    {r.label[lang]}
                  </Chip>
                ))}
              </div>
            </div>
            <div className="space-y-2">
              <Label>{t("yourLanguage")}</Label>
              <div className="flex flex-wrap gap-2">
                {LANGUAGES.map((l) => (
                  <Chip key={l.id} active={language === l.id} onClick={() => setLanguage(l.id)}>
                    {l.label}
                  </Chip>
                ))}
              </div>
            </div>
            <div className="space-y-2">
              <Label>{t("gender")} <span className="font-normal text-muted-foreground">(optional)</span></Label>
              <div className="flex flex-wrap gap-2">
                {[["female", "Woman"], ["male", "Man"], ["other", "Other"], ["unsaid", "Prefer not to say"]].map(([id, l]) => (
                  <Chip key={id} active={gender === id} onClick={() => setGender(id)}>
                    {l}
                  </Chip>
                ))}
              </div>
            </div>
            <Button className="h-11 w-full text-base sm:w-auto sm:px-8" disabled={name.trim().length < 2 || !religion || busy} onClick={save} data-testid="save-profile">
              {busy && <Loader2 className="size-4 animate-spin" />} {t("save")}
            </Button>
          </div>
        </motion.div>
        <div className="space-y-4">
          <p className="text-sm text-muted-foreground">{religion ? "A line chosen for you" : "Choose your faith to see words from your tradition"}</p>
          <QuoteCard religion={religion} intervalMs={6000} />
        </div>
      </div>
    </div>
  );
}
