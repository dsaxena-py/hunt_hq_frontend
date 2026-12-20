"use client";

import { motion, useScroll, useTransform, type MotionValue } from "motion/react";
import {
  ArrowRight,
  BookOpenCheck,
  CalendarClock,
  Check,
  FilePen,
  HandCoins,
  Hand,
  ListChecks,
  Lock,
  Mail,
  Plane,
  Quote,
  Scale,
  Search,
  ShieldCheck,
} from "lucide-react";
import { useEffect, useRef, useState, type ComponentType } from "react";

import { COLLEGE_COUNTRIES } from "@/lib/college";
import { legal } from "@/lib/legal";
import {
  COLLEGE_LIMIT_ROWS,
  COLLEGE_MONTHS,
  COLLEGE_PRICES,
  COLLEGE_REGION_TERMS,
  COLLEGE_TIER_BLURBS,
  COLLEGE_TIER_LIMITS,
  type CollegeMonths,
  collegeSavings,
  formatPrice,
  passLabel,
} from "@/lib/plans";
import { site } from "@/lib/site";
import type { PaidTier, Region, RegionInfo, Tier } from "@/lib/types";

import { ScrubWords, SectionHead, ease, frame, useScrubbed } from "./scroll";

/*
 * The College hunt landing page (hunthq.tech/students). Every claim here
 * must match what the app does; every section follows the scroll.
 */

const signup = `${site.appUrl}/signup?mode=college`;

/** Example rows in the hero's shortlist (illustrative, not real data). */
const example = [
  { name: "MSc Data Science", where: "United Kingdom", due: "Due in 12 days", tone: "amber" },
  { name: "MS Computer Science", where: "United States", due: "Due in 26 days", tone: "neutral" },
  { name: "MSc Robotics", where: "Germany", due: "Submitted", tone: "green" },
] as const;

