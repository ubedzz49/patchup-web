"use client";
import { use } from "react";
import { CaseWorkspace } from "@/components/case-workspace";

export default function ExpertCase({ params }: { params: Promise<{ id: string }> }) {
  const { id } = use(params);
  return <CaseWorkspace id={id} />;
}
