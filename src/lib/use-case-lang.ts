"use client";
import { useEffect } from "react";
import { isLang } from "@/content/catalog";
import { useSession } from "./session";

// people who join from an SMS link see their page in the case's language, unless they have
// already picked a language on this device themselves
export function useCaseLang(caseLang: string | undefined) {
  const { setLang } = useSession();
  useEffect(() => {
    if (!isLang(caseLang)) return;
    let saved: string | null = null;
    try {
      saved = localStorage.getItem("patchup.lang");
    } catch {
      /* private mode */
    }
    if (!saved) setLang(caseLang);
  }, [caseLang, setLang]);
}
