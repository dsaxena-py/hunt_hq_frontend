"use client";

import { motion, useReducedMotion, useScroll, useSpring, useTransform, type MotionValue } from "motion/react";
import { useLayoutEffect, useRef, useState, type ComponentType, type Ref, type SVGProps } from "react";

import { MorningIllustration, PlaneIllustration, ProfileIllustration } from "@/components/illustrations";

import { SectionHead, frame, useScrubbed, useWide } from "./scroll";
import { EXTENSION } from "@/lib/features";

const sources = [
  "LinkedIn",
  "Indeed",
  "Glassdoor",
  "Naukri",
  "Monster",
  "Workday",
  "Greenhouse",
  "Lever",
  "Ashby",
  "Company career pages",
];

function SourceRow({ rowRef, hidden, tone }: { rowRef?: Ref<HTMLUListElement>; hidden: boolean; tone: string }) {
  return (
    <ul ref={rowRef} aria-hidden={hidden} className="flex shrink-0 items-center gap-10 pr-10">
      {sources.map((s) => (
        <li key={s} className={`flex items-center gap-10 font-display text-2xl whitespace-nowrap sm:text-3xl ${tone}`}>
          {s}
          <svg viewBox="-8 -8 16 16" className="size-3 text-amber-400" aria-hidden>
            <path d="M0 -7 L1.8 -1.8 L7 0 L1.8 1.8 L0 7 L-1.8 1.8 L-7 0 L-1.8 -1.8 Z" fill="currentColor" />
          </svg>
        </li>
      ))}
    </ul>
  );
}

/** Two strips of where jobs come from, moved by the scroll in opposite directions. */
export function SourceMarquee() {
  const reduce = useReducedMotion();
  const { scrollY } = useScroll();
  const smooth = useSpring(scrollY, { stiffness: 200, damping: 40, mass: 0.4 });
  const one = useRef<HTMLUListElement>(null);
  const [width, setWidth] = useState(0);

  useLayoutEffect(() => {
    const el = one.current;
    if (!el) return;
    const measure = () => setWidth(el.offsetWidth);
    measure();
    const ro = new ResizeObserver(measure);
    ro.observe(el);
    return () => ro.disconnect();
  }, []);

  // Wrap into [-width, 0): the strip holds three copies, so it never runs out.
  const wrap = (v: number) => (width ? -(((v % width) + width) % width) : 0);
  const left = useTransform(smooth, (v) => (reduce ? 0 : wrap(v * 0.6)));
  const right = useTransform(smooth, (v) => (reduce ? -width / 2 : wrap(-v * 0.6 - width / 2)));

  const mask = "[mask-image:linear-gradient(90deg,transparent,black_12%,black_88%,transparent)]";
  const front = "text-neutral-500 dark:text-neutral-400";
  const back = "text-neutral-300 italic dark:text-neutral-600";

  return (
    <section aria-label="Where jobs come from" className="relative py-12">
      <p className="mb-6 text-center text-xs font-medium tracking-[0.22em] text-neutral-400 uppercase">
        Gathered for you every 4 hours from
      </p>
      <div className={`flex overflow-x-clip ${mask}`}>
        <motion.div style={{ x: left }} className="flex">
          <SourceRow rowRef={one} hidden={false} tone={front} />
          <SourceRow hidden tone={front} />
          <SourceRow hidden tone={front} />
        </motion.div>
      </div>
      <div aria-hidden className={`mt-3 flex overflow-x-clip ${mask}`}>
        <motion.div style={{ x: right }} className="flex">
          <SourceRow hidden tone={back} />
          <SourceRow hidden tone={back} />
          <SourceRow hidden tone={back} />
        </motion.div>
      </div>
    </section>
  );
}

type Step = {
  n: string;
  title: string;
  text: string;
  points: string[];
  Art: ComponentType<SVGProps<SVGSVGElement>>;
};

const steps: Step[] = [
  {
    n: "01",
    title: "Tell it what you're after",
    text: "Upload your resume once. The AI reads it into your profile, and you pick the roles, places, salary and work style you want.",
    points: ["Resume read in seconds", "Remote, hybrid or on-site", "Your target salary range"],
    Art: ProfileIllustration,
  },
  {
    n: "02",
    title: "Wake up to a fresh board",
    text: "Every 4 hours new matching roles land on your board, duplicates merged, each with the best place to apply. Check your resume against any of them in one click.",
    points: ["Every source merged into one posting", "A fit score in one click", "Missing skills, quoted from the posting"],
    Art: MorningIllustration,
  },
  {
    n: "03",
    ...(EXTENSION
      ? {
          title: "Approve, and it applies",
          text: "Applications are prepared from your profile with a cover letter. Approve them all at once and the extension fills in the forms in your own browser.",
          points: ["Greenhouse, Lever and Ashby", "Tailored resume attached", "Nothing goes out without your OK"],
        }
      : {
          title: "Review, then apply",
          text: "Answers are drafted from your profile with a cover letter. Review them, then open the form and apply in minutes.",
          points: ["Greenhouse, Lever and Ashby", "Your answer bank reused", "You send every application"],
        }),
    Art: PlaneIllustration,
  },
];

