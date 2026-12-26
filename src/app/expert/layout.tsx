import { AppShell } from "@/components/shell";

export default function ExpertLayout({ children }: { children: React.ReactNode }) {
  return <AppShell roles={["psychologist", "scholar"]}>{children}</AppShell>;
}
