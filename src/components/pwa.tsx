"use client";
// registers the service worker and offers "Install the app" where the browser allows it
import { useEffect, useState } from "react";
import { Download } from "lucide-react";
import { Button } from "@/components/ui/button";

type InstallEvent = Event & { prompt: () => Promise<void>; userChoice: Promise<{ outcome: string }> };

export function PwaRegister() {
  useEffect(() => {
    if ("serviceWorker" in navigator && (location.protocol === "https:" || location.hostname === "localhost")) {
      navigator.serviceWorker?.register("/sw.js").catch(() => {});
    }
  }, []);
  return null;
}

export function InstallButton({ className }: { className?: string }) {
  const [evt, setEvt] = useState<InstallEvent | null>(null);
  useEffect(() => {
    const on = (e: Event) => { e.preventDefault(); setEvt(e as InstallEvent); };
    addEventListener("beforeinstallprompt", on);
    return () => removeEventListener("beforeinstallprompt", on);
  }, []);
  if (!evt) return null;
  return (
    <Button variant="outline" size="sm" className={className} data-testid="install-app"
      onClick={async () => { await evt.prompt(); await evt.userChoice; setEvt(null); }}>
      <Download className="size-4" /> Install the app
    </Button>
  );
}
