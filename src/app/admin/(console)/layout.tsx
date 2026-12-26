import { AppShell } from "@/components/shell";

export default function AdminLayout({ children }: { children: React.ReactNode }) {
  return (
    <AppShell roles={["admin"]} wide>
      {children}
    </AppShell>
  );
}
