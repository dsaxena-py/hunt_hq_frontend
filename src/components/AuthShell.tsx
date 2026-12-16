import type { CSSProperties, ReactNode } from "react";

import { DeskIllustration } from "./illustrations";

/** Split layout for the sign-in and sign-up pages: illustration panel beside the form. */
export function AuthShell({ title, subtitle, children }: { title: ReactNode; subtitle: string; children: ReactNode }) {
  return (
    <div className="mx-auto grid max-w-4xl overflow-hidden rounded-[32px] border border-neutral-200/80 bg-white/70 shadow-[0_30px_60px_-30px_rgb(31_28_25/0.35)] backdrop-blur md:grid-cols-[1.05fr_1fr] dark:border-neutral-800 dark:bg-neutral-900/70">
      <div className="relative hidden flex-col justify-between overflow-hidden bg-gradient-to-br from-amber-50 via-neutral-50 to-emerald-50 p-9 md:flex dark:from-neutral-900 dark:via-neutral-900 dark:to-neutral-950">
        <div className="paper-dots pointer-events-none absolute inset-0 opacity-70" />
        <p className="anim-rise relative font-display text-3xl leading-tight text-neutral-800 dark:text-neutral-100">
          Wake up to jobs <em>already lined up.</em>
        </p>
        <div className="anim-fade relative -mx-4" style={{ "--i": 2 } as CSSProperties}>
          <DeskIllustration />
        </div>
        <p className="anim-rise relative text-sm text-neutral-500" style={{ "--i": 3 } as CSSProperties}>
          Fresh roles every morning at 8:45, applications prepared, one tap to send.
        </p>
      </div>
      <div className="p-7 sm:p-10">
        <h1 className="anim-rise text-4xl text-neutral-900 dark:text-neutral-50">{title}</h1>
        <p className="anim-rise mt-1.5 text-sm text-neutral-500" style={{ "--i": 1 } as CSSProperties}>
          {subtitle}
        </p>
        <div className="anim-rise mt-7" style={{ "--i": 2 } as CSSProperties}>
          {children}
        </div>
      </div>
    </div>
  );
}
