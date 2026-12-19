"use client";

import { motion, useScroll, useSpring } from "motion/react";
import { useRef, type CSSProperties, type ComponentType, type ReactNode, type SVGProps } from "react";

import { MorningIllustration, PlaneIllustration, ProfileIllustration } from "@/components/illustrations";

const ease = [0.2, 0.7, 0.2, 1] as const;

const sources = [
  "LinkedIn",
  "Indeed",
  "Glassdoor",
  "Monster",
  "Workday",
  "Greenhouse",
  "Lever",
  "Ashby",
  "Company career pages",
];

/** An endless strip of where jobs come from. Pauses under the pointer. */
export function SourceMarquee() {
  const row = (hidden: boolean) => (
    <ul aria-hidden={hidden} className="flex shrink-0 items-center gap-10 pr-10">
      {sources.map((s) => (
        <li key={s} className="flex items-center gap-10 font-display text-2xl whitespace-nowrap text-neutral-500 sm:text-3xl dark:text-neutral-400">
          {s}
          <svg viewBox="-8 -8 16 16" className="size-3 text-amber-400" aria-hidden>
            <path d="M0 -7 L1.8 -1.8 L7 0 L1.8 1.8 L0 7 L-1.8 1.8 L-7 0 L-1.8 -1.8 Z" fill="currentColor" />
          </svg>
        </li>
      ))}
    </ul>
  );
  return (
    <section aria-label="Where jobs come from" className="relative py-10">
      <p className="mb-6 text-center text-xs font-medium tracking-[0.22em] text-neutral-400 uppercase">
        Gathered for you every morning from
      </p>
      <div className="marquee group flex overflow-hidden [mask-image:linear-gradient(90deg,transparent,black_12%,black_88%,transparent)]">
        <div className="marquee-track flex group-hover:[animation-play-state:paused]">
          {row(false)}
          {row(true)}
        </div>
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
    text: "Upload your resume once. Claude reads it into your profile, and you pick the roles, places, salary and work style you want.",
    points: ["Resume read in seconds", "Remote, hybrid or on-site", "Your target salary range"],
    Art: ProfileIllustration,
  },
  {
    n: "02",
    title: "Wake up to a fresh board",
    text: "Every morning at 8:45 new matching roles are waiting, duplicates merged, each with the best place to apply. Check your resume against any of them in one click.",
    points: ["Every source merged into one posting", "A fit score in one click", "Missing skills, quoted from the posting"],
    Art: MorningIllustration,
  },
  {
    n: "03",
    title: "Approve, and it applies",
    text: "Applications are prepared from your profile with a cover letter. Approve them all at once and the extension fills in the forms in your own browser.",
    points: ["Greenhouse, Lever and Ashby", "Tailored resume attached", "Nothing goes out without your OK"],
    Art: PlaneIllustration,
  },
];

export function HowItWorks() {
  const ref = useRef<HTMLDivElement>(null);
  const { scrollYProgress } = useScroll({ target: ref, offset: ["start 70%", "end 60%"] });
  const line = useSpring(scrollYProgress, { stiffness: 90, damping: 24 });

  return (
    <section id="how" className="relative mx-auto max-w-6xl scroll-mt-24 px-4 py-24 sm:px-6">
      <SectionHead eyebrow="How it works" title={<>Three steps, then it <em>runs every morning.</em></>} />
      <div ref={ref} className="relative mt-16">
        <div aria-hidden className="absolute top-0 bottom-0 left-5 w-px bg-neutral-200 md:left-1/2 dark:bg-neutral-800">
          <motion.div style={{ scaleY: line }} className="absolute inset-0 origin-top bg-gradient-to-b from-amber-400 to-emerald-500" />
        </div>
        <ol className="space-y-20 md:space-y-28">
          {steps.map((s, i) => (
            <StepRow key={s.n} step={s} flip={i % 2 === 1} />
          ))}
        </ol>
      </div>
    </section>
  );
}

