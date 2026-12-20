"use client";

import {
  AnimatePresence,
  motion,
  useMotionValue,
  useMotionValueEvent,
  useReducedMotion,
  useScroll,
  useSpring,
  useTransform,
  type MotionValue,
} from "motion/react";
import { ArrowDown, ArrowRight, Bell, Check, MapPin, Send, ShieldCheck, Sparkles } from "lucide-react";
import { useRef, useState, type CSSProperties, type PointerEvent, type ReactNode, type RefObject } from "react";

import { site } from "@/lib/site";

import { ease, frame, useWide } from "./scroll";
import { EXTENSION } from "@/lib/features";

const words = EXTENSION ? ["lined up.", "tailored.", "filled in.", "ready to send."] : ["lined up.", "tailored.", "drafted.", "ready to apply."];

const jobs = [
  { title: "Product Designer", company: "Juniper Labs", place: "Remote", tone: "bg-emerald-200 dark:bg-emerald-800" },
  { title: "Frontend Engineer", company: "Fieldnote", place: "New York", tone: "bg-sky-200 dark:bg-sky-800" },
  { title: "Data Analyst", company: "Harbor Health", place: "Austin", tone: "bg-amber-200 dark:bg-amber-800" },
];

/*
 * The morning, as a function of scroll progress p (0..1):
 *   0.00-0.03  board gathering (shimmer)
 *   0.03-0.24  the three jobs arrive
 *   0.20-0.38  the fit ring fills (tailored)
 *   0.38-0.50  each job is marked Ready (filled in)
 *   0.50-0.60  Approve all lights up (ready to send)
 *   0.60-0.80  the cards fly out with the plane
 *   0.80-1.00  "3 applications sent"
 * Something moves from the first pixel of scroll, so it's clear the scroll drives it.
 */
const cardIn = (i: number) => [0.03 + i * 0.07, 0.1 + i * 0.07];
const cardOut = (i: number) => [0.6 + i * 0.05, 0.72 + i * 0.05];
const readyAt = (i: number) => [0.38 + i * 0.035, 0.44 + i * 0.035];

function wordFor(p: number) {
  if (p < 0.2) return 0;
  if (p < 0.38) return 1;
  if (p < 0.5) return 2;
  return 3;
}

function phaseFor(p: number) {
  if (p < 0.03) return 0; // gathering
  if (p < 0.1) return 1;
  if (p < 0.17) return 2;
  if (p < 0.38) return 3; // all three in
  if (p < 0.5) return 4; // ready
  if (p < 0.6) return 5; // approve
  if (p < 0.8) return 6; // sending
  return 7; // sent
}

const milestones = [
  { label: "Gathered", at: 0 },
  { label: "Tailored", at: 0.2 },
  { label: EXTENSION ? "Filled in" : "Drafted", at: 0.38 },
  { label: EXTENSION ? "Approved" : "Reviewed", at: 0.5 },
  { label: EXTENSION ? "Sent" : "Applied", at: 0.8 },
];