export function CollegeHero() {
  const ref = useRef<HTMLElement>(null);
  const { scrollYProgress } = useScroll({ target: ref, offset: ["start start", "end start"] });
  const p = useScrubbed(scrollYProgress);
  const textY = useTransform(p, [0, 1], [0, -80]);
  const textO = useTransform(p, [0, 0.8], [1, 0]);
  const cardsY = useTransform(p, [0, 1], [0, 60]);
  const tilt = useTransform(p, [0, 1], [0, -4]);
  return (
    <section ref={ref} id="top" className={`relative pt-32 pb-16 sm:pt-40 ${frame}`}>
      <div className="grid items-center gap-12 lg:grid-cols-[1.1fr_1fr]">
        <motion.div style={{ y: textY, opacity: textO }}>
          <p className="text-xs font-medium tracking-[0.22em] text-amber-700 uppercase dark:text-amber-400">Hunt HQ for students</p>
          <h1 className="mt-4 font-display text-[clamp(2.8rem,6vw,5.6rem)] leading-[0.98] text-neutral-900 dark:text-neutral-50">
            Every program, every deadline, <em className="text-neutral-500 dark:text-neutral-400">one place.</em>
          </h1>
          <p className="mt-6 max-w-xl text-lg leading-relaxed text-neutral-600 dark:text-neutral-300">
            For students heading to the US, the UK, Canada, Australia, Germany or India. Shortlist programs, have their pages read
            for deadlines and requirements, write your essays from your own facts, and compare your offers when they come in.
          </p>
          <div className="mt-8 flex flex-wrap gap-3">
            <a
              href={signup}
              className="press group inline-flex h-12 items-center gap-2 rounded-full bg-neutral-900 px-7 text-[15px] font-medium text-neutral-50 shadow-[0_12px_30px_-12px_rgb(31_28_25/0.7)] hover:bg-neutral-800 dark:bg-neutral-100 dark:text-neutral-900 dark:hover:bg-white"
            >
              Start free
              <ArrowRight className="size-4 transition-transform duration-300 group-hover:translate-x-1" aria-hidden />
            </a>
            <a
              href="#how"
              className="press inline-flex h-12 items-center rounded-full border border-neutral-300 bg-white/80 px-7 text-[15px] font-medium text-neutral-800 hover:border-neutral-400 dark:border-neutral-700 dark:bg-neutral-900/70 dark:text-neutral-100"
            >
              How it works
            </a>
          </div>
          <p className="mt-4 text-sm text-neutral-500">{legal.trialDays} days free. No card needed to start.</p>
        </motion.div>
        <motion.div style={{ y: cardsY, rotate: tilt }} aria-hidden className="relative mx-auto w-full max-w-md">
          <div className="rounded-[28px] border border-neutral-200/80 bg-white/85 p-5 shadow-[0_30px_60px_-30px_rgb(31_28_25/0.45)] backdrop-blur dark:border-neutral-800 dark:bg-neutral-900/80">
            <p className="text-xs font-medium tracking-[0.18em] text-neutral-500 uppercase">Your shortlist · example</p>
            <ul className="mt-4 space-y-3">
              {example.map((e, n) => (
                <motion.li
                  key={e.name}
                  initial={{ opacity: 0, x: 30 }}
                  animate={{ opacity: 1, x: 0 }}
                  transition={{ delay: 0.3 + n * 0.12, duration: 0.6, ease }}
                  className="flex items-center gap-3 rounded-2xl border border-neutral-200/80 px-4 py-3 dark:border-neutral-800"
                >
                  <span className="grid size-9 place-items-center rounded-full bg-neutral-100 dark:bg-neutral-800">
                    <BookOpenCheck className="size-4 text-neutral-500" />
                  </span>
                  <span className="min-w-0 flex-1">
                    <span className="block text-sm font-medium">{e.name}</span>
                    <span className="block text-xs text-neutral-500">{e.where}</span>
                  </span>
                  <span
                    className={`rounded-full px-2.5 py-0.5 text-xs font-medium ${
                      e.tone === "amber"
                        ? "bg-amber-50 text-amber-800 dark:bg-amber-950 dark:text-amber-300"
                        : e.tone === "green"
                          ? "bg-emerald-50 text-emerald-700 dark:bg-emerald-950 dark:text-emerald-300"
                          : "bg-neutral-100 text-neutral-700 dark:bg-neutral-800 dark:text-neutral-300"
                    }`}
                  >
                    {e.due}
                  </span>
                </motion.li>
              ))}
            </ul>
          </div>
        </motion.div>
      </div>
    </section>
  );
}

/** The six countries, sliding past as the page scrolls. */
export function CountryBand() {
  const ref = useRef<HTMLDivElement>(null);
  const { scrollYProgress } = useScroll({ target: ref, offset: ["start end", "end start"] });
  const p = useScrubbed(scrollYProgress);
  const x = useTransform(p, [0, 1], ["6%", "-6%"]);
  return (
    <div ref={ref} className={`py-8 ${frame}`}>
      <p className="text-center text-sm text-neutral-500">Study in</p>
      <motion.ul style={{ x }} className="mt-3 flex flex-wrap justify-center gap-x-8 gap-y-2">
        {COLLEGE_COUNTRIES.map((c) => (
          <li key={c.code} className="font-display text-3xl text-neutral-800 sm:text-4xl dark:text-neutral-200">
            {c.name}
          </li>
        ))}
      </motion.ul>
    </div>
  );
}

type Icon = ComponentType<{ className?: string; strokeWidth?: number; "aria-hidden"?: boolean }>;

