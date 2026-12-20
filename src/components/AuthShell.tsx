import { ArrowLeft, FileCheck2, Send, Sunrise } from "lucide-react";
import type { CSSProperties, ReactNode } from "react";

import { site } from "@/lib/site";

import { DeskIllustration } from "./illustrations";
import { EXTENSION } from "@/lib/features";

const points = [
  { icon: Sunrise, title: "Fresh every 4 hours", text: "LinkedIn, Indeed, Glassdoor, Naukri and Workday, gathered while you sleep." },
  { icon: FileCheck2, title: "Applications prepared", text: "Forms filled from your profile, cover letters drafted." },
  EXTENSION
    ? { icon: Send, title: "One tap to apply", text: "Review on your phone, approve them all at once." }
    : { icon: Send, title: "Apply in minutes", text: "Answers ready to copy into each form, so you only review." },
];

/** Split layout for the sign-in and sign-up pages: illustration panel beside the form, centered in the window. */
export function AuthShell({ title, subtitle, children }: { title: ReactNode; subtitle: string; children: ReactNode }) {
  return (
    <div className="flex min-h-[calc(100dvh-12rem)] items-center py-2">
      <div className="mx-auto grid w-full max-w-6xl overflow-hidden rounded-[32px] border border-neutral-200/80 bg-white/70 shadow-[0_30px_60px_-30px_rgb(31_28_25/0.35)] backdrop-blur md:min-h-[600px] md:grid-cols-[1.1fr_1fr] dark:border-neutral-800 dark:bg-neutral-900/70">
        <div className="relative hidden flex-col gap-6 overflow-hidden bg-gradient-to-br from-amber-50 via-neutral-50 to-emerald-50 p-10 md:flex dark:from-neutral-900 dark:via-neutral-900 dark:to-neutral-950">
          <div className="paper-dots pointer-events-none absolute inset-0 opacity-70" />
          <p className="anim-rise relative font-display text-4xl leading-tight text-neutral-800 dark:text-neutral-100">
            Wake up to jobs <em>already lined up.</em>
          </p>
          <div className="anim-fade relative mx-auto w-full max-w-sm flex-1" style={{ "--i": 2 } as CSSProperties}>
            <DeskIllustration />
          </div>
          <ul className="relative grid gap-4 lg:grid-cols-3">
            {points.map(({ icon: Icon, title: t, text }, i) => (
              <li key={t} className="anim-rise" style={{ "--i": 3 + i } as CSSProperties}>
                <span className="grid size-9 place-items-center rounded-xl bg-white/80 text-neutral-700 shadow-sm ring-1 ring-neutral-200 dark:bg-neutral-800 dark:text-neutral-200 dark:ring-neutral-700">
                  <Icon className="size-4" aria-hidden />
                </span>
                <p className="mt-2 text-sm font-medium text-neutral-800 dark:text-neutral-100">{t}</p>
                <p className="mt-0.5 text-xs leading-relaxed text-neutral-500">{text}</p>
              </li>
            ))}
          </ul>
        </div>
        <div className="flex flex-col justify-center p-7 sm:p-12">
          <div className="mx-auto w-full max-w-sm">
            <a
              href={site.homeUrl}
              className="anim-fade group mb-6 inline-flex items-center gap-1.5 text-xs text-neutral-500 hover:text-neutral-900 dark:hover:text-neutral-100"
            >
              <ArrowLeft className="size-3.5 transition-transform group-hover:-translate-x-0.5" aria-hidden />
              hunthq.tech
            </a>
            <h1 className="anim-rise text-5xl text-neutral-900 dark:text-neutral-50">{title}</h1>
            <p className="anim-rise mt-2 text-sm text-neutral-500" style={{ "--i": 1 } as CSSProperties}>
              {subtitle}
            </p>
            <div className="anim-rise mt-8" style={{ "--i": 2 } as CSSProperties}>
              {children}
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
