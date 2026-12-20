"use client";

import { AnimatePresence, motion, useScroll, useSpring, useTransform, type MotionValue } from "motion/react";
import { BarChart3, Bell, Check, FileText, Globe2, MessagesSquare, Puzzle, Wand2 } from "lucide-react";
import { useEffect, useRef, useState, type ComponentType, type PointerEvent } from "react";

import { EXTENSION } from "@/lib/features";

import { SectionHead, ease, frame, useScrubbed, useStep, useWide } from "./scroll";

type Feature = {
  icon: ComponentType<{ className?: string; "aria-hidden"?: boolean }>;
  title: string;
  text: string;
  Demo: ComponentType<{ d: MotionValue<number> }>;
};

const features: Feature[] = [
  {
    icon: Wand2,
    title: "A resume for every role",
    text: "Claude scores your fit, quotes the skills a posting asks for that your resume doesn't show, and suggests rewordings that keep your facts. You tick what's true; the tailored PDF is ready.",
    Demo: TailorDemo,
  },
  {
    icon: Globe2,
    title: "Visa sponsorship, at a glance",
    text: "What each posting says about sponsorship, plus the employer's past H-1B filings from public Department of Labor data.",
    Demo: VisaDemo,
  },
  {
    icon: Bell,
    title: "Watch the companies you love",
    text: "Their job boards are checked every 20 minutes. When a matching role opens, you hear first.",
    Demo: WatchDemo,
  },
  EXTENSION
    ? {
        icon: Puzzle,
        title: "Forms filled in your own browser",
        text: "The extension fills Greenhouse, Lever and Ashby forms from your profile and prepared answers. Consent boxes and self-identification stay yours.",
        Demo: FormDemo,
      }
    : {
        icon: FileText,
        title: "Answers drafted for every form",
        text: "For Greenhouse, Lever and Ashby jobs, answers come from your profile and answer bank, with a cover letter from Claude. You review them and submit; self-identification stays yours.",
        Demo: FormDemo,
      },
  {
    icon: MessagesSquare,
    title: "Interview prep, from your own story",
    text: "Likely questions for the role, practice stories built only from your resume, and smart questions to ask them.",
    Demo: PrepDemo,
  },
  {
    icon: BarChart3,
    title: "A weekly report that tells you what works",
    text: "Applications, replies and interviews by week, and which searches actually lead somewhere.",
    Demo: ReportDemo,
  },
];

/** Where the heading and the cards pin, in px: below the fixed nav, with a gap between heading and cards. */
const TOP = 80;
const GAP = 24;
const STEP = 12; // each card sticks this much lower than the one before

export function Features() {
  const list = useRef<HTMLUListElement>(null);
  const head = useRef<HTMLDivElement>(null);
  const { scrollYProgress } = useScroll({ target: list, offset: ["start start", "end end"] });
  const { scrollY } = useScroll();
  const wide = useWide();
  // The heading's height when it stays pinned above the cards; null when the window is too short for both.
  const [headH, setHeadH] = useState<number | null>(null);

  useEffect(() => {
    const measure = () => {
      if (!list.current || !head.current) return;
      const h = head.current.offsetHeight;
      const card = Math.max(...Array.from(list.current.children, (c) => (c as HTMLElement).offsetHeight));
      const need = TOP + h + GAP + card + (features.length - 1) * STEP + 8;
      setHeadH(window.matchMedia("(min-width: 768px)").matches && window.innerHeight >= need ? h : null);
    };
    measure();
    const ro = new ResizeObserver(measure);
    if (head.current) ro.observe(head.current);
    if (list.current) ro.observe(list.current);
    window.addEventListener("resize", measure);
    return () => {
      ro.disconnect();
      window.removeEventListener("resize", measure);
    };
  }, []);

  // Fade the pinned heading out as the last card scrolls up past it.
  const headO = useTransform(scrollY, () => {
    const last = list.current?.lastElementChild;
    if (headH === null || !last) return 1;
    const stuck = TOP + headH + GAP + (features.length - 1) * STEP;
    return Math.min(1, Math.max(0, 1 - (stuck - last.getBoundingClientRect().top) / (GAP + 80)));
  });

  return (
    <section id="features" className={`relative scroll-mt-24 py-24 ${frame}`}>
      <motion.div ref={head} style={headH === null ? undefined : { opacity: headO, top: TOP }} className={headH === null ? "" : "sticky"}>
        <SectionHead
          eyebrow="Features"
          title="Everything between the posting"
          accent="and the interview."
          text="Built for the parts of a job hunt that eat your evenings, and careful about the parts that should stay yours."
        />
      </motion.div>
      {/* On wide screens each card sticks a little lower than the one before, so they stack as you scroll;
          on tall enough windows they stack below the pinned heading. */}
      <ul ref={list} className="relative mt-14 space-y-6 md:space-y-0">
        {features.map((f, i) => (
          <Card key={f.title} f={f} i={i} stack={scrollYProgress} wide={wide} top={(headH === null ? TOP : TOP + headH + GAP) + i * STEP} />
        ))}
      </ul>
    </section>
  );
}

