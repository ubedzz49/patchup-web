import { AppShell } from "@/components/shell";

export default function UserLayout({ children }: { children: React.ReactNode }) {
  return <AppShell roles={["user"]}>{children}</AppShell>;
}