const steps: { icon: Icon; title: string; text: string }[] = [
  {
    icon: Search,
    title: "Shortlist",
    text: "Search a directory of universities in the six countries, add one yourself, or paste a program page's link.",
  },
  {
    icon: Quote,
    title: "Read the page",
    text: "Claude reads the program page you linked and lists its deadlines, fees, tests and documents, each with the page's own words. Nothing changes until you confirm.",
  },
  {
    icon: FilePen,
    title: "Write",
    text: "Essay reviews point at your own sentences. A first draft uses only the facts you list and marks what's missing in [brackets].",
  },
  {
    icon: Scale,
    title: "Decide",
    text: "Put your offers side by side with the costs you enter and the scholarships you've won, and follow each country's visa steps.",
  },
];

export function CollegeSteps() {
  return (
    <section id="how" className={`scroll-mt-24 py-20 ${frame}`}>
      <SectionHead eyebrow="How it works" title="From a long list" accent="to the one you accept." />
      <ol className="mx-auto mt-14 grid max-w-6xl gap-4 md:grid-cols-2 lg:grid-cols-4">
        {steps.map((s, k) => (
          <Step key={s.title} {...s} k={k} />
        ))}
      </ol>
    </section>
  );
}

function Step({ icon: Icon, title, text, k }: { icon: Icon; title: string; text: string; k: number }) {
  const ref = useRef<HTMLLIElement>(null);
  const { scrollYProgress } = useScroll({ target: ref, offset: ["start 100%", "start 55%"] });
  const p = useScrubbed(scrollYProgress);
  const y = useTransform(p, [0, 1], [60 + k * 20, 0]);
  const opacity = useTransform(p, [0, 0.6], [0, 1]);
  return (
    <motion.li ref={ref} style={{ y, opacity }} className="rounded-[28px] border border-neutral-200/80 bg-white/80 p-6 backdrop-blur dark:border-neutral-800 dark:bg-neutral-900/60">
      <span className="flex items-center justify-between">
        <span className="grid size-11 place-items-center rounded-full bg-neutral-900 text-neutral-50 dark:bg-neutral-100 dark:text-neutral-900">
          <Icon className="size-5" strokeWidth={1.8} aria-hidden />
        </span>
        <span className="font-display text-4xl text-neutral-300 dark:text-neutral-700">{k + 1}</span>
      </span>
      <h3 className="mt-5 font-display text-3xl">{title}</h3>
      <p className="mt-2 text-sm leading-relaxed text-neutral-600 dark:text-neutral-300">{text}</p>
    </motion.li>
  );
}

const features: { icon: Icon; title: string; text: string }[] = [
  { icon: CalendarClock, title: "Deadline reminders", text: "An email 14, 7 and 2 days before each deadline you track, including scholarships and the date to answer an offer." },
  { icon: ListChecks, title: "A checklist per program", text: "Built from the details you confirm: documents, tests and fees, plus your own steps." },
  { icon: Mail, title: "Recommendation letters", text: "Track who writes for which program. You send each request yourself; Hunt HQ never contacts them." },
  { icon: HandCoins, title: "Scholarships", text: "Amounts, deadlines and where each one stands. Awarded ones count when you compare offers." },
  { icon: Plane, title: "Visa steps", text: "The general student visa steps for each country, with links to the official pages. Not immigration advice." },
  { icon: Scale, title: "Compare offers", text: "Tuition and living costs for the whole program, in each program's own currency, minus your scholarships." },
];

export function CollegeFeatures() {
  const ref = useRef<HTMLUListElement>(null);
  const { scrollYProgress } = useScroll({ target: ref, offset: ["start 95%", "end 70%"] });
  const p = useScrubbed(scrollYProgress);
  return (
    <section id="features" className={`scroll-mt-24 py-20 ${frame}`}>
      <SectionHead eyebrow="Features" title="Everything an application needs," accent="kept in step." />
      <ul ref={ref} className="mx-auto mt-14 grid max-w-6xl gap-4 sm:grid-cols-2 lg:grid-cols-3">
        {features.map((f, k) => (
          <Feature key={f.title} {...f} k={k} p={p} />
        ))}
      </ul>
    </section>
  );
}