function Card({ f, i, stack, wide, top }: { f: Feature; i: number; stack: MotionValue<number>; wide: boolean; top: number }) {
  const ref = useRef<HTMLLIElement>(null);
  const n = features.length;
  const last = i === n - 1;

  // The demo runs while the card rises into place.
  const { scrollYProgress } = useScroll({ target: ref, offset: ["start 95%", "start 22%"] });
  const d = useScrubbed(useSpring(scrollYProgress, { stiffness: 160, damping: 32, mass: 0.3 }));

  // Earlier cards shrink and dim as later ones cover them.
  const scale = useTransform(stack, [i / n, 1], [1, wide ? 1 - (n - 1 - i) * 0.035 : 1]);
  const shade = useTransform(stack, [i / n, 1], [0, wide ? (n - 1 - i) * 0.05 : 0]);
  const enter = useTransform(d, [0, 0.5], [wide ? 0.92 : 0.96, 1]);
  const rotate = useTransform(d, [0, 0.6], [i % 2 ? 2 : -2, 0]);

  const spot = (e: PointerEvent<HTMLElement>) => {
    const r = e.currentTarget.getBoundingClientRect();
    e.currentTarget.style.setProperty("--mx", `${e.clientX - r.left}px`);
    e.currentTarget.style.setProperty("--my", `${e.clientY - r.top}px`);
  };

  return (
    <li ref={ref} className={`md:sticky ${last ? "" : "md:mb-[28vh]"}`} style={{ top }}>
      <motion.div style={{ scale: enter, rotate }} className="origin-top">
        <motion.article
          onPointerMove={spot}
          style={{ scale }}
          className="spotlight group relative grid origin-top grid-cols-1 items-center gap-8 overflow-hidden rounded-[30px] border border-neutral-200/80 bg-white/95 p-6 shadow-[0_30px_60px_-40px_rgb(31_28_25/0.45)] backdrop-blur sm:p-8 md:min-h-[340px] md:grid-cols-[1fr_1.1fr] md:gap-12 lg:min-h-[clamp(320px,calc(100vh-400px),380px)] lg:p-12 xl:gap-20 dark:border-neutral-800 dark:bg-neutral-900/95"
        >
          <div className="relative">
            <div className="flex items-center justify-between">
              <span className="grid size-11 place-items-center rounded-2xl bg-neutral-900 text-neutral-50 transition-transform duration-500 group-hover:-rotate-6 dark:bg-neutral-100 dark:text-neutral-900">
                <f.icon className="size-5" aria-hidden />
              </span>
              <span className="font-mono text-xs text-neutral-400">
                {String(i + 1).padStart(2, "0")} / {String(n).padStart(2, "0")}
              </span>
            </div>
            <h3 className="mt-5 font-display text-[clamp(1.9rem,2.8vw,3rem)] leading-[1.05] text-neutral-900 dark:text-neutral-50">{f.title}</h3>
            <p className="mt-3 max-w-prose text-sm leading-relaxed text-neutral-600 sm:text-base xl:text-lg dark:text-neutral-300">{f.text}</p>
          </div>
          <div aria-hidden className="relative">
            <f.Demo d={d} />
          </div>
          <motion.div aria-hidden style={{ opacity: shade }} className="pointer-events-none absolute inset-0 rounded-[30px] bg-neutral-900 dark:bg-black" />
        </motion.article>
      </motion.div>
    </li>
  );
}

/* ---- Demos: each is a function of d, the card's scroll progress (0..1). ---- */

