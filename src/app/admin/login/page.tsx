"use client";
import { useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import { toast } from "sonner";
import { ShieldCheck } from "lucide-react";
import { Wordmark } from "@/components/brand";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { api, ApiError } from "@/lib/api";
import { useSession } from "@/lib/session";

export default function AdminLogin() {
  const { signIn, me } = useSession();
  const router = useRouter();
  const [u, setU] = useState("");
  const [p, setP] = useState("");
  const [busy, setBusy] = useState(false);
  useEffect(() => {
    document.documentElement.dataset.role = "admin";
    if (me?.role === "admin") router.replace("/admin");
  }, [me, router]);
  return (
    <div className="grid min-h-dvh place-items-center bg-background px-4">
      <form
        className="w-full max-w-sm rounded-xl border bg-card p-8 shadow-sm"
        onSubmit={async (e) => {
          e.preventDefault();
          setBusy(true);
          try {
            const r = await api<{ token: string }>("/auth/admin/login", { body: { username: u, password: p }, auth: false });
            signIn(r.token);
          } catch (err) {
            toast.error((err as ApiError).message);
            setBusy(false);
          }
        }}
      >
        <Wordmark />
        <h1 className="mt-6 flex items-center gap-2 text-xl font-semibold"><ShieldCheck className="size-5 text-primary" /> Operations console</h1>
        <div className="mt-6 space-y-2">
          <Label htmlFor="u">Username</Label>
          <Input id="u" value={u} onChange={(e) => setU(e.target.value)} autoComplete="username" data-testid="admin-user" />
        </div>
        <div className="mt-4 space-y-2">
          <Label htmlFor="p">Password</Label>
          <Input id="p" type="password" value={p} onChange={(e) => setP(e.target.value)} autoComplete="current-password" data-testid="admin-pass" />
        </div>
        <Button type="submit" className="mt-6 w-full" disabled={!u || !p || busy} data-testid="admin-login">Sign in</Button>
      </form>
    </div>
  );
}
