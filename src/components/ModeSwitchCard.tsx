import { ArrowLeftRight } from "lucide-react";

import { switchMode } from "@/app/college-actions";
import type { Mode } from "@/lib/types";

import { ActionButton } from "./ActionButton";
import { Card } from "./ui";

/** On the profile page: switch between Jobs and College hunt. Each keeps its own data. */
export function ModeSwitchCard({ mode }: { mode: Mode }) {
  const other: Mode = mode === "college" ? "jobs" : "college";
  return (
    <Card className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
      <div className="space-y-1">
        <h2 className="font-display text-2xl">{mode === "college" ? "You're using College hunt" : "You're using Jobs"}</h2>
        <p className="max-w-xl text-sm text-neutral-500">
          {mode === "college"
            ? "Looking for a job instead? Switch to Jobs. Your shortlist stays here for when you come back."
            : "Applying to universities? Switch to College hunt to shortlist programs in six countries. Your jobs and searches stay here for when you come back."}
        </p>
      </div>
      <ActionButton action={switchMode.bind(null, other)} pendingText="Switching…">
        <ArrowLeftRight className="size-4" aria-hidden />
        {other === "college" ? "Switch to College hunt" : "Switch to Jobs"}
      </ActionButton>
    </Card>
  );
}