function TailorDemo({ d }: { d: MotionValue<number> }) {
  const skills = ["Figma", "Design systems", "User research", "Prototyping", "A/B testing"];
  const added = useStep(useTransform(d, [0.15, 1], [0, 1]), skills.length + 1);
  const score = 62 + added * 5;
  return (
    <div className="grid grid-cols-1 items-center gap-5 rounded-2xl bg-neutral-50 p-5 sm:grid-cols-[auto_1fr] dark:bg-neutral-800/50">
      <div className="relative mx-auto size-28">
        <svg viewBox="0 0 100 100" className="size-full -rotate-90">
          <circle cx="50" cy="50" r="42" stroke="var(--color-neutral-200)" strokeWidth="9" fill="none" className="dark:stroke-neutral-700" />
          <motion.circle
            cx="50"
            cy="50"
            r="42"
            stroke="var(--color-emerald-500)"
            strokeWidth="9"
            strokeLinecap="round"
            fill="none"
            pathLength={100}
            strokeDasharray="100"
            animate={{ strokeDashoffset: 100 - score }}
            transition={{ duration: 0.4, ease }}
          />
        </svg>
        <span className="absolute inset-0 grid place-items-center">
          <span className="text-center leading-none">
            <span className="block font-display text-4xl text-neutral-900 tabular-nums dark:text-neutral-50">{score}</span>
            <span className="text-[10px] tracking-wide text-neutral-500 uppercase">fit</span>
          </span>
        </span>
      </div>
      <ul className="flex flex-wrap gap-2">
        {skills.map((s, k) => {
          const on = k < added;
          return (
            <motion.li
              key={s}
              animate={{ scale: on ? 1 : 0.96 }}
              transition={{ type: "spring", stiffness: 400, damping: 20 }}
              className={`inline-flex items-center gap-1 rounded-full border px-3 py-1 text-xs transition-colors duration-300 ${
                on
                  ? "border-emerald-300 bg-emerald-100 text-emerald-800 dark:border-emerald-700 dark:bg-emerald-900 dark:text-emerald-200"
                  : "border-dashed border-neutral-300 text-neutral-500 dark:border-neutral-600"
              }`}
            >
              {on ? <Check className="size-3" /> : <span className="text-neutral-400">+</span>}
              {s}
            </motion.li>
          );
        })}
      </ul>
    </div>
  );
}

function VisaRow({ d, k, text, cls }: { d: MotionValue<number>; k: number; text: string; cls: string }) {
  const at = 0.15 + k * 0.25;
  const opacity = useTransform(d, [at, at + 0.2], [0.12, 1]);
  const x = useTransform(d, [at, at + 0.2], [-30, 0]);
  return (
    <motion.div style={{ opacity, x }} className={`w-fit rounded-full px-4 py-2 text-sm font-medium ${cls}`}>
      {text}
    </motion.div>
  );
}

function VisaDemo({ d }: { d: MotionValue<number> }) {
  const rows = [
    { text: "Sponsors visas", cls: "bg-emerald-100 text-emerald-800 dark:bg-emerald-900 dark:text-emerald-200" },
    { text: "212 H-1B filings · FY2025", cls: "bg-sky-100 text-sky-800 dark:bg-sky-900 dark:text-sky-200" },
    { text: "No visa sponsorship", cls: "bg-neutral-100 text-neutral-500 line-through decoration-neutral-400 dark:bg-neutral-800" },
  ];
  return (
    <div className="space-y-3 rounded-2xl bg-neutral-50 p-5 dark:bg-neutral-800/50">
      {rows.map((r, k) => (
        <VisaRow key={r.text} d={d} k={k} {...r} />
      ))}
    </div>
  );
}

function WatchDemo({ d }: { d: MotionValue<number> }) {
  const roles = [
    { co: "Harbor Health", role: "Analytics Lead" },
    { co: "Fieldnote", role: "Staff Frontend Engineer" },
    { co: "Juniper Labs", role: "Senior Product Designer" },
  ];
  const count = useStep(useTransform(d, [0.1, 1], [0, 1]), roles.length + 1);
  // Newest first: each step of scroll brings one more alert in on top.
  const shown = roles.slice(0, count).reverse();
  return (
    <div className="min-h-[204px] space-y-2 rounded-2xl bg-neutral-50 p-4 dark:bg-neutral-800/50">
      <AnimatePresence initial={false} mode="popLayout">
        {shown.map((r, k) => (
          <motion.div
            key={r.co}
            layout
            initial={{ opacity: 0, y: -24, scale: 0.95 }}
            animate={{ opacity: 1 - k * 0.25, y: 0, scale: 1 - k * 0.03 }}
            exit={{ opacity: 0, y: -20, scale: 0.9 }}
            transition={{ type: "spring", stiffness: 260, damping: 24 }}
            className="flex items-center gap-3 rounded-2xl border border-neutral-200 bg-white p-3 shadow-sm dark:border-neutral-700 dark:bg-neutral-800"
          >
            <span className="grid size-9 place-items-center rounded-xl bg-amber-100 text-amber-800 dark:bg-amber-900 dark:text-amber-200">
              <Bell className={k === 0 ? "bell-ring size-4" : "size-4"} />
            </span>
            <span className="min-w-0 text-xs leading-tight">
              <span className="block truncate font-medium text-neutral-800 dark:text-neutral-100">New at {r.co}</span>
              <span className="block truncate text-neutral-500">{r.role}</span>
            </span>
            <span className="ml-auto text-[10px] text-neutral-400">{k === 0 ? "now" : `${k * 20}m`}</span>
          </motion.div>
        ))}
      </AnimatePresence>
      {count === 0 && <p className="pt-16 text-center text-xs text-neutral-400">Checking your watchlist…</p>}
    </div>
  );
}