function Feature({ icon: Icon, title, text, k, p }: { icon: Icon; title: string; text: string; k: number; p: MotionValue<number> }) {
  const at = [k * 0.1, k * 0.1 + 0.4];
  const opacity = useTransform(p, at, [0, 1]);
  const scale = useTransform(p, at, [0.92, 1]);
  return (
    <motion.li style={{ opacity, scale }} className="rounded-[24px] border border-neutral-200/80 bg-white/70 p-6 dark:border-neutral-800 dark:bg-neutral-900/50">
      <Icon className="size-6 text-amber-700 dark:text-amber-400" strokeWidth={1.6} aria-hidden />
      <h3 className="mt-4 text-lg font-medium">{title}</h3>
      <p className="mt-1.5 text-sm leading-relaxed text-neutral-600 dark:text-neutral-300">{text}</p>
    </motion.li>
  );
}

const promises: { icon: Icon; title: string; text: string }[] = [
  { icon: ShieldCheck, title: "Nothing invented", text: "Page details are kept only if Claude can quote them from the page, and drafts use only facts you give." },
  { icon: Hand, title: "You apply yourself", text: "Hunt HQ never applies to universities or contacts anyone for you." },
  { icon: Lock, title: "Your data isn't for sale", text: "We don't sell it or use it for ads, and you can delete your account yourself at any time." },
];

export function CollegePromises() {
  const ref = useRef<HTMLDivElement>(null);
  const { scrollYProgress } = useScroll({ target: ref, offset: ["start 90%", "start 40%"] });
  const p = useScrubbed(scrollYProgress);
  return (
    <section className={`py-20 ${frame}`}>
      <SectionHead eyebrow="Our promises" title="Your application," accent="in your words." size="sm" />
      <div ref={ref} className="mx-auto mt-12 grid max-w-5xl gap-4 md:grid-cols-3">
        {promises.map((x, k) => (
          <PromiseCard key={x.title} {...x} k={k} p={p} />
        ))}
      </div>
    </section>
  );
}

function PromiseCard({ icon: Icon, title, text, k, p }: { icon: Icon; title: string; text: string; k: number; p: MotionValue<number> }) {
  const at = [k * 0.15, k * 0.15 + 0.5];
  const y = useTransform(p, at, [40, 0]);
  const opacity = useTransform(p, at, [0, 1]);
  return (
    <motion.div style={{ y, opacity }} className="rounded-[24px] bg-neutral-900 p-6 text-neutral-100 dark:bg-neutral-100 dark:text-neutral-900">
      <Icon className="size-6 opacity-80" strokeWidth={1.6} aria-hidden />
      <h3 className="mt-4 font-display text-2xl">{title}</h3>
      <p className="mt-1.5 text-sm leading-relaxed opacity-80">{text}</p>
    </motion.div>
  );
}

const tiers: Tier[] = ["free", "starter", "pro"];
const tierName: Record<Tier, string> = { free: "Free", trial: "Trial", starter: "College Starter", pro: "College Pro" };