export function Hero() {
  const reduce = useReducedMotion();
  const wide = useWide();
  const section = useRef<HTMLElement>(null);
  const stage = useRef<HTMLDivElement>(null);

  // Desktop: the hero pins and the whole section's scroll runs the board.
  // Phones: the board runs while it crosses the screen.
  const { scrollYProgress: pinned } = useScroll({ target: section, offset: ["start start", "end end"] });
  const { scrollYProgress: passing } = useScroll({ target: stage, offset: ["start 85%", "end 15%"] });
  const raw = wide ? pinned : passing;
  const smooth = useSpring(raw, { stiffness: 220, damping: 34, mass: 0.25 });
  const still = useMotionValue(0.56);
  const p = reduce ? still : smooth;

  const [word, setWord] = useState(() => wordFor(p.get()));
  const [phase, setPhase] = useState(() => phaseFor(p.get()));
  useMotionValueEvent(p, "change", (v) => {
    setWord(wordFor(v));
    setPhase(phaseFor(v));
  });

  // Pointer parallax for the floating chips, on top of the scroll parallax.
  const mx = useMotionValue(0);
  const my = useMotionValue(0);
  const sx = useSpring(mx, { stiffness: 60, damping: 18 });
  const sy = useSpring(my, { stiffness: 60, damping: 18 });
  const onMove = (e: PointerEvent<HTMLElement>) => {
    if (reduce || e.pointerType !== "mouse") return;
    const r = e.currentTarget.getBoundingClientRect();
    mx.set((e.clientX - r.left) / r.width - 0.5);
    my.set((e.clientY - r.top) / r.height - 0.5);
  };

  const textY = useTransform(p, [0, 1], [0, -40]);

  return (
    <section id="top" ref={section} onPointerMove={onMove} className="relative lg:h-[250vh]">
      <div className="lg:sticky lg:top-0 lg:flex lg:h-screen lg:items-center">
        <div className={`relative grid items-center gap-14 pt-32 pb-16 md:pt-40 lg:grid-cols-[minmax(0,1fr)_minmax(0,1.1fr)] lg:gap-16 lg:pt-16 lg:pb-0 ${frame}`}>
          <motion.div style={{ y: textY }} className="relative z-10">
            <motion.a
              href={`${site.appUrl}/signup`}
              initial={{ opacity: 0, y: 14 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.6, ease, delay: 0.2 }}
              className="group inline-flex items-center gap-2 rounded-full border border-neutral-200 bg-white/70 py-1 pr-3 pl-1 text-xs text-neutral-600 backdrop-blur hover:border-neutral-300 dark:border-neutral-800 dark:bg-neutral-900/60 dark:text-neutral-300"
            >
              <span className="relative inline-flex items-center gap-1 rounded-full bg-emerald-100 px-2 py-0.5 font-medium text-emerald-800 dark:bg-emerald-900 dark:text-emerald-200">
                <span className="relative flex size-1.5">
                  <span className="absolute inline-flex size-full animate-ping rounded-full bg-emerald-500 opacity-60" />
                  <span className="relative inline-flex size-1.5 rounded-full bg-emerald-600" />
                </span>
                New
              </span>
              14 days free, no card needed
              <ArrowRight className="size-3 transition-transform group-hover:translate-x-0.5" aria-hidden />
            </motion.a>

            <h1 className="mt-6 text-[clamp(3rem,6vw,6.4rem)] leading-[0.95] tracking-tight text-neutral-900 dark:text-neutral-50">
              <motion.span
                className="block"
                initial={{ opacity: 0, y: 30, filter: "blur(8px)" }}
                animate={{ opacity: 1, y: 0, filter: "blur(0px)" }}
                transition={{ duration: 0.8, ease, delay: 0.3 }}
              >
                Wake up to jobs
              </motion.span>
              <motion.span
                className="block text-neutral-500 italic dark:text-neutral-400"
                initial={{ opacity: 0, y: 30, filter: "blur(8px)" }}
                animate={{ opacity: 1, y: 0, filter: "blur(0px)" }}
                transition={{ duration: 0.8, ease, delay: 0.45 }}
              >
                already
              </motion.span>
              {/* Its own line, so words of any length swap without moving the layout. The word follows the board. */}
              <motion.span
                className="block h-[1.08em]"
                initial={{ opacity: 0, y: 30, filter: "blur(8px)" }}
                animate={{ opacity: 1, y: 0, filter: "blur(0px)" }}
                transition={{ duration: 0.8, ease, delay: 0.6 }}
              >
                <span className="sr-only">{EXTENSION ? "lined up, tailored, filled in and ready to send." : "lined up, tailored, drafted and ready to apply."}</span>
                <AnimatePresence mode="wait" initial={false}>
                  <motion.span
                    key={words[word]}
                    aria-hidden
                    initial={{ y: "0.35em", opacity: 0, filter: "blur(10px)" }}
                    animate={{ y: "0em", opacity: 1, filter: "blur(0px)" }}
                    exit={{ y: "-0.3em", opacity: 0, filter: "blur(10px)" }}
                    transition={{ duration: 0.3, ease }}
                    className="inline-block bg-gradient-to-r from-amber-600 via-amber-500 to-emerald-600 bg-clip-text pr-2 pb-2 text-transparent italic dark:from-amber-300 dark:via-amber-400 dark:to-emerald-400"
                  >
                    {words[word]}
                  </motion.span>
                </AnimatePresence>
              </motion.span>
            </h1>

            <motion.p
              initial={{ opacity: 0, y: 16 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.7, ease, delay: 0.6 }}
              className="mt-6 max-w-xl text-lg xl:text-xl leading-relaxed text-neutral-600 dark:text-neutral-300"
            >
              {EXTENSION
                ? "Hunt HQ gathers fresh roles every 4 hours, tailors your resume to each one and prepares the application. You review over coffee and approve them all in one tap."
                : "Hunt HQ gathers fresh roles every 4 hours, tailors your resume to each one and drafts the answers and cover letter. You review over coffee and apply in minutes."}
            </motion.p>

            <motion.div
              initial={{ opacity: 0, y: 16 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.7, ease, delay: 0.75 }}
              className="mt-8 flex flex-wrap items-center gap-3"
            >
              <a
                href={`${site.appUrl}/signup`}
                className="press group relative inline-flex h-12 items-center gap-2 overflow-hidden rounded-full bg-neutral-900 px-6 text-[15px] font-medium text-neutral-50 shadow-[0_12px_30px_-12px_rgb(31_28_25/0.7)] hover:bg-neutral-800 dark:bg-neutral-100 dark:text-neutral-900 dark:hover:bg-white"
              >
                <span className="absolute inset-0 -translate-x-full bg-gradient-to-r from-transparent via-white/20 to-transparent transition-transform duration-700 group-hover:translate-x-full" />
                Start your free trial
                <ArrowRight className="size-4 transition-transform duration-300 group-hover:translate-x-1" aria-hidden />
              </a>
              <a
                href={`${site.appUrl}/signin`}
                className="press inline-flex h-12 items-center rounded-full border border-neutral-300 bg-white/70 px-6 text-[15px] font-medium text-neutral-800 backdrop-blur hover:border-neutral-400 hover:bg-white dark:border-neutral-700 dark:bg-neutral-900/60 dark:text-neutral-100 dark:hover:bg-neutral-900"
              >
                Sign in
              </a>
            </motion.div>

            <motion.ul
              initial="hidden"
              animate="show"
              variants={{ show: { transition: { staggerChildren: 0.08, delayChildren: 0.95 } } }}
              className="mt-8 flex flex-wrap gap-x-5 gap-y-2 text-sm text-neutral-500"
            >
              {[
                { icon: ShieldCheck, text: "Nothing is sent without your OK" },
                { icon: Sparkles, text: "Never invents experience" },
              ].map(({ icon: Icon, text }) => (
                <motion.li
                  key={text}
                  variants={{ hidden: { opacity: 0, x: -10 }, show: { opacity: 1, x: 0 } }}
                  className="flex items-center gap-1.5"
                >
                  <Icon className="size-4 text-emerald-600 dark:text-emerald-400" aria-hidden />
                  {text}
                </motion.li>
              ))}
            </motion.ul>

            {!reduce && <Milestones p={p} />}
          </motion.div>

          <HeroStage stageRef={stage} p={p} phase={phase} sx={sx} sy={sy} />
        </div>
      </div>
    </section>
  );
}

