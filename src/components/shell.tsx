"use client";
import Link from "next/link";
import { AnimatePresence, motion } from "motion/react";
import { usePathname, useRouter } from "next/navigation";
import { useEffect, useId, useState } from "react";
import { useQuery, useQueryClient } from "@tanstack/react-query";
import { Bell, LogOut, Menu } from "lucide-react";
import { Wordmark } from "./brand";
import { Button } from "@/components/ui/button";
import { api } from "@/lib/api";
import { SITE_LANGS } from "@/content/catalog";
import { homeFor, useSession, type Role } from "@/lib/session";
import { cn } from "@/lib/utils";
import { initials, when } from "@/lib/format";

const NAV: Record<string, { href: string; key: "home" | "newCase" | "profile" | "myCases" }[]> = {
  user: [
    { href: "/app", key: "home" },
    { href: "/app/cases/new", key: "newCase" },
  ],
  psychologist: [
    { href: "/expert", key: "home" },
    { href: "/expert/profile", key: "profile" },
  ],
  scholar: [
    { href: "/expert", key: "home" },
    { href: "/expert/profile", key: "profile" },
  ],
  admin: [],
};

export function LangToggle({ className }: { className?: string }) {
  const { lang, setLang } = useSession();
  const pill = useId();
  return (
    <div className={cn("inline-flex rounded-full border bg-card p-0.5 text-xs", className)} role="group" aria-label="Language">
      {SITE_LANGS.map((l) => (
        <button key={l.id} onClick={() => setLang(l.id)} data-testid={`lang-${l.id}`} aria-pressed={lang === l.id} title={l.label} aria-label={l.label} className={cn("relative isolate rounded-full px-2 py-1 font-medium transition-colors", lang === l.id ? "text-primary-foreground" : "text-muted-foreground hover:text-foreground")}>
          {lang === l.id && <motion.span layoutId={pill} className="absolute inset-0 -z-10 rounded-full bg-primary" transition={{ type: "spring", stiffness: 420, damping: 34 }} />}
          {l.short}
        </button>
      ))}
    </div>
  );
}

function Bellmenu() {
  const qc = useQueryClient();
  const [open, setOpen] = useState(false);
  const q = useQuery({ queryKey: ["notifications"], queryFn: () => api<{ items: any[]; unread: number }>("/notifications"), refetchInterval: 15000 });
  const router = useRouter();
  return (
    <div className="relative">
      <Button
        variant="ghost"
        size="icon"
        aria-label="Notifications"
        data-testid="bell"
        onClick={async () => {
          setOpen((o) => !o);
          if (!open && q.data?.unread) {
            await api("/notifications/read-all", { method: "POST", body: {} }).catch(() => undefined);
            qc.invalidateQueries({ queryKey: ["notifications"] });
          }
        }}
      >
        <Bell className="size-5" />
        {!!q.data?.unread && <span className="absolute right-1 top-1 grid size-4 place-items-center rounded-full bg-primary text-[10px] text-primary-foreground">{q.data.unread}</span>}
      </Button>
      <AnimatePresence>
      {open && (
        <motion.div initial={{ opacity: 0, y: -6, scale: 0.98 }} animate={{ opacity: 1, y: 0, scale: 1 }} exit={{ opacity: 0, y: -6, scale: 0.98 }} transition={{ duration: 0.18 }} className="absolute right-0 z-50 mt-2 w-80 origin-top-right overflow-hidden rounded-xl border bg-popover shadow-xl">
          <div className="border-b px-4 py-2 text-sm font-semibold">Notifications</div>
          <ul className="max-h-96 overflow-auto">
            {(q.data?.items ?? []).length === 0 && <li className="px-4 py-6 text-center text-sm text-muted-foreground">Nothing new</li>}
            {(q.data?.items ?? []).map((n) => (
              <li key={n.id}>
                <button
                  className="w-full px-4 py-3 text-left hover:bg-muted"
                  onClick={() => {
                    setOpen(false);
                    if (n.link) router.push(n.link);
                  }}
                >
                  <div className="text-sm font-medium">{n.title}</div>
                  {n.body && <div className="line-clamp-2 text-xs text-muted-foreground">{n.body}</div>}
                  <div className="mt-1 text-[11px] text-muted-foreground">{when(n.created_at)}</div>
                </button>
              </li>
            ))}
          </ul>
        </motion.div>
      )}
      </AnimatePresence>
    </div>
  );
}