function Field({ d, k, label, value, wide }: { d: MotionValue<number>; k: number; label: string; value: string; wide: boolean }) {
  const at = 0.12 + k * 0.2;
  const clipPath = useTransform(d, [at, at + 0.17], ["inset(0 100% 0 0)", "inset(0 0% 0 0)"]);
  const tick = useTransform(d, [at + 0.15, at + 0.2], [0, 1]);
  return (
    <div className={wide ? "sm:col-span-2" : ""}>
      <p className="mb-1 text-[11px] text-neutral-500">{label}</p>
      <div className="relative h-9 overflow-hidden rounded-xl border border-neutral-200 bg-white px-3 pr-9 text-sm leading-9 text-neutral-800 dark:border-neutral-700 dark:bg-neutral-900 dark:text-neutral-100">
        <motion.span className="block truncate" style={{ clipPath }}>
          {value}
        </motion.span>
        <motion.span
          style={{ scale: tick, opacity: tick }}
          className="absolute top-1/2 right-2 grid size-5 -translate-y-1/2 place-items-center rounded-full bg-emerald-500 text-white"
        >
          <Check className="size-3" strokeWidth={3} />
        </motion.span>
      </div>
    </div>
  );
}

function FormDemo({ d }: { d: MotionValue<number> }) {
  const fields = [
    { label: "Full name", value: "Alex Rivera" },
    { label: "Email", value: "alex@example.com" },
    { label: "LinkedIn", value: "linkedin.com/in/alexrivera" },
    { label: "Why this role?", value: "I've spent four years building design systems…" },
  ];
  return (
    <div className="grid grid-cols-1 gap-4 rounded-2xl bg-neutral-50 p-5 sm:grid-cols-2 dark:bg-neutral-800/50">
      {fields.map((f, k) => (
        <Field key={f.label} d={d} k={k} wide={k === 3} {...f} />
      ))}
    </div>
  );
}

function PrepCard({ d, k, tag, q }: { d: MotionValue<number>; k: number; tag: string; q: string }) {
  const y = useTransform(d, [0.15, 0.85], [k * 14, k * 80]);
  const rotate = useTransform(d, [0.15, 0.85], [0, [-2, 1, 2][k]]);
  const scale = useTransform(d, [0.15, 0.85], [1 - k * 0.04, 1]);
  return (
    <motion.div
      style={{ y, rotate, scale, zIndex: 3 - k }}
      className="absolute inset-x-2 top-0 rounded-2xl border border-neutral-200 bg-white p-4 shadow-sm dark:border-neutral-700 dark:bg-neutral-800"
    >
      <span className="inline-flex items-center gap-1 rounded-full bg-amber-100 px-2 py-0.5 text-[10px] font-medium text-amber-800 dark:bg-amber-900 dark:text-amber-200">
        <FileText className="size-3" /> {tag}
      </span>
      <p className="mt-2 text-sm text-neutral-800 dark:text-neutral-100">{q}</p>
    </motion.div>
  );
}

function PrepDemo({ d }: { d: MotionValue<number> }) {
  const cards = [
    { tag: "Behavioral", q: "Tell me about a project that didn't go as planned." },
    { tag: "Role", q: "How would you grow a design system across teams?" },
    { tag: "Ask them", q: "What does success look like in the first 90 days?" },
  ];
  const height = useTransform(d, [0.15, 0.85], [130, 262]);
  return (
    <motion.div style={{ height }} className="relative">
      {cards.map((c, k) => (
        <PrepCard key={c.tag} d={d} k={k} {...c} />
      ))}
    </motion.div>
  );
}

function Bar({ d, k, b }: { d: MotionValue<number>; k: number; b: number }) {
  const at = 0.1 + k * 0.08;
  const height = useTransform(d, [at, at + 0.3], ["0%", `${(b / 9) * 100}%`]);
  return (
    <div className="flex h-full flex-1 flex-col items-center justify-end">
      <motion.div
        style={{ height }}
        className={`w-full max-w-7 rounded-t-md ${b === 9 ? "bg-amber-500 dark:bg-amber-400" : "bg-amber-300/70 dark:bg-amber-700"}`}
      />
    </div>
  );
}

function ReportDemo({ d }: { d: MotionValue<number> }) {
  const bars = [3, 5, 2, 7, 4, 9, 6];
  const days = ["M", "T", "W", "T", "F", "S", "S"];
  return (
    <div className="rounded-2xl bg-neutral-50 p-5 dark:bg-neutral-800/50">
      <div className="flex h-36 items-end gap-2">
        {bars.map((b, k) => (
          <Bar key={k} d={d} k={k} b={b} />
        ))}
      </div>
      <div className="mt-1.5 flex gap-2">
        {days.map((day, k) => (
          <span key={k} className="flex-1 text-center text-[10px] text-neutral-400">
            {day}
          </span>
        ))}
      </div>
    </div>
  );
}