/* ------------------------------------------------------------------ */

/** The steps of the morning, filling as you scroll (wide screens only, where the hero pins). */
function Milestones({ p }: { p: MotionValue<number> }) {
  const fill = useTransform(p, [0, 0.8], [0, 1]);
  const hint = useTransform(p, [0, 0.04], [1, 0]);
  return (
    <div aria-hidden className="mt-10 hidden max-w-xl lg:block">
      <motion.p style={{ opacity: hint }} className="mb-3 flex items-center gap-2 text-xs tracking-[0.18em] text-neutral-400 uppercase">
        <ArrowDown className="size-3.5 animate-bounce" /> Scroll to run your morning
      </motion.p>
      <div className="relative h-1 overflow-hidden rounded-full bg-neutral-200 dark:bg-neutral-800">
        <motion.div style={{ scaleX: fill }} className="absolute inset-0 origin-left rounded-full bg-gradient-to-r from-amber-500 to-emerald-500" />
      </div>
      <ol className="mt-3 flex justify-between">
        {milestones.map((m) => (
          <Milestone key={m.label} p={p} {...m} />
        ))}
      </ol>
    </div>
  );
}

function Milestone({ p, label, at }: { p: MotionValue<number>; label: string; at: number }) {
  const on = useTransform(p, [at - 0.03, at], [at === 0 ? 1 : 0.35, 1]);
  const y = useTransform(p, [at - 0.03, at], [at === 0 ? 0 : 4, 0]);
  return (
    <motion.li style={{ opacity: on, y }} className="flex items-center gap-1.5 text-xs font-medium text-neutral-700 dark:text-neutral-200">
      <Check className="size-3 text-emerald-600 dark:text-emerald-400" />
      {label}
    </motion.li>
  );
}

