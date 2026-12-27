"use client";
import { isLang, type Lang } from "@/content/catalog";
import { createContext, useCallback, useContext, useEffect, useMemo, useState } from "react";
import { useQuery, useQueryClient } from "@tanstack/react-query";
import { api, tokenStore } from "./api";
import { COPY, type CopyKey } from "@/content/copy";

export type Role = "user" | "psychologist" | "scholar" | "admin";
export interface Me {
  id: string;
  name: string | null;
  role: Role;
  religion: string | null;
  language: string;
  gender: string | null;
  needsOnboarding: boolean;
}

interface Session {
  token: string | null;
  me: Me | null;
  loading: boolean;
  lang: Lang;
  setLang: (l: Lang) => void;
  t: (k: CopyKey) => string;
  signIn: (token: string) => void;
  signOut: () => void;
  refresh: () => void;
}

const Ctx = createContext<Session | null>(null);

function readLang(): Lang {
  try {
    const l = localStorage.getItem("patchup.lang");
    return isLang(l) ? l : "en";
  } catch {
    return "en";
  }
}

export function SessionProvider({ children }: { children: React.ReactNode }) {
  const qc = useQueryClient();
  const [token, setToken] = useState<string | null>(null);
  const [ready, setReady] = useState(false);
  const [lang, setLangState] = useState<Lang>("en");

  useEffect(() => {
    setToken(tokenStore.get());
    setLangState(readLang());
    setReady(true);
  }, []);

  const meQ = useQuery({
    queryKey: ["me", token],
    enabled: ready && !!token,
    queryFn: () => api<{ user: Me }>("/users/me").then((r) => r.user),
    staleTime: 60_000,
  });
  const me = token ? (meQ.data ?? null) : null;

  // the role picks the theme; public pages stay on the warm user theme
  // signed in: the role picks the theme. Signed out, pages that set their own theme (admin login,
  // the role chooser) keep it; this parent effect runs after theirs, so it must not reset them
  useEffect(() => {
    if (me?.role) document.documentElement.dataset.role = me.role;
    else if (!document.documentElement.dataset.role) document.documentElement.dataset.role = "user";
  }, [me?.role]);
  useEffect(() => {
    document.documentElement.lang = lang;
    // Urdu reads right to left: the whole layout flips
    document.documentElement.dir = lang === "ur" ? "rtl" : "ltr";
  }, [lang]);

  // the app language is also the person's language: their cases and messages follow it
  const setLang = useCallback(
    (l: Lang) => {
      setLangState(l);
      try {
        localStorage.setItem("patchup.lang", l);
      } catch {
        /* private mode */
      }
      if (token) api("/users/me", { method: "PATCH", body: { language: l } }).catch(() => {});
    },
    [token],
  );

  const value = useMemo<Session>(
    () => ({
      token,
      me,
      loading: !ready || (!!token && meQ.isLoading),
      lang,
      setLang,
      t: (k) => (COPY[k] as Partial<Record<Lang, string>>)[lang] ?? COPY[k].en,
      signIn: (t) => {
        tokenStore.set(t);
        setToken(t);
      },
      signOut: () => {
        tokenStore.set(null);
        setToken(null);
        qc.clear();
        window.location.href = "/";
      },
      refresh: () => qc.invalidateQueries({ queryKey: ["me"] }),
    }),
    [token, me, ready, meQ.isLoading, lang, setLang, qc],
  );
  return <Ctx.Provider value={value}>{children}</Ctx.Provider>;
}

export function useSession() {
  const s = useContext(Ctx);
  if (!s) throw new Error("useSession outside SessionProvider");
  return s;
}

export const homeFor = (role?: Role | null) => (role === "admin" ? "/admin" : role === "psychologist" || role === "scholar" ? "/expert" : "/app");
