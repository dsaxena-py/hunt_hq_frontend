"use client";

import { useRouter } from "next/navigation";
import { useEffect } from "react";

/** Refreshes the page every few seconds while `active` is true (for at most `maxMs`, if given). */
export function AutoRefresh({ active, intervalMs = 3000, maxMs }: { active: boolean; intervalMs?: number; maxMs?: number }) {
  const router = useRouter();
  useEffect(() => {
    if (!active) return;
    const id = setInterval(() => router.refresh(), intervalMs);
    const stop = maxMs ? setTimeout(() => clearInterval(id), maxMs) : undefined;
    return () => {
      clearInterval(id);
      clearTimeout(stop);
    };
  }, [active, intervalMs, maxMs, router]);
  return null;
}
