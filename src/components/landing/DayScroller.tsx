"use client";

import { motion, useReducedMotion, useScroll, useSpring, useTransform } from "motion/react";
import { BarChart3, Bell, Coffee, MessagesSquare, Sunrise, Wand2 } from "lucide-react";
import { useLayoutEffect, useRef, useState, type ComponentType, type SVGProps } from "react";

import {
  DeskIllustration,
  DoneIllustration,
  MorningIllustration,
  PlaneIllustration,
  PreparingIllustration,
  SearchIllustration,
} from "@/components/illustrations";

import { SectionHead } from "./scroll";
import { EXTENSION } from "@/lib/features";

type Moment = {
  time: string;
  icon: ComponentType<{ className?: string }>;
  title: string;
  text: string;
  Art: ComponentType<SVGProps<SVGSVGElement>>;
  tone: string;
};

const moments: Moment[] = [
  { time: "8:45", icon: Sunrise, title: "Fresh jobs arrive", text: "New roles from every source, gathered every 4 hours, matched to your searches and merged into one board.", Art: MorningIllustration, tone: "from-amber-100/80" },
  { time: "9:05", icon: Wand2, title: "Your resume, tailored", text: "Check your fit, tick the skills you really have and download the tailored PDF.", Art: DeskIllustration, tone: "from-emerald-100/80" },
  {
    time: "9:20",
    icon: Coffee,
    ...(EXTENSION
      ? { title: "Approve all, over coffee", text: "Applications are ready with answers and a cover letter. One tap, and they go out from your browser." }
      : { title: "Apply, over coffee", text: "Answers and a cover letter are drafted for each form. Review, copy them in, and apply in minutes." }), Art: PlaneIllustration, tone: "from-sky-100/80" },
  { time: "13:10", icon: Bell, title: "A watched company posts", text: "Boards you follow are checked every 20 minutes, so you hear about new roles first.", Art: SearchIllustration, tone: "from-amber-100/80" },
  { time: "18:30", icon: MessagesSquare, title: "Interview tomorrow?", text: "Your prep pack is ready: likely questions, stories from your resume, and what to ask them.", Art: PreparingIllustration, tone: "from-emerald-100/80" },
  { time: "Mon", icon: BarChart3, title: "Your weekly report", text: "Replies, interviews and which searches work, plus who to follow up with.", Art: DoneIllustration, tone: "from-sky-100/80" },
];

export function DayScroller() {
  const reduce = useReducedMotion();
  const section = useRef<HTMLElement>(null);
  const track = useRef<HTMLOListElement>(null);
  const [distance, setDistance] = useState(0);

  useLayoutEffect(() => {
    const el = track.current;
    if (!el) return;
    const measure = () => setDistance(Math.max(0, el.scrollWidth - window.innerWidth));
    measure();
    const ro = new ResizeObserver(measure);
    ro.observe(el);
    window.addEventListener("resize", measure);
    return () => {
      ro.disconnect();
      window.removeEventListener("resize", measure);
    };
  }, []);

  const { scrollYProgress } = useScroll({ target: section, offset: ["start start", "end end"] });
  const smooth = useSpring(scrollYProgress, { stiffness: 120, damping: 30, mass: 0.4 });
  const x = useTransform(smooth, [0, 1], [0, -distance]);
  const sun = useTransform(smooth, [0, 1], ["8%", "92%"]);

  if (reduce) {
    return (
      <section id="day" className="scroll-mt-24 py-24">
        <div className="px-4 sm:px-6">
          <SectionHead eyebrow="A day with Hunt HQ" title="Your hunt runs" accent="while you live your day." />
        </div>
        <ol className="mt-12 flex snap-x gap-5 overflow-x-auto px-4 pb-4 sm:px-6">
          {moments.map((m) => (
            <Panel key={m.time} m={m} />
          ))}
        </ol>
      </section>
    );
  }

  return (
    <section id="day" ref={section} className="relative scroll-mt-0" style={{ height: `calc(100vh + ${distance}px)` }}>
      <div className="sticky top-0 flex h-screen flex-col justify-center overflow-hidden pt-16">
        <div className="px-4 sm:px-6">
          <SectionHead size="sm" eyebrow="A day with Hunt HQ" title="Your hunt runs" accent="while you live your day." />
          <div aria-hidden className="relative mx-auto mt-5 h-8 max-w-5xl">
            <div className="absolute inset-x-0 top-1/2 h-px bg-neutral-200 dark:bg-neutral-800" />
            <motion.div style={{ scaleX: smooth }} className="absolute inset-x-0 top-1/2 h-px origin-left bg-gradient-to-r from-amber-400 to-emerald-500" />
            <motion.span style={{ left: sun }} className="absolute top-1/2 grid size-8 -translate-x-1/2 -translate-y-1/2 place-items-center rounded-full bg-amber-200 text-amber-800 shadow-md ring-4 ring-neutral-50 dark:bg-amber-800 dark:text-amber-100 dark:ring-neutral-950">
              <Sunrise className="size-4" />
            </motion.span>
          </div>
        </div>
        <motion.ol ref={track} style={{ x }} className="mt-6 flex w-max gap-5 px-[max(1rem,calc((100vw-72rem)/2+1.5rem))]">
          {moments.map((m) => (
            <Panel key={m.time} m={m} />
          ))}
        </motion.ol>
      </div>
    </section>
  );
}

function Panel({ m }: { m: Moment }) {
  const Icon = m.icon;
  return (
    <motion.li
      initial={{ opacity: 0.35, scale: 0.94, y: 16 }}
      whileInView={{ opacity: 1, scale: 1, y: 0 }}
      viewport={{ amount: 0.6 }}
      transition={{ duration: 0.6, ease: [0.2, 0.7, 0.2, 1] }}
      className={`relative w-[min(78vw,360px)] shrink-0 snap-center overflow-hidden rounded-[28px] border border-neutral-200/80 bg-gradient-to-b ${m.tone} to-white p-5 shadow-[0_30px_60px_-36px_rgb(31_28_25/0.45)] dark:border-neutral-800 dark:from-neutral-900 dark:to-neutral-900`}
    >
      <div className="flex items-baseline justify-between">
        <span className="font-display text-[2.6rem] leading-none text-neutral-900 tabular-nums dark:text-neutral-50">{m.time}</span>
        <span className="grid size-9 place-items-center rounded-xl bg-white/80 text-neutral-700 shadow-sm ring-1 ring-neutral-200 dark:bg-neutral-800 dark:text-neutral-200 dark:ring-neutral-700">
          <Icon className="size-4" />
        </span>
      </div>
      <m.Art className="mx-auto mt-2 h-[min(22vh,170px)] w-auto" />
      <h3 className="mt-2 font-display text-2xl text-neutral-900 dark:text-neutral-50">{m.title}</h3>
      <p className="mt-1.5 text-sm leading-relaxed text-neutral-600 dark:text-neutral-300">{m.text}</p>
    </motion.li>
  );
}