function StepRow({ step: s, flip }: { step: Step; flip: boolean }) {
  return (
    <li className="relative grid items-center gap-8 pl-14 md:grid-cols-2 md:gap-16 md:pl-0">
      <motion.span
        aria-hidden
        initial={{ scale: 0, rotate: -90 }}
        whileInView={{ scale: 1, rotate: 0 }}
        viewport={{ once: true, margin: "-30% 0px" }}
        transition={{ type: "spring", stiffness: 260, damping: 18 }}
        className="absolute top-1 left-0 grid size-10 place-items-center rounded-full border border-neutral-200 bg-neutral-50 font-mono text-xs text-neutral-600 shadow-sm md:top-1/2 md:left-1/2 md:-translate-x-1/2 md:-translate-y-1/2 dark:border-neutral-700 dark:bg-neutral-900 dark:text-neutral-300"
      >
        {s.n}
      </motion.span>
      <motion.div
        initial={{ opacity: 0, x: flip ? 60 : -60 }}
        whileInView={{ opacity: 1, x: 0 }}
        viewport={{ once: true, margin: "-20% 0px" }}
        transition={{ duration: 0.8, ease }}
        className={flip ? "md:order-2 md:pl-12" : "md:pr-12 md:text-right"}
      >
        <h3 className="font-display text-4xl leading-tight text-neutral-900 dark:text-neutral-50">{s.title}</h3>
        <p className="mt-3 text-base leading-relaxed text-neutral-600 dark:text-neutral-300">{s.text}</p>
        <ul className={`mt-5 flex flex-wrap gap-2 ${flip ? "" : "md:justify-end"}`}>
          {s.points.map((p, k) => (
            <motion.li
              key={p}
              initial={{ opacity: 0, y: 10 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true }}
              transition={{ delay: 0.3 + k * 0.08, duration: 0.5, ease }}
              className="rounded-full border border-neutral-200 bg-white/70 px-3 py-1 text-xs text-neutral-600 dark:border-neutral-800 dark:bg-neutral-900/60 dark:text-neutral-300"
            >
              {p}
            </motion.li>
          ))}
        </ul>
      </motion.div>
      <motion.div
        initial={{ opacity: 0, x: flip ? -60 : 60, rotate: flip ? -3 : 3 }}
        whileInView={{ opacity: 1, x: 0, rotate: 0 }}
        viewport={{ once: true, margin: "-20% 0px" }}
        transition={{ duration: 0.9, ease, delay: 0.1 }}
        className={`rounded-[28px] border border-neutral-200/80 bg-gradient-to-br from-white to-amber-50/60 p-6 shadow-[0_30px_60px_-34px_rgb(31_28_25/0.4)] dark:border-neutral-800 dark:from-neutral-900 dark:to-neutral-900 ${flip ? "md:order-1 md:mr-12" : "md:ml-12"}`}
      >
        <s.Art className="w-full" />
      </motion.div>
    </li>
  );
}

export function SectionHead({ eyebrow, title, text, size = "lg" }: { eyebrow: string; title: ReactNode; text?: string; size?: "lg" | "sm" }) {
  return (
    <div className="mx-auto max-w-2xl text-center">
      <motion.p
        initial={{ opacity: 0, y: 10 }}
        whileInView={{ opacity: 1, y: 0 }}
        viewport={{ once: true }}
        transition={{ duration: 0.6, ease }}
        className="text-xs font-medium tracking-[0.22em] text-amber-700 uppercase dark:text-amber-400"
      >
        {eyebrow}
      </motion.p>
      <motion.h2
        initial={{ opacity: 0, y: 24, filter: "blur(6px)" }}
        whileInView={{ opacity: 1, y: 0, filter: "blur(0px)" }}
        viewport={{ once: true }}
        transition={{ duration: 0.8, ease, delay: 0.05 }}
        className={`mt-3 font-display leading-[1.02] ${size === "sm" ? "text-[clamp(2rem,4vw,2.9rem)]" : "text-[clamp(2.4rem,5vw,3.6rem)]"} text-neutral-900 dark:text-neutral-50 [&_em]:text-neutral-500 dark:[&_em]:text-neutral-400`}
      >
        {title}
      </motion.h2>
      {text && (
        <motion.p
          initial={{ opacity: 0, y: 10 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true }}
          transition={{ duration: 0.6, ease, delay: 0.15 }}
          className="mt-4 text-base leading-relaxed text-neutral-600 dark:text-neutral-300"
          style={{ "--i": 0 } as CSSProperties}
        >
          {text}
        </motion.p>
      )}
    </div>
  );
}
