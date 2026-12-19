"use client";

import { AnimatePresence, motion, useInView, useReducedMotion } from "motion/react";
import { BarChart3, Bell, Check, FileText, Globe2, MessagesSquare, Puzzle, Wand2 } from "lucide-react";
import { useEffect, useRef, useState, type ComponentType, type PointerEvent, type ReactNode } from "react";

import { SectionHead } from "./HowItWorks";

const ease = [0.2, 0.7, 0.2, 1] as const;

export function Features() {
  return (
    <section id="features" className="relative mx-auto max-w-6xl scroll-mt-24 px-4 py-24 sm:px-6">
      <SectionHead
        eyebrow="Features"
        title={<>Everything between the posting <em>and the interview.</em></>}
        text="Built for the parts of a job hunt that eat your evenings, and careful about the parts that should stay yours."
      />
      <div className="mt-14 grid gap-4 md:grid-cols-6">
        <Card i={0} className="md:col-span-4" icon={Wand2} title="A resume for every role" text="Claude scores your fit, quotes the skills a posting asks for that your resume doesn't show, and suggests rewordings that keep your facts. You tick what's true; the tailored PDF is ready.">
          <TailorDemo />
        </Card>
        <Card i={1} className="md:col-span-2" icon={Globe2} title="Visa sponsorship, at a glance" text="What each posting says about sponsorship, plus the employer's past H-1B filings from public Department of Labor data.">
          <VisaDemo />
        </Card>
        <Card i={2} className="md:col-span-2" icon={Bell} title="Watch the companies you love" text="Their job boards are checked every 20 minutes. When a matching role opens, you hear first.">
          <WatchDemo />
        </Card>
        <Card i={3} className="md:col-span-4" icon={Puzzle} title="Forms filled in your own browser" text="The extension fills Greenhouse, Lever and Ashby forms from your profile and prepared answers. Consent boxes and self-identification stay yours.">
          <FormDemo />
        </Card>
        <Card i={4} className="md:col-span-3" icon={MessagesSquare} title="Interview prep, from your own story" text="Likely questions for the role, practice stories built only from your resume, and smart questions to ask them.">
          <PrepDemo />
        </Card>
        <Card i={5} className="md:col-span-3" icon={BarChart3} title="A weekly report that tells you what works" text="Applications, replies and interviews by week, and which searches actually lead somewhere.">
          <ReportDemo />
        </Card>
      </div>
    </section>
  );
}

function Card({
  i,
  className,
  icon: Icon,
  title,
  text,
  children,
}: {
  i: number;
  className: string;
  icon: ComponentType<{ className?: string; "aria-hidden"?: boolean }>;
  title: string;
  text: string;
  children: ReactNode;
}) {
  const spot = (e: PointerEvent<HTMLElement>) => {
    const r = e.currentTarget.getBoundingClientRect();
    e.currentTarget.style.setProperty("--mx", `${e.clientX - r.left}px`);
    e.currentTarget.style.setProperty("--my", `${e.clientY - r.top}px`);
  };
  return (
    <motion.article
      onPointerMove={spot}
      initial={{ opacity: 0, y: 40 }}
      whileInView={{ opacity: 1, y: 0 }}
      viewport={{ once: true, margin: "-10% 0px" }}
      transition={{ duration: 0.7, ease, delay: (i % 2) * 0.1 }}
      className={`spotlight lift group relative flex flex-col overflow-hidden rounded-[28px] border border-neutral-200/80 bg-white/75 p-6 backdrop-blur dark:border-neutral-800 dark:bg-neutral-900/70 ${className}`}
    >
      <div className="relative">
        <span className="grid size-10 place-items-center rounded-2xl bg-neutral-900 text-neutral-50 transition-transform duration-500 group-hover:-rotate-6 dark:bg-neutral-100 dark:text-neutral-900">
          <Icon className="size-5" aria-hidden />
        </span>
        <h3 className="mt-4 font-display text-[1.75rem] leading-tight text-neutral-900 dark:text-neutral-50">{title}</h3>
        <p className="mt-2 max-w-prose text-sm leading-relaxed text-neutral-600 dark:text-neutral-300">{text}</p>
      </div>
      <div aria-hidden className="relative mt-6 flex flex-1 items-end">
        <div className="w-full">{children}</div>
      </div>
    </motion.article>
  );
}

