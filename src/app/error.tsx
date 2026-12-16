"use client";

import { RotateCcw } from "lucide-react";

import { EmptyIllustration } from "@/components/illustrations";
import { buttonClass } from "@/components/ui";

export default function Error({ error, reset }: { error: Error & { digest?: string }; reset: () => void }) {
  return (
    <div
      role="alert"
      className="anim-rise mx-auto flex max-w-lg flex-col items-center rounded-3xl border border-neutral-200 bg-white/70 px-6 py-10 text-center backdrop-blur dark:border-neutral-800 dark:bg-neutral-900/60"
    >
      <div className="w-40">
        <EmptyIllustration />
      </div>
      <p className="mt-2 font-display text-3xl text-neutral-900 dark:text-neutral-100">Something went wrong</p>
      <p className="mt-1 text-sm text-red-700 dark:text-red-400">{error.message}</p>
      <button onClick={reset} className={`${buttonClass.secondary} mt-5`}>
        <RotateCcw className="size-4" aria-hidden />
        Try again
      </button>
    </div>
  );
}
