"use client";

import {
  motion,
  useMotionValue,
  useMotionValueEvent,
  useReducedMotion,
  useScroll,
  useTransform,
  type MotionValue,
} from "motion/react";
import { useRef, useState, useSyncExternalStore, type ReactNode } from "react";

/*
 * Scroll-driven helpers for the landing page: everything here follows the
 * scroll position (forward and backward) instead of playing once.
 */

export const ease = [0.2, 0.7, 0.2, 1] as const;

/** The landing page's content width: the whole window, up to a very wide screen. */
export const frame = "mx-auto w-full max-w-[1680px] px-4 sm:px-6 lg:px-12 xl:px-20";

/** A whole step (0..steps-1) from a 0..1 progress value, as React state. */
export function useStep(progress: MotionValue<number>, steps: number) {
  const at = (v: number) => Math.max(0, Math.min(steps - 1, Math.floor(v * steps)));
  const [step, setStep] = useState(() => at(progress.get()));
  useMotionValueEvent(progress, "change", (v) => {
    const s = at(v);
    setStep((prev) => (prev === s ? prev : s));
  });
  return step;
}

/** A progress value that stays at 1 when the visitor prefers reduced motion. */
export function useScrubbed(progress: MotionValue<number>) {
  const reduce = useReducedMotion();
  const done = useMotionValue(1);
  return reduce ? done : progress;
}

const subscribeWide = (cb: () => void) => {
  const mq = window.matchMedia("(min-width: 1024px)");
  mq.addEventListener("change", cb);
  return () => mq.removeEventListener("change", cb);
};

/** Whether the viewport is wide enough for pinned layouts (lg and up). */
export function useWide() {
  return useSyncExternalStore(
    subscribeWide,
    () => window.matchMedia("(min-width: 1024px)").matches,
    () => true,
  );
}

/** Words that light up one by one as `progress` goes from 0 to 1. */
export function ScrubWords({ text, progress, from = 0, to = 1, className = "" }: { text: string; progress: MotionValue<number>; from?: number; to?: number; className?: string }) {
  const words = text.split(" ");
  return (
    <span className={className}>
      <span className="sr-only">{text}</span>
      <span aria-hidden>
        {words.map((w, i) => (
          <Word key={i} progress={progress} start={from + ((to - from) * i) / words.length} end={from + ((to - from) * (i + 1)) / words.length}>
            {w}
          </Word>
        ))}
      </span>
    </span>
  );
}

function Word({ progress, start, end, children }: { progress: MotionValue<number>; start: number; end: number; children: ReactNode }) {
  const opacity = useTransform(progress, [start, end], [0.14, 1]);
  const y = useTransform(progress, [start, end], ["0.25em", "0em"]);
  const blur = useTransform(progress, [start, end], ["blur(6px)", "blur(0px)"]);
  return (
    <>
      <motion.span style={{ opacity, y, filter: blur }} className="inline-block">
        {children}
      </motion.span>{" "}
    </>
  );
}

/** Section heading whose words light up as it scrolls into view. */
export function SectionHead({
  eyebrow,
  title,
  accent,
  text,
  size = "lg",
}: {
  eyebrow: string;
  title: string;
  accent?: string;
  text?: string;
  size?: "lg" | "sm";
}) {
  const ref = useRef<HTMLDivElement>(null);
  const { scrollYProgress } = useScroll({ target: ref, offset: ["start 92%", "start 38%"] });
  const p = useScrubbed(scrollYProgress);
  const eyebrowX = useTransform(p, [0, 0.4], [-24, 0]);
  const eyebrowO = useTransform(p, [0, 0.4], [0, 1]);
  const textO = useTransform(p, [0.6, 1], [0, 1]);
  const textY = useTransform(p, [0.6, 1], [14, 0]);
  return (
    <div ref={ref} className="mx-auto max-w-3xl text-center">
      <motion.p style={{ x: eyebrowX, opacity: eyebrowO }} className="text-xs font-medium tracking-[0.22em] text-amber-700 uppercase dark:text-amber-400">
        {eyebrow}
      </motion.p>
      <h2
        className={`mt-3 font-display leading-[1.02] text-neutral-900 dark:text-neutral-50 ${
          size === "sm" ? "text-[clamp(2rem,4vw,2.9rem)]" : "text-[clamp(2.4rem,4.6vw,4.4rem)]"
        }`}
      >
        <ScrubWords text={title} progress={p} from={0.05} to={accent ? 0.5 : 0.9} />
        {accent && <ScrubWords text={accent} progress={p} from={0.45} to={0.95} className="text-neutral-500 italic dark:text-neutral-400" />}
      </h2>
      {text && (
        <motion.p style={{ opacity: textO, y: textY }} className="mt-4 text-base leading-relaxed text-neutral-600 dark:text-neutral-300">
          {text}
        </motion.p>
      )}
    </div>
  );
}