function Depth({
  sx,
  sy,
  p,
  d,
  lift = 0,
  className,
  children,
}: {
  sx: MotionValue<number>;
  sy: MotionValue<number>;
  p: MotionValue<number>;
  d: number;
  lift?: number;
  className: string;
  children: ReactNode;
}) {
  const x = useTransform(sx, (v) => v * d);
  const y = useTransform([sy, p], ([m, s]: number[]) => m * d - s * lift);
  return (
    <motion.div style={{ x, y }} className={`absolute ${className}`}>
      {children}
    </motion.div>
  );
}

function HeroStage({
  stageRef,
  p,
  phase,
  sx,
  sy,
}: {
  stageRef: RefObject<HTMLDivElement | null>;
  p: MotionValue<number>;
  phase: number;
  sx: MotionValue<number>;
  sy: MotionValue<number>;
}) {
  const shimmer = useTransform(p, [0, 0.06], [1, 0]);
  const sentO = useTransform(p, [0.8, 0.88], [0, 1]);
  const sentS = useTransform(p, [0.8, 0.88], [0.9, 1]);
  const planeX = useTransform(p, [0.62, 0.84], [0, 280]);
  const planeY = useTransform(p, [0.62, 0.84], [0, -280]);
  const planeO = useTransform(p, [0.62, 0.65, 0.8, 0.84], [0, 1, 1, 0]);
  const planeR = useTransform(p, [0.62, 0.84], [-10, -26]);
  const sunY = useTransform(p, [0, 1], [40, -30]);
  const sunR = useTransform(p, [0, 1], [0, 90]);

  const label = (
    EXTENSION
      ? ["Gathering…", "1 new", "2 new", "3 new", "3 ready to send", "3 ready to send", "Sending…", "All sent"]
      : ["Gathering…", "1 new", "2 new", "3 new", "3 drafted", "3 drafted", "Applying…", "All applied"]
  )[phase];
  const approve = phase === 5;

  return (
    <motion.div
      ref={stageRef}
      initial={{ opacity: 0, scale: 0.94, y: 30 }}
      animate={{ opacity: 1, scale: 1, y: 0 }}
      transition={{ duration: 1, ease, delay: 0.35 }}
      className="relative mx-auto aspect-[3/4] w-full max-w-[520px] sm:aspect-square lg:aspect-[6/5] lg:w-[min(100%,90vh)] lg:max-w-[820px]"
      aria-hidden
    >
      {/* Sunrise backdrop: the sun climbs and turns as you scroll. */}
      <Depth sx={sx} sy={sy} p={p} d={-14} className="inset-0">
        <svg viewBox="0 0 500 500" className="size-full [mask-composite:intersect] [mask-image:linear-gradient(to_bottom,transparent,black_14%,black_72%,transparent),linear-gradient(to_right,transparent,black_14%,black_86%,transparent)]" fill="none" preserveAspectRatio="xMidYMid slice">
          <defs>
            <radialGradient id="hero-glow" cx="50%" cy="45%" r="55%">
              <stop offset="0%" stopColor="var(--color-amber-200)" stopOpacity="0.75" />
              <stop offset="100%" stopColor="var(--color-amber-100)" stopOpacity="0" />
            </radialGradient>
          </defs>
          <circle cx="250" cy="220" r="240" fill="url(#hero-glow)" className="dark:opacity-20" />
          <motion.g style={{ y: sunY }}>
            <g transform="translate(392 96)">
              <motion.g style={{ rotate: sunR }}>
                {Array.from({ length: 16 }, (_, n) => (
                  <path key={n} d="M0 -62 V-78" stroke="var(--ill-clay-deep)" strokeWidth="3" strokeLinecap="round" transform={`rotate(${n * 22.5})`} />
                ))}
              </motion.g>
              <circle r="46" fill="var(--ill-clay)" stroke="var(--ill-ink)" strokeWidth="2.5" />
            </g>
          </motion.g>
          <path d="M0 400 Q120 320 250 372 T500 350 V500 H0 Z" fill="var(--ill-sage)" opacity="0.9" />
          <path d="M120 430 Q260 360 400 410 T520 400 V500 H120 Z" fill="var(--ill-sage-deep)" opacity="0.45" />
          <g className="ill-drift" style={{ "--i": 0 } as CSSProperties}>
            <path d="M60 110c0-12 18-16 24-5 4-12 27-11 27 4 10 0 12 14 1 15H66c-10 0-12-12-6-14Z" fill="var(--ill-paper)" stroke="var(--ill-ink)" strokeWidth="2" />
          </g>
        </svg>
      </Depth>

      {/* The app window */}
      <Depth sx={sx} sy={sy} p={p} d={10} className="inset-x-[6%] top-[16%] sm:inset-x-[10%] lg:inset-x-[7%] lg:top-[19%]">
        <div className="overflow-hidden rounded-[26px] border border-neutral-200/90 bg-white/90 shadow-[0_40px_80px_-30px_rgb(31_28_25/0.45)] backdrop-blur dark:border-neutral-700 dark:bg-neutral-900/90">
          <div className="flex items-center gap-1.5 border-b border-neutral-100 px-4 py-3 lg:px-6 lg:py-4 dark:border-neutral-800">
            <span className="size-2.5 rounded-full bg-red-300" />
            <span className="size-2.5 rounded-full bg-amber-300" />
            <span className="size-2.5 rounded-full bg-emerald-300" />
            <span className="ml-3 text-xs text-neutral-400">Your morning board</span>
            <span className="ml-auto rounded-full bg-neutral-100 px-2 py-0.5 font-mono text-[10px] text-neutral-500 dark:bg-neutral-800">
              8:45
            </span>
          </div>
          <div className="relative min-h-[236px] space-y-2.5 p-4 lg:min-h-[300px] lg:space-y-3.5 lg:p-6">
            <motion.div style={{ opacity: shimmer }} className="pointer-events-none absolute inset-4 space-y-2.5">
              {[0, 1, 2].map((n) => (
                <div key={n} className="shimmer h-[60px] rounded-2xl" />
              ))}
              <p className="pt-1 text-center text-xs text-neutral-400">Gathering this morning&apos;s jobs…</p>
            </motion.div>
            {jobs.map((j, n) => (
              <JobCard key={j.title} job={j} n={n} p={p} />
            ))}
            <motion.div style={{ opacity: sentO, scale: sentS }} className="pointer-events-none absolute inset-0 grid place-items-center text-center">
              <div>
                <span className="mx-auto grid size-14 place-items-center rounded-full bg-emerald-100 text-emerald-700 dark:bg-emerald-900 dark:text-emerald-200">
                  <Check className="size-7" strokeWidth={2.4} />
                </span>
                <p className="mt-3 font-display text-2xl text-neutral-900 dark:text-neutral-50">
                  {EXTENSION ? "3 applications sent" : "Applied to 3 jobs"}
                </p>
                <p className="text-xs text-neutral-500">
                  {EXTENSION ? "From your own browser, after you approved them." : "With the answers already drafted for you."}
                </p>
              </div>
            </motion.div>
          </div>
          <div className="flex items-center justify-between border-t border-neutral-100 px-4 py-3 lg:px-6 lg:py-4 dark:border-neutral-800">
            <span className="text-xs text-neutral-400">{label}</span>
            <motion.span
              animate={{ scale: approve ? 1.08 : phase === 6 ? 0.94 : 1 }}
              transition={{ type: "spring", stiffness: 400, damping: 18 }}
              className={`inline-flex items-center gap-1.5 rounded-full px-3.5 py-1.5 text-xs font-medium lg:px-4 lg:py-2 lg:text-sm transition-[background-color,color,box-shadow] duration-300 ${
                phase >= 4 && phase <= 6
                  ? "bg-neutral-900 text-neutral-50 dark:bg-neutral-100 dark:text-neutral-900"
                  : "bg-neutral-100 text-neutral-400 dark:bg-neutral-800"
              } ${approve ? "shadow-[0_0_0_6px_rgb(217_164_91/0.3)]" : ""}`}
            >
              {phase === 7 ? <Check className="size-3.5" /> : <Send className="size-3.5" />}
              {EXTENSION ? (phase === 7 ? "Approved" : "Approve all") : phase === 7 ? "Done" : "Review all"}
            </motion.span>
          </div>
        </div>
      </Depth>

      {/* Paper plane, flown by the scroll */}
      <motion.svg viewBox="0 0 40 30" style={{ x: planeX, y: planeY, opacity: planeO, rotate: planeR }} className="absolute top-[58%] left-[40%] w-12">
        <path d="M2 15 L38 2 L24 28 L18 19 Z" fill="var(--ill-paper)" stroke="var(--ill-ink)" strokeWidth="1.8" strokeLinejoin="round" />
        <path d="M18 19 L38 2" stroke="var(--ill-ink)" strokeWidth="1.8" />
      </motion.svg>

      {/* Floating chips, drifting at different depths */}
      <Depth sx={sx} sy={sy} p={p} d={26} lift={60} className="top-[6%] left-0 sm:left-[2%]">
        <div className="rounded-2xl border border-neutral-200 bg-white/95 p-3 shadow-lg dark:border-neutral-700 dark:bg-neutral-900/95">
          <FitRing p={p} />
        </div>
      </Depth>
      <Depth sx={sx} sy={sy} p={p} d={34} lift={0} className="right-0 bottom-0 sm:right-[4%] sm:bottom-[3%]">
        <Chip p={p} at={[0.3, 0.38]} from={40}>
          <div className="rounded-full border border-emerald-200 bg-emerald-50/95 px-3 py-1.5 text-xs font-medium text-emerald-800 shadow-lg dark:border-emerald-800 dark:bg-emerald-950/95 dark:text-emerald-200">
            ✓ Sponsors visas
          </div>
        </Chip>
      </Depth>
      <Depth sx={sx} sy={sy} p={p} d={20} lift={30} className="bottom-[1%] left-[4%] sm:bottom-[6%]">
        <Chip p={p} at={[0.86, 0.94]} from={-40}>
          <div className="flex items-center gap-2.5 rounded-2xl border border-neutral-200 bg-white/95 py-2 pr-4 pl-2 shadow-lg dark:border-neutral-700 dark:bg-neutral-900/95">
            <span className="relative grid size-8 place-items-center rounded-xl bg-amber-100 text-amber-800 dark:bg-amber-900 dark:text-amber-200">
              <Bell className="bell-ring size-4" />
              <span className="absolute -top-1 -right-1 size-2.5 rounded-full bg-amber-500 ring-2 ring-white dark:ring-neutral-900" />
            </span>
            <span className="text-xs leading-tight">
              <span className="block font-medium text-neutral-800 dark:text-neutral-100">New at Juniper Labs</span>
              <span className="text-neutral-500">Senior Product Designer</span>
            </span>
          </div>
        </Chip>
      </Depth>
    </motion.div>
  );
}