// signed-in layout: checks the role, sends unfinished profiles to onboarding
export function AppShell({ roles, children, wide }: { roles: Role[]; children: React.ReactNode; wide?: boolean }) {
  const { me, token, loading, t, signOut } = useSession();
  const router = useRouter();
  const path = usePathname();
  const [menu, setMenu] = useState(false);

  useEffect(() => {
    if (loading) return;
    if (!token) router.replace(roles.includes("admin") ? "/admin/login" : "/login");
    else if (me && !roles.includes(me.role)) router.replace(homeFor(me.role));
    else if (me && me.role !== "admin" && me.needsOnboarding) router.replace("/onboarding");
  }, [loading, token, me, roles, router]);

  if (loading || !me || !roles.includes(me.role) || (me.role !== "admin" && me.needsOnboarding)) {
    return (
      <div className="grid min-h-dvh place-items-center">
        <div className="size-10 animate-spin rounded-full border-4 border-primary/20 border-t-primary" />
      </div>
    );
  }
  const nav = NAV[me.role] ?? [];
  const roleLabel = me.role === "psychologist" ? "Psychologist" : me.role === "scholar" ? "Scholar" : me.role === "admin" ? "Admin" : null;

  return (
    <div className={cn("min-h-dvh", me.role === "user" && "grain")}>
      <header className="sticky top-0 z-40 border-b bg-background/85 backdrop-blur">
        <div className={cn("mx-auto flex h-16 items-center gap-4 px-4", wide ? "max-w-7xl" : "max-w-6xl")}>
          <Link href={homeFor(me.role)} className="shrink-0">
            <Wordmark />
          </Link>
          {roleLabel && <span className="hidden rounded-full bg-primary/10 px-2.5 py-0.5 text-xs font-semibold text-primary sm:inline">{roleLabel}</span>}
          <nav className="ml-4 hidden gap-1 md:flex">
            {nav.map((n) => (
              <Link key={n.href} href={n.href} className={cn("relative rounded-full px-3 py-1.5 text-sm font-medium transition", path === n.href ? "text-primary" : "text-muted-foreground hover:text-foreground")}>
                {path === n.href && <motion.span layoutId="nav-pill" className="absolute inset-0 -z-10 rounded-full bg-primary/10" transition={{ type: "spring", stiffness: 380, damping: 32 }} />}
                {t(n.key)}
              </Link>
            ))}
          </nav>
          <div className="ml-auto flex items-center gap-2">
            {me.role !== "admin" && <LangToggle className="hidden sm:inline-flex" />}
            {me.role !== "admin" && <Bellmenu />}
            <div className="hidden items-center gap-2 sm:flex">
              <span className="grid size-8 place-items-center rounded-full bg-gradient-to-br from-primary to-gold text-xs font-semibold text-primary-foreground">{initials(me.name ?? "Admin")}</span>
            </div>
            <Button variant="ghost" size="icon" aria-label={t("signOut")} onClick={signOut} className="hidden sm:inline-flex" data-testid="sign-out">
              <LogOut className="size-4" />
            </Button>
            <Button variant="ghost" size="icon" className="md:hidden" onClick={() => setMenu((m) => !m)} aria-label="Menu">
              <Menu className="size-5" />
            </Button>
          </div>
        </div>
        <AnimatePresence>
        {menu && (
          <motion.div initial={{ height: 0, opacity: 0 }} animate={{ height: "auto", opacity: 1 }} exit={{ height: 0, opacity: 0 }} className="overflow-hidden border-t bg-background px-4 py-3 md:hidden">
            {nav.map((n) => (
              <Link key={n.href} href={n.href} onClick={() => setMenu(false)} className="block rounded-lg px-3 py-2 text-sm font-medium hover:bg-muted">
                {t(n.key)}
              </Link>
            ))}
            <div className="mt-2 flex items-center justify-between px-3">
              {me.role !== "admin" ? <LangToggle /> : <span />}
              <Button variant="outline" size="sm" onClick={signOut}>
                {t("signOut")}
              </Button>
            </div>
          </motion.div>
        )}
        </AnimatePresence>
      </header>
      <motion.main key={path} initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 0.45, ease: [0.22, 1, 0.36, 1] }} className={cn("mx-auto px-4 py-8", wide ? "max-w-7xl" : "max-w-6xl")}>{children}</motion.main>
    </div>
  );
}
