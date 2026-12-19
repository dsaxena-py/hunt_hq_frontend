import { ArrowLeft } from "lucide-react";
import Link from "next/link";
import { Suspense, ViewTransition, type CSSProperties, type ReactNode } from "react";

import { EmptyIllustration } from "./illustrations";
import { LogoImage } from "./LogoImage";

type Tone = "neutral" | "green" | "blue" | "amber" | "ink";

const tones: Record<Tone, string> = {
  neutral: "bg-neutral-100 text-neutral-700 ring-neutral-900/5 dark:bg-neutral-800 dark:text-neutral-300 dark:ring-white/5",
  green: "bg-emerald-50 text-emerald-700 ring-emerald-700/15 dark:bg-emerald-950 dark:text-emerald-300 dark:ring-emerald-300/15",
  blue: "bg-sky-50 text-sky-700 ring-sky-700/15 dark:bg-sky-950 dark:text-sky-300 dark:ring-sky-300/15",
  amber: "bg-amber-50 text-amber-800 ring-amber-700/15 dark:bg-amber-950 dark:text-amber-300 dark:ring-amber-300/15",
  ink: "bg-neutral-900 text-neutral-50 ring-neutral-900 dark:bg-neutral-100 dark:text-neutral-900 dark:ring-neutral-100",
};

const dots: Record<Tone, string> = {
  neutral: "bg-neutral-400",
  green: "bg-emerald-500",
  blue: "bg-sky-500",
  amber: "bg-amber-500",
  ink: "bg-amber-300",
};

export function Badge({
  children,
  tone = "neutral",
  dot,
  pulse,
  icon,
}: {
  children: ReactNode;
  tone?: Tone;
  /** Show a coloured dot before the text. */
  dot?: boolean;
  /** Make the dot pulse (for things in progress). */
  pulse?: boolean;
  icon?: ReactNode;
}) {
  return (
    <span
      className={`inline-flex items-center gap-1.5 rounded-full px-2.5 py-0.5 text-xs font-medium whitespace-nowrap ring-1 ring-inset ${tones[tone]}`}
    >
      {(dot || pulse) && (
        <span className={`size-1.5 rounded-full ${dots[tone]} ${pulse ? "pulse-dot text-current" : ""}`} />
      )}
      {icon}
      {children}
    </span>
  );
}

export function ErrorBox({ title = "Something went wrong", message }: { title?: string; message: string }) {
  return (
    <div
      role="alert"
      className="anim-rise flex gap-3 rounded-2xl border border-red-200 bg-red-50/80 p-4 text-sm dark:border-red-900 dark:bg-red-950/60"
    >
      <span className="mt-0.5 grid size-6 shrink-0 place-items-center rounded-full bg-red-100 font-display text-red-700 dark:bg-red-900 dark:text-red-200">
        !
      </span>
      <div>
        <p className="font-medium text-red-800 dark:text-red-200">{title}</p>
        <p className="mt-1 text-red-700 dark:text-red-300">{message}</p>
      </div>
    </div>
  );
}

export function Card({
  id,
  children,
  className = "",
  interactive,
  style,
}: {
  id?: string;
  children: ReactNode;
  className?: string;
  /** Lift on hover (for clickable cards). */
  interactive?: boolean;
  style?: CSSProperties;
}) {
  return (
    <div
      id={id}
      style={style}
      className={`rounded-2xl border border-neutral-200/80 bg-white/80 p-5 shadow-[0_1px_2px_rgb(31_28_25/0.04),0_8px_24px_-16px_rgb(31_28_25/0.12)] backdrop-blur-sm dark:border-neutral-800 dark:bg-neutral-900/70 ${interactive ? "lift hover:border-neutral-300 dark:hover:border-neutral-700" : ""} ${className}`}
    >
      {children}
    </div>
  );
}

export function SkeletonList({ rows = 4 }: { rows?: number }) {
  return (
    <div className="space-y-3" aria-busy="true" aria-label="Loading">
      {Array.from({ length: rows }, (_, n) => (
        <div
          key={n}
          className="anim-fade flex gap-4 rounded-2xl border border-neutral-200/70 p-5 dark:border-neutral-800"
          style={{ "--i": n } as CSSProperties}
        >
          <div className="shimmer size-11 shrink-0 rounded-xl" />
          <div className="flex-1 space-y-2.5 pt-1">
            <div className="shimmer h-3.5 w-2/3 rounded-full" />
            <div className="shimmer h-3 w-1/3 rounded-full" />
            <div className="flex gap-2 pt-1">
              <div className="shimmer h-5 w-24 rounded-full" />
              <div className="shimmer h-5 w-16 rounded-full" />
            </div>
          </div>
        </div>
      ))}
    </div>
  );
}