function Chip({ p, at, from, children }: { p: MotionValue<number>; at: number[]; from: number; children: ReactNode }) {
  const opacity = useTransform(p, at, [0, 1]);
  const x = useTransform(p, at, [from, 0]);
  const scale = useTransform(p, at, [0.85, 1]);
  return <motion.div style={{ opacity, x, scale }}>{children}</motion.div>;
}

function JobCard({ job: j, n, p }: { job: (typeof jobs)[number]; n: number; p: MotionValue<number> }) {
  const [a, b] = cardIn(n);
  const [c, d] = cardOut(n);
  const [r1, r2] = readyAt(n);
  const opacity = useTransform(p, [a, b, c, d], [0, 1, 1, 0]);
  const y = useTransform(p, [a, b], [-24, 0]);
  const x = useTransform(p, [c, d], [0, 300]);
  const rotate = useTransform(p, [c, d], [0, 8]);
  const scale = useTransform(p, [a, b], [0.96, 1]);
  const badgeO = useTransform(p, [r1, r2], [0, 1]);
  const badgeS = useTransform(p, [r1, r2], [0.6, 1]);
  return (
    <motion.div
      style={{ opacity, x, y, rotate, scale }}
      className="flex items-center gap-3 rounded-2xl border border-neutral-100 bg-neutral-50/80 p-3 lg:gap-4 lg:p-4 dark:border-neutral-800 dark:bg-neutral-800/60"
    >
      <span className={`grid size-9 shrink-0 place-items-center rounded-xl font-display text-lg lg:size-12 lg:text-2xl text-neutral-800 dark:text-neutral-100 ${j.tone}`}>
        {j.company[0]}
      </span>
      <div className="min-w-0 flex-1">
        <p className="truncate text-sm font-medium text-neutral-900 lg:text-base dark:text-neutral-100">{j.title}</p>
        <p className="flex items-center gap-1 truncate text-xs text-neutral-500 lg:text-sm">
          {j.company}
          <MapPin className="size-3" />
          {j.place}
        </p>
      </div>
      <motion.span
        style={{ opacity: badgeO, scale: badgeS }}
        className="inline-flex items-center gap-1 rounded-full bg-emerald-100 px-2 py-0.5 text-[11px] font-medium lg:px-2.5 lg:py-1 lg:text-xs text-emerald-800 dark:bg-emerald-900 dark:text-emerald-200"
      >
        <Check className="size-3" /> Ready
      </motion.span>
    </motion.div>
  );
}

function FitRing({ p }: { p: MotionValue<number> }) {
  const r = 18;
  const c = 2 * Math.PI * r;
  const fill = useTransform(p, [0.22, 0.4], [0, 0.86]);
  const offset = useTransform(fill, (f) => c * (1 - f));
  const [pct, setPct] = useState(() => Math.round(fill.get() * 100));
  useMotionValueEvent(fill, "change", (f) => setPct(Math.round(f * 100)));
  return (
    <div className="flex items-center gap-2.5">
      <svg viewBox="0 0 44 44" className="size-11 -rotate-90">
        <circle cx="22" cy="22" r={r} stroke="var(--color-neutral-200)" strokeWidth="4" fill="none" />
        <motion.circle
          cx="22"
          cy="22"
          r={r}
          stroke="var(--color-emerald-500)"
          strokeWidth="4"
          strokeLinecap="round"
          fill="none"
          strokeDasharray={c}
          style={{ strokeDashoffset: offset }}
        />
      </svg>
      <span className="text-xs leading-tight">
        <span className="block font-display text-xl text-neutral-900 tabular-nums dark:text-neutral-50">{pct}%</span>
        <span className="text-neutral-500">resume fit</span>
      </span>
    </div>
  );
}