/** College plans: rupees in India, US dollars everywhere else. */
export function CollegePricing() {
  const ref = useRef<HTMLDivElement>(null);
  const { scrollYProgress } = useScroll({ target: ref, offset: ["start 95%", "start 40%"] });
  const p = useScrubbed(scrollYProgress);
  const [chosen, setChosen] = useState<Region>("us");
  const [months, setMonths] = useState<CollegeMonths>(6);
  const [market, setMarket] = useState<Region | null>(null);
  useEffect(() => {
    // The page stays static; the visitor's country is asked for after it loads.
    fetch("/region", { cache: "no-store" })
      .then((r) => (r.ok ? r.json() : null))
      .then((m: RegionInfo | null) => m?.known && setMarket(m.country === "IN" ? "in" : "us"))
      .catch(() => {});
  }, []);
  const region = market ?? chosen;
  const toggle = (on: boolean) =>
    `rounded-full px-3.5 py-1.5 text-sm font-medium transition-colors ${on ? "bg-neutral-900 text-neutral-50 dark:bg-neutral-100 dark:text-neutral-900" : "text-neutral-600 hover:text-neutral-900 dark:text-neutral-400 dark:hover:text-white"}`;
  return (
    <section id="pricing" className={`scroll-mt-24 py-20 ${frame}`}>
      <SectionHead
        eyebrow="Pricing"
        title="Start with"
        accent={`${legal.trialDays} days free.`}
        text={`No card needed to start. The trial has College Starter's limits; after it, stay on Free or pick a plan. Plans can be bought from any country.`}
      />
      <div ref={ref} className="mx-auto mt-12 max-w-5xl">
        <div className="flex flex-wrap items-center justify-center gap-3">
          {market ? (
            <span className="text-sm text-neutral-500">{region === "in" ? "Prices in rupees" : "Prices in US dollars"}</span>
          ) : (
            <div role="radiogroup" aria-label="Prices in" className="inline-flex rounded-full border border-neutral-200 bg-white/70 p-1 dark:border-neutral-800 dark:bg-neutral-900/60">
              {(["us", "in"] as Region[]).map((r) => (
                <button key={r} type="button" role="radio" aria-checked={region === r} onClick={() => setChosen(r)} className={toggle(region === r)}>
                  {r === "in" ? "India" : "Elsewhere"}
                </button>
              ))}
            </div>
          )}
          <div role="radiogroup" aria-label="Period" className="inline-flex rounded-full border border-neutral-200 bg-white/70 p-1 dark:border-neutral-800 dark:bg-neutral-900/60">
            {COLLEGE_MONTHS.map((m) => (
              <button key={m} type="button" role="radio" aria-checked={months === m} onClick={() => setMonths(m)} className={toggle(months === m)}>
                {m === 1 ? "1 month" : m === 6 ? `Season · 6 months` : `${m} months`}
              </button>
            ))}
          </div>
        </div>
        <p className="mx-auto mt-3 max-w-2xl text-center text-sm text-neutral-500">
          {COLLEGE_REGION_TERMS[region]}
        </p>
        <ul className="mt-8 grid grid-cols-1 gap-4 md:grid-cols-3">
          {tiers.map((tier, k) => (
            <PlanCard key={tier} tier={tier} region={region} months={months} k={k} p={p} />
          ))}
        </ul>
      </div>
    </section>
  );
}