/** Restarts a small sequence every `ms` while the card is on screen. */
function useCycle(steps: number, ms: number) {
  const ref = useRef<HTMLDivElement>(null);
  const inView = useInView(ref, { margin: "-15% 0px" });
  const reduce = useReducedMotion();
  const [step, setStep] = useState(reduce ? steps - 1 : 0);
  useEffect(() => {
    if (reduce || !inView) return;
    const t = setInterval(() => setStep((s) => (s + 1) % steps), ms);
    return () => clearInterval(t);
  }, [inView, reduce, steps, ms]);
  return { ref, step: reduce ? steps - 1 : step, inView };
}

function TailorDemo() {
  const skills = ["Figma", "Design systems", "User research", "Prototyping", "A/B testing"];
  const { ref, step } = useCycle(skills.length + 2, 900);
  const added = Math.max(0, Math.min(step - 1, skills.length));
  const score = 62 + added * 5;
  return (
    <div ref={ref} className="grid grid-cols-1 items-center gap-5 rounded-2xl bg-neutral-50 p-4 sm:grid-cols-[auto_1fr] dark:bg-neutral-800/50">
      <div className="relative mx-auto size-24">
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
            transition={{ duration: 0.6, ease }}
          />
        </svg>
        <span className="absolute inset-0 grid place-items-center">
          <span className="text-center leading-none">
            <span className="block font-display text-3xl text-neutral-900 tabular-nums dark:text-neutral-50">{score}</span>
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
              layout
              animate={{ scale: on ? [1, 1.08, 1] : 1 }}
              transition={{ duration: 0.4 }}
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

function VisaDemo() {
  const { ref, step } = useCycle(4, 1300);
  const rows = [
    { text: "Sponsors visas", cls: "bg-emerald-100 text-emerald-800 dark:bg-emerald-900 dark:text-emerald-200" },
    { text: "212 H-1B filings · FY2025", cls: "bg-sky-100 text-sky-800 dark:bg-sky-900 dark:text-sky-200" },
    { text: "No visa sponsorship", cls: "bg-neutral-100 text-neutral-500 line-through decoration-neutral-400 dark:bg-neutral-800" },
  ];
  return (
    <div ref={ref} className="space-y-2">
      {rows.map((r, k) => (
        <motion.div
          key={r.text}
          animate={{ opacity: step > k ? 1 : 0.15, x: step > k ? 0 : -14 }}
          transition={{ duration: 0.5, ease }}
          className={`w-fit rounded-full px-3 py-1.5 text-xs font-medium ${r.cls}`}
        >
          {r.text}
        </motion.div>
      ))}
    </div>
  );
}

function WatchDemo() {
  const roles = [
    { co: "Juniper Labs", role: "Senior Product Designer" },
    { co: "Fieldnote", role: "Staff Frontend Engineer" },
    { co: "Harbor Health", role: "Analytics Lead" },
  ];
  const { ref, step } = useCycle(roles.length * 20, 2200);
  // The three latest alerts, newest first; each tick a new one slides in on top.
  const shown = [0, 1, 2].map((k) => ({ ...roles[(step - k + roles.length * 20) % roles.length], id: step - k }));
  return (
    <div ref={ref} className="space-y-2">
      <AnimatePresence initial={false} mode="popLayout">
        {shown.map((r, k) => (
        <motion.div
          key={r.id}
          layout
          initial={{ opacity: 0, y: -24, scale: 0.95 }}
          animate={{ opacity: 1 - k * 0.3, y: 0, scale: 1 - k * 0.03 }}
          exit={{ opacity: 0, y: 20, scale: 0.9 }}
          transition={{ type: "spring", stiffness: 240, damping: 24 }}
          className="flex items-center gap-3 rounded-2xl border border-neutral-200 bg-white p-3 shadow-sm dark:border-neutral-700 dark:bg-neutral-800"
        >
          <span className="relative grid size-9 place-items-center rounded-xl bg-amber-100 text-amber-800 dark:bg-amber-900 dark:text-amber-200">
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
    </div>
  );
}

function FormDemo() {
  const fields = [
    { label: "Full name", value: "Alex Rivera" },
    { label: "Email", value: "alex@example.com" },
    { label: "LinkedIn", value: "linkedin.com/in/alexrivera" },
    { label: "Why this role?", value: "I've spent four years building design systems…" },
  ];
  const { ref, step } = useCycle(fields.length + 3, 800);
  return (
    <div ref={ref} className="grid grid-cols-1 gap-4 rounded-2xl bg-neutral-50 p-4 sm:grid-cols-2 dark:bg-neutral-800/50">
      {fields.map((f, k) => {
        const filled = step > k;
        return (
          <div key={f.label} className={k === 3 ? "sm:col-span-2" : ""}>
            <p className="mb-1 text-[11px] text-neutral-500">{f.label}</p>
            <div className="relative h-9 overflow-hidden rounded-xl border border-neutral-200 bg-white px-3 text-sm leading-9 text-neutral-800 dark:border-neutral-700 dark:bg-neutral-900 dark:text-neutral-100">
              <motion.span
                className="block truncate"
                animate={{ clipPath: filled ? "inset(0 0% 0 0)" : "inset(0 100% 0 0)" }}
                transition={{ duration: 0.5, ease: "easeOut" }}
              >
                {f.value}
              </motion.span>
              {filled && (
                <motion.span
                  initial={{ scale: 0 }}
                  animate={{ scale: 1 }}
                  className="absolute top-1/2 right-2 grid size-5 -translate-y-1/2 place-items-center rounded-full bg-emerald-500 text-white"
                >
                  <Check className="size-3" strokeWidth={3} />
                </motion.span>
              )}
            </div>
          </div>
        );
      })}
    </div>
  );
}

function PrepDemo() {
  const cards = [
    { tag: "Behavioral", q: "Tell me about a project that didn't go as planned." },
    { tag: "Role", q: "How would you grow a design system across teams?" },
    { tag: "Ask them", q: "What does success look like in the first 90 days?" },
  ];
  // Stacked at rest; fanned out while the card is hovered.
  const fan = [
    "group-hover:-translate-y-2 group-hover:-rotate-2",
    "scale-[0.96] group-hover:translate-y-10 group-hover:scale-100 group-hover:rotate-1",
    "scale-[0.92] group-hover:translate-y-20 group-hover:scale-100 group-hover:rotate-2",
  ];
  return (
    <div className="relative h-40 transition-[height] duration-500 group-hover:h-60">
      {cards.map((c, k) => (
        <div
          key={c.tag}
          className={`absolute inset-x-2 rounded-2xl border border-neutral-200 bg-white p-4 shadow-sm transition-all duration-500 ease-[var(--ease-spring)] dark:border-neutral-700 dark:bg-neutral-800 ${fan[k]}`}
          style={{ top: `${k * 14}px`, zIndex: 3 - k }}
        >
          <span className="inline-flex items-center gap-1 rounded-full bg-amber-100 px-2 py-0.5 text-[10px] font-medium text-amber-800 dark:bg-amber-900 dark:text-amber-200">
            <FileText className="size-3" /> {c.tag}
          </span>
          <p className="mt-2 text-sm text-neutral-800 dark:text-neutral-100">{c.q}</p>
        </div>
      ))}
    </div>
  );
}

function ReportDemo() {
  const ref = useRef<HTMLDivElement>(null);
  const inView = useInView(ref, { once: true, margin: "-10% 0px" });
  const bars = [3, 5, 2, 7, 4, 9, 6];
  const days = ["M", "T", "W", "T", "F", "S", "S"];
  return (
    <div ref={ref} className="rounded-2xl bg-neutral-50 p-4 dark:bg-neutral-800/50">
      <div className="flex h-28 items-end gap-2">
        {bars.map((b, k) => (
          <div key={k} className="flex flex-1 flex-col items-center gap-1.5">
            <motion.div
              initial={{ height: 0 }}
              animate={{ height: inView ? `${(b / 9) * 100}%` : 0 }}
              transition={{ duration: 0.8, ease, delay: 0.1 + k * 0.07 }}
              className={`w-full max-w-6 rounded-t-md ${b === 9 ? "bg-amber-500 dark:bg-amber-400" : "bg-amber-300/70 dark:bg-amber-700"}`}
            />
          </div>
        ))}
      </div>
      <div className="mt-1.5 flex gap-2">
        {days.map((d, k) => (
          <span key={k} className="flex-1 text-center text-[10px] text-neutral-400">
            {d}
          </span>
        ))}
      </div>
    </div>
  );
}