export const inputClass =
  "h-11 w-full rounded-xl border border-neutral-300/80 bg-white/90 px-3.5 text-sm text-neutral-900 shadow-[inset_0_1px_2px_rgb(31_28_25/0.04)] outline-none transition placeholder:text-neutral-400 hover:border-neutral-400 focus:border-neutral-800 focus:ring-4 focus:ring-neutral-900/5 aria-invalid:border-red-400 disabled:opacity-60 dark:border-neutral-700 dark:bg-neutral-950/60 dark:text-neutral-100 dark:hover:border-neutral-600 dark:focus:border-neutral-300 dark:focus:ring-white/5 dark:scheme-dark";

/** inputClass for multi-line text. */
export const textareaClass = inputClass.replace("h-11", "min-h-28") + " py-2.5 leading-relaxed";

/** Button styles, shared by links and buttons. */
export const buttonClass = {
  primary:
    "press inline-flex h-10 items-center justify-center gap-2 rounded-full bg-neutral-900 px-4 text-sm font-medium text-neutral-50 shadow-[0_1px_2px_rgb(0_0_0/0.1),0_6px_16px_-8px_rgb(31_28_25/0.5)] hover:bg-neutral-800 disabled:cursor-wait disabled:opacity-60 dark:bg-neutral-100 dark:text-neutral-900 dark:hover:bg-white",
  secondary:
    "press inline-flex h-10 items-center justify-center gap-2 rounded-full border border-neutral-300 bg-white/80 px-4 text-sm font-medium text-neutral-800 hover:border-neutral-400 hover:bg-white disabled:cursor-wait disabled:opacity-60 dark:border-neutral-700 dark:bg-neutral-900/80 dark:text-neutral-100 dark:hover:border-neutral-600 dark:hover:bg-neutral-900",
  ghost:
    "press inline-flex h-10 items-center justify-center gap-2 rounded-full px-3.5 text-sm font-medium text-neutral-600 hover:bg-neutral-900/5 hover:text-neutral-900 disabled:cursor-wait disabled:opacity-60 dark:text-neutral-400 dark:hover:bg-white/5 dark:hover:text-white",
  danger:
    "press inline-flex h-10 items-center justify-center gap-2 rounded-full px-3.5 text-sm font-medium text-red-700 hover:bg-red-50 disabled:cursor-wait disabled:opacity-60 dark:text-red-300 dark:hover:bg-red-950",
};

/** Round, icon-only ghost button. Its own class list, because padding added on top of `buttonClass.ghost` loses to `px-3.5`. */
export const iconButtonClass =
  "press inline-flex size-9 shrink-0 items-center justify-center rounded-full text-neutral-600 hover:bg-neutral-900/5 hover:text-neutral-900 disabled:cursor-wait disabled:opacity-60 dark:text-neutral-400 dark:hover:bg-white/5 dark:hover:text-white";

/** The big header at the top of each section, with an illustration. */
export function PageHero({
  eyebrow,
  title,
  children,
  illustration,
  actions,
}: {
  eyebrow?: string;
  title: ReactNode;
  children?: ReactNode;
  illustration?: ReactNode;
  actions?: ReactNode;
}) {
  return (
    <section className="relative overflow-hidden rounded-[28px] border border-neutral-200/80 bg-gradient-to-br from-white via-neutral-50 to-neutral-100/80 px-6 py-7 sm:px-9 sm:py-9 dark:border-neutral-800 dark:from-neutral-900 dark:via-neutral-900 dark:to-neutral-950">
      <div className="paper-dots pointer-events-none absolute inset-0 opacity-60" />
      <div className="relative grid items-center gap-6 sm:grid-cols-[1fr_auto]">
        <div className="max-w-md">
          {eyebrow && (
            <p className="anim-rise text-xs font-medium tracking-[0.18em] text-neutral-500 uppercase">{eyebrow}</p>
          )}
          <h1 className="anim-rise mt-2 text-4xl leading-[1.05] text-neutral-900 sm:text-5xl dark:text-neutral-50" style={{ "--i": 1 } as CSSProperties}>
            {title}
          </h1>
          {children && (
            <div className="anim-rise mt-3 text-[15px] leading-relaxed text-neutral-600 dark:text-neutral-400" style={{ "--i": 2 } as CSSProperties}>
              {children}
            </div>
          )}
          {actions && (
            <div className="anim-rise mt-5 flex flex-wrap items-start gap-2" style={{ "--i": 3 } as CSSProperties}>
              {actions}
            </div>
          )}
        </div>
        {illustration && (
          <div className="anim-fade -my-4 hidden w-64 shrink-0 sm:block lg:w-80 2xl:w-96" style={{ "--i": 2 } as CSSProperties}>
            {illustration}
          </div>
        )}
      </div>
    </section>
  );
}