function PlanCard({ tier, region, months, k, p }: { tier: Tier; region: Region; months: CollegeMonths; k: number; p: MotionValue<number> }) {
  const at = [k * 0.15, k * 0.15 + 0.55];
  const y = useTransform(p, at, [70, 0]);
  const opacity = useTransform(p, [at[0], at[0] + 0.3], [0, 1]);
  const featured = tier === "pro";
  const price = tier === "free" ? (region === "in" ? "₹0" : "$0") : formatPrice(COLLEGE_PRICES[region][tier as PaidTier][months], region);
  return (
    <motion.li
      style={{ y, opacity }}
      className={`flex flex-col rounded-[28px] border p-7 ${
        featured
          ? "border-neutral-900 bg-neutral-900 text-neutral-100 dark:border-neutral-100 dark:bg-neutral-100 dark:text-neutral-900"
          : "border-neutral-200/80 bg-white/80 text-neutral-900 backdrop-blur dark:border-neutral-800 dark:bg-neutral-900/60 dark:text-neutral-50"
      }`}
    >
      <h3 className="font-display text-3xl">{tierName[tier]}</h3>
      <p className={`mt-1 text-sm ${featured ? "opacity-75" : "text-neutral-500"}`}>{COLLEGE_TIER_BLURBS[tier]}</p>
      <p className="mt-5 flex items-baseline gap-1.5">
        <span className="font-display text-5xl tabular-nums">{price}</span>
        <span className={`text-sm ${featured ? "opacity-75" : "text-neutral-500"}`}>{tier === "free" ? "forever" : passLabel(months)}</span>
      </p>
      {tier !== "free" && months > 1 && (
        <p className={`mt-1 text-sm ${featured ? "opacity-75" : "text-neutral-500"}`}>
          Save {collegeSavings(region, tier as PaidTier, months)}% over paying monthly
        </p>
      )}
      <ul className="mt-5 flex-1 space-y-2 text-sm">
        {COLLEGE_LIMIT_ROWS.map((row) => (
          <li key={row.key} className="flex items-start gap-2">
            <Check className="mt-0.5 size-4 shrink-0" strokeWidth={2} aria-hidden />
            <span className="flex-1">{row.label}</span>
            <span className="font-medium tabular-nums">{row.unit(tier, COLLEGE_TIER_LIMITS[tier][row.key])}</span>
          </li>
        ))}
      </ul>
      <a
        href={signup}
        className={`press mt-6 inline-flex h-11 items-center justify-center rounded-full px-5 text-sm font-medium ${
          featured
            ? "bg-neutral-50 text-neutral-900 hover:bg-white dark:bg-neutral-900 dark:text-neutral-50"
            : "border border-neutral-300 bg-white/80 text-neutral-800 hover:border-neutral-400 dark:border-neutral-700 dark:bg-neutral-900/70 dark:text-neutral-100"
        }`}
      >
        {tier === "free" ? "Start free" : "Start with the free trial"}
      </a>
    </motion.li>
  );
}

export function CollegeCta() {
  const ref = useRef<HTMLElement>(null);
  const { scrollYProgress } = useScroll({ target: ref, offset: ["start end", "end end"] });
  const p = useScrubbed(scrollYProgress);
  const ctaO = useTransform(p, [0.6, 0.9], [0, 1]);
  const ctaY = useTransform(p, [0.6, 0.9], [24, 0]);
  return (
    <section ref={ref} className={`pt-8 pb-24 ${frame}`}>
      <div className="relative overflow-hidden rounded-[40px] border border-neutral-200/80 bg-gradient-to-b from-sky-50 via-neutral-50 to-amber-50 px-6 py-24 text-center sm:px-12 dark:border-neutral-800 dark:from-neutral-900 dark:via-neutral-900 dark:to-neutral-950">
        <div aria-hidden className="paper-dots pointer-events-none absolute inset-0 opacity-60" />
        <div className="relative">
          <h2 className="mx-auto max-w-4xl font-display text-[clamp(2.4rem,5.4vw,5.2rem)] leading-[1] text-neutral-900 dark:text-neutral-50">
            <ScrubWords text="Your shortlist," progress={p} from={0.2} to={0.45} />
            <ScrubWords text="ready before the first deadline." progress={p} from={0.4} to={0.65} className="text-neutral-500 italic dark:text-neutral-400" />
          </h2>
          <motion.div style={{ opacity: ctaO, y: ctaY }} className="mt-9 flex flex-wrap justify-center gap-3">
            <a
              href={signup}
              className="press group inline-flex h-12 items-center gap-2 rounded-full bg-neutral-900 px-7 text-[15px] font-medium text-neutral-50 hover:bg-neutral-800 dark:bg-neutral-100 dark:text-neutral-900 dark:hover:bg-white"
            >
              Create your account
              <ArrowRight className="size-4 transition-transform duration-300 group-hover:translate-x-1" aria-hidden />
            </a>
            <a
              href={`${site.appUrl}/signin`}
              className="press inline-flex h-12 items-center rounded-full border border-neutral-300 bg-white/80 px-7 text-[15px] font-medium text-neutral-800 hover:border-neutral-400 dark:border-neutral-700 dark:bg-neutral-900/70 dark:text-neutral-100"
            >
              I already have one
            </a>
          </motion.div>
        </div>
      </div>
    </section>
  );
}