function Head() {
  return <SectionHead size="sm" eyebrow="How it works" title="Three steps, then it" accent="runs all day." />;
}

export function HowItWorks() {
  const reduce = useReducedMotion();
  const wide = useWide();
  return wide && !reduce ? <PinnedSteps /> : <StepList />;
}

/* Desktop: the section pins and the scroll swaps the steps. */
function PinnedSteps() {
  const ref = useRef<HTMLElement>(null);
  const { scrollYProgress } = useScroll({ target: ref, offset: ["start start", "end end"] });
  const p = useSpring(scrollYProgress, { stiffness: 140, damping: 30, mass: 0.35 });

  return (
    <section id="how" ref={ref} className="relative h-[360vh]">
      <div className="sticky top-0 flex h-screen flex-col justify-center pt-16">
        <Head />
        <div className={`mt-10 grid grid-cols-[auto_1fr_1fr] items-center gap-12 xl:gap-20 ${frame}`}>
          <Rail p={p} />
          <div className="grid [&>*]:[grid-area:1/1]">
            {steps.map((s, i) => (
              <StepText key={s.n} step={s} i={i} p={p} />
            ))}
          </div>
          <div className="grid [&>*]:[grid-area:1/1]">
            {steps.map((s, i) => (
              <StepArt key={s.n} step={s} i={i} p={p} />
            ))}
          </div>
        </div>
      </div>
    </section>
  );
}

/** Input range for step i: in around i/3, out around (i+1)/3. The first starts shown and the last stays. */
function windowFor(i: number) {
  const a = i / 3;
  const b = (i + 1) / 3;
  return [i === 0 ? -1 : a - 0.06, i === 0 ? 0 : a + 0.04, i === 2 ? 2 : b - 0.04, i === 2 ? 3 : b + 0.06];
}

function Rail({ p }: { p: MotionValue<number> }) {
  return (
    <div aria-hidden className="relative flex h-[min(360px,44vh)] flex-col items-center justify-between">
      <div className="absolute inset-y-4 left-1/2 w-px -translate-x-1/2 bg-neutral-200 dark:bg-neutral-800">
        <motion.div style={{ scaleY: p }} className="absolute inset-0 origin-top bg-gradient-to-b from-amber-400 to-emerald-500" />
      </div>
      {steps.map((s, i) => (
        <RailDot key={s.n} n={s.n} i={i} p={p} />
      ))}
    </div>
  );
}

function RailDot({ n, i, p }: { n: string; i: number; p: MotionValue<number> }) {
  const at = i / 3;
  const on = useTransform(p, [at - 0.05, at + 0.02], [i === 0 ? 1 : 0, 1]);
  const scale = useTransform(on, [0, 1], [0.85, 1.1]);
  return (
    <motion.span
      style={{ scale }}
      className="relative grid size-10 place-items-center overflow-hidden rounded-full border border-neutral-300 bg-neutral-50 font-mono text-xs text-neutral-500 shadow-sm dark:border-neutral-700 dark:bg-neutral-900"
    >
      {n}
      <motion.span style={{ opacity: on }} className="absolute inset-0 grid place-items-center bg-neutral-900 text-neutral-50 dark:bg-neutral-100 dark:text-neutral-900">
        {n}
      </motion.span>
    </motion.span>
  );
}

function StepText({ step: s, i, p }: { step: Step; i: number; p: MotionValue<number> }) {
  const w = windowFor(i);
  const opacity = useTransform(p, w, [0, 1, 1, 0]);
  const y = useTransform(p, w, [60, 0, 0, -60]);
  const filter = useTransform(p, w, ["blur(8px)", "blur(0px)", "blur(0px)", "blur(8px)"]);
  return (
    <motion.div style={{ opacity, y, filter }} className="self-center">
      <p className="font-mono text-xs tracking-[0.2em] text-amber-700 dark:text-amber-400">STEP {s.n}</p>
      <h3 className="mt-2 font-display text-[clamp(2.2rem,3.4vw,3.8rem)] leading-[1.02] text-neutral-900 dark:text-neutral-50">{s.title}</h3>
      <p className="mt-4 max-w-xl text-base leading-relaxed text-neutral-600 xl:text-lg dark:text-neutral-300">{s.text}</p>
      <ul className="mt-5 flex flex-wrap gap-2">
        {s.points.map((pt, k) => (
          <Point key={pt} text={pt} p={p} first={i === 0} at={i / 3 + 0.02 + k * 0.025} />
        ))}
      </ul>
    </motion.div>
  );
}