export function EmptyState({
  title,
  children,
  illustration,
}: {
  title: string;
  children?: ReactNode;
  illustration?: ReactNode;
}) {
  return (
    <div className="anim-rise flex flex-col items-center rounded-3xl border border-dashed border-neutral-300 bg-white/40 px-6 py-10 text-center dark:border-neutral-700 dark:bg-neutral-900/30">
      <div className="w-44">{illustration ?? <EmptyIllustration />}</div>
      <p className="mt-2 font-display text-2xl text-neutral-900 dark:text-neutral-100">{title}</p>
      {children && <div className="mt-1 max-w-sm text-sm text-neutral-500">{children}</div>}
    </div>
  );
}

/** A section heading with an optional count. */
export function SectionTitle({ children, count, hint }: { children: ReactNode; count?: number; hint?: ReactNode }) {
  return (
    <div className="space-y-0.5">
      <h2 className="flex items-baseline gap-2 font-display text-2xl text-neutral-900 dark:text-neutral-100">
        {children}
        {count !== undefined && (
          <span className="font-sans text-sm font-medium text-neutral-400 tabular-nums">{count}</span>
        )}
      </h2>
      {hint && <p className="text-sm text-neutral-500">{hint}</p>}
    </div>
  );
}

/** A company initial, or its logo, in a soft tile. */
export function Monogram({ name, logo, size = "md" }: { name: string; logo?: string; size?: "sm" | "md" | "lg" }) {
  const palette = [
    "bg-emerald-100 text-emerald-800 dark:bg-emerald-900 dark:text-emerald-200",
    "bg-amber-100 text-amber-800 dark:bg-amber-900 dark:text-amber-200",
    "bg-sky-100 text-sky-800 dark:bg-sky-900 dark:text-sky-200",
    "bg-neutral-200 text-neutral-800 dark:bg-neutral-800 dark:text-neutral-200",
  ];
  let h = 0;
  for (const ch of name) h = (h * 31 + ch.charCodeAt(0)) >>> 0;
  const box =
    size === "lg" ? "size-14 rounded-2xl text-2xl" : size === "sm" ? "size-8 rounded-lg text-base" : "size-11 rounded-xl text-lg";
  const initial = (
    <span className={`${box} grid shrink-0 place-items-center font-display ${palette[h % palette.length]}`}>
      {(name.trim()[0] ?? "?").toUpperCase()}
    </span>
  );
  if (!logo) return initial;
  return (
    <LogoImage
      src={logo}
      fallback={initial}
      className={`${box} shrink-0 border border-neutral-200 bg-white object-contain ${size === "sm" ? "p-1" : "p-1.5"} dark:border-neutral-800`}
    />
  );
}

/**
 * Suspense with an animated hand-over: the skeleton slides away and the
 * content rises in.
 */
export function Reveal({ children, fallback }: { children: ReactNode; fallback: ReactNode }) {
  return (
    <Suspense
      fallback={
        <ViewTransition exit="slide-down" default="none">
          <div>{fallback}</div>
        </ViewTransition>
      }
    >
      <ViewTransition enter="slide-up" default="none">
        <div>{children}</div>
      </ViewTransition>
    </Suspense>
  );
}

/**
 * Wraps a page so navigations animate: links tagged nav-forward / nav-back
 * slide, top-level tabs (nav-tab) rise. Put it in each page, not a layout.
 */
export function PageTransition({ children }: { children: ReactNode }) {
  const types = { "nav-forward": "nav-forward", "nav-back": "nav-back", "nav-tab": "nav-tab", default: "none" };
  return (
    <ViewTransition enter={types} exit={types} default="none">
      <div>{children}</div>
    </ViewTransition>
  );
}

/** "← Back" link that slides the page back. */
export function BackLink({ href, children }: { href: string; children: ReactNode }) {
  return (
    <Link
      href={href}
      transitionTypes={["nav-back"]}
      className="group inline-flex items-center gap-1.5 text-sm text-neutral-500 hover:text-neutral-900 dark:hover:text-white"
    >
      <ArrowLeft className="size-4 transition-transform group-hover:-translate-x-0.5" strokeWidth={1.8} aria-hidden />
      {children}
    </Link>
  );
}