function Point({ text, p, at, first }: { text: string; p: MotionValue<number>; at: number; first: boolean }) {
  const opacity = useTransform(p, [at, at + 0.04], [first ? 1 : 0, 1]);
  const x = useTransform(p, [at, at + 0.04], [first ? 0 : -16, 0]);
  return (
    <motion.li
      style={{ opacity, x }}
      className="rounded-full border border-neutral-200 bg-white/70 px-3 py-1 text-xs text-neutral-600 dark:border-neutral-800 dark:bg-neutral-900/60 dark:text-neutral-300"
    >
      {text}
    </motion.li>
  );
}

function StepArt({ step: s, i, p }: { step: Step; i: number; p: MotionValue<number> }) {
  const w = windowFor(i);
  const opacity = useTransform(p, w, [0, 1, 1, 0]);
  const x = useTransform(p, w, [120, 0, 0, -120]);
  const rotate = useTransform(p, w, [8, 0, 0, -8]);
  const scale = useTransform(p, w, [0.88, 1, 1, 0.88]);
  return (
    <motion.div
      style={{ opacity, x, rotate, scale }}
      className="mx-auto w-full max-w-[min(600px,56vh)] rounded-[28px] border border-neutral-200/80 bg-gradient-to-br from-white to-amber-50/60 p-6 shadow-[0_30px_60px_-34px_rgb(31_28_25/0.4)] dark:border-neutral-800 dark:from-neutral-900 dark:to-neutral-900"
    >
      <s.Art className="w-full" />
    </motion.div>
  );
}

/* Phones and reduced motion: a list, each row slid in by its own scroll. */
function StepList() {
  return (
    <section id="how" className={`relative scroll-mt-24 py-24 ${frame}`}>
      <Head />
      <ol className="mt-14 space-y-16">
        {steps.map((s, i) => (
          <StepRow key={s.n} step={s} flip={i % 2 === 1} />
        ))}
      </ol>
    </section>
  );
}

function StepRow({ step: s, flip }: { step: Step; flip: boolean }) {
  const ref = useRef<HTMLLIElement>(null);
  const { scrollYProgress } = useScroll({ target: ref, offset: ["start 95%", "start 45%"] });
  const p = useScrubbed(scrollYProgress);
  const textX = useTransform(p, [0, 1], [flip ? 16 : -16, 0]);
  const artX = useTransform(p, [0, 1], [flip ? -50 : 50, 0]);
  const rotate = useTransform(p, [0, 1], [flip ? -5 : 5, 0]);
  const opacity = useTransform(p, [0, 0.7], [0, 1]);
  return (
    <li ref={ref} className="grid grid-cols-1 items-center gap-6 md:grid-cols-2 md:gap-14">
      <motion.div style={{ x: textX, opacity }} className={flip ? "md:order-2" : ""}>
        <p className="font-mono text-xs tracking-[0.2em] text-amber-700 dark:text-amber-400">STEP {s.n}</p>
        <h3 className="mt-2 font-display text-4xl leading-tight text-neutral-900 dark:text-neutral-50">{s.title}</h3>
        <p className="mt-3 text-base leading-relaxed text-neutral-600 dark:text-neutral-300">{s.text}</p>
        <ul className="mt-5 flex flex-wrap gap-2">
          {s.points.map((pt) => (
            <li key={pt} className="rounded-full border border-neutral-200 bg-white/70 px-3 py-1 text-xs text-neutral-600 dark:border-neutral-800 dark:bg-neutral-900/60 dark:text-neutral-300">
              {pt}
            </li>
          ))}
        </ul>
      </motion.div>
      <motion.div
        style={{ x: artX, rotate, opacity }}
        className={`rounded-[28px] border border-neutral-200/80 bg-gradient-to-br from-white to-amber-50/60 p-6 shadow-[0_30px_60px_-34px_rgb(31_28_25/0.4)] dark:border-neutral-800 dark:from-neutral-900 dark:to-neutral-900 ${flip ? "md:order-1" : ""}`}
      >
        <s.Art className="w-full" />
      </motion.div>
    </li>
  );
}
