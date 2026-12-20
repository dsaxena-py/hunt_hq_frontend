"use client";

import { motion, useScroll, useTransform, type MotionValue } from "motion/react";
import { ArrowRight, Check, EyeOff, Globe2, Hand, Lock, ShieldCheck } from "lucide-react";
import Link from "next/link";
import { useEffect, useRef, useState, type ComponentType } from "react";

import { LogoMark } from "@/components/illustrations";
import { legal } from "@/lib/legal";
import { LIMIT_ROWS, PRICES, REGION_NAMES, REGION_TERMS, TIER_BLURBS, TIER_LIMITS, TIER_NAMES, formatPrice, periodLabel, savings } from "@/lib/plans";
import { countryName } from "@/lib/format";
import type { PaidTier, Region, RegionInfo, Tier } from "@/lib/types";
import { site } from "@/lib/site";

import { ScrubWords, SectionHead, frame, useScrubbed } from "./scroll";
import { EXTENSION } from "@/lib/features";

const promises = [
  EXTENSION
    ? { icon: Hand, title: "You approve every application", text: "Nothing goes to an employer until you say so, and it's sent from your own browser." }
    : { icon: Hand, title: "You send every application", text: "Nothing goes to an employer from Hunt HQ. Answers are drafts you review and submit yourself." },
  { icon: ShieldCheck, title: "No invented experience", text: "Claude only rewords what's on your resume. New skills are added only when you tick them." },
  { icon: EyeOff, title: "Self-ID stays yours", text: "Voluntary questions are answered only with the choice you saved, \"prefer not to say\" included." },
  { icon: Lock, title: "Your data isn't for sale", text: "We don't sell it or use it for ads, and you can delete your account yourself at any time." },
];

export function Promises() {
  const ref = useRef<HTMLUListElement>(null);
  const { scrollYProgress } = useScroll({ target: ref, offset: ["start 95%", "start 35%"] });
  const p = useScrubbed(scrollYProgress);
  return (
    <section className={`relative py-24 ${frame}`}>
      <SectionHead eyebrow="You stay in charge" title="Automation that" accent="knows its place." />
      <ul ref={ref} className="mt-14 grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-4">
        {promises.map((item, k) => (
          <PromiseCard key={item.title} {...item} k={k} p={p} />
        ))}
      </ul>
    </section>
  );
}

function PromiseCard({
  icon: Icon,
  title,
  text,
  k,
  p,
}: {
  icon: ComponentType<{ className?: string; "aria-hidden"?: boolean }>;
  title: string;
  text: string;
  k: number;
  p: MotionValue<number>;
}) {
  // Cards fly in from alternating sides, one after another.
  const at = [k * 0.12, k * 0.12 + 0.55];
  const side = k % 2 ? 1 : -1;
  const x = useTransform(p, at, [side * 140, 0]);
  const y = useTransform(p, at, [60, 0]);
  const rotate = useTransform(p, at, [side * 8, 0]);
  const opacity = useTransform(p, [at[0], at[0] + 0.3], [0, 1]);
  const iconRotate = useTransform(p, at, [-90, 0]);
  return (
    <motion.li
      style={{ x, y, rotate, opacity }}
      className="rounded-[24px] border border-neutral-200/80 bg-white/70 p-5 backdrop-blur dark:border-neutral-800 dark:bg-neutral-900/60"
    >
      <motion.span style={{ rotate: iconRotate }} className="grid size-10 place-items-center rounded-2xl bg-emerald-100 text-emerald-800 dark:bg-emerald-900 dark:text-emerald-200">
        <Icon className="size-5" aria-hidden />
      </motion.span>
      <h3 className="mt-4 text-base font-medium text-neutral-900 dark:text-neutral-50">{title}</h3>
      <p className="mt-1.5 text-sm leading-relaxed text-neutral-600 dark:text-neutral-300">{text}</p>
    </motion.li>
  );
}

const included = [
  "Fresh matching jobs every 4 hours",
  "Resume checks and tailored PDFs",
  "Applications prepared with cover letters",
  ...(EXTENSION ? ["Auto apply with the browser extension"] : ["Ghost-job checks and reply rates"]),
  "Company watchlist and instant alerts",
  "Interview prep and the weekly report",
];

export function Pricing() {
  const ref = useRef<HTMLDivElement>(null);
  const { scrollYProgress } = useScroll({ target: ref, offset: ["start 100%", "start 30%"] });
  const p = useScrubbed(scrollYProgress);
  const rotateX = useTransform(p, [0, 0.7], [28, 0]);
  const scale = useTransform(p, [0, 0.7], [0.86, 1]);
  const y = useTransform(p, [0, 0.7], [90, 0]);
  const opacity = useTransform(p, [0, 0.35], [0, 1]);
  const days = useTransform(p, [0.3, 0.75], [0, legal.trialDays]);
  const dayText = useTransform(days, (v) => String(Math.round(v)));

  return (
    <section id="pricing" className={`relative scroll-mt-24 py-24 ${frame}`}>
      <SectionHead
        eyebrow="Pricing"
        title="Start with"
        accent={`${legal.trialDays} days free.`}
        text="No card needed to start. After the trial, stay on Free or pick the plan that fits your search."
      />
      <div ref={ref} className="mt-14 [perspective:1400px]">
        <motion.div style={{ rotateX, scale, y, opacity }} className="glow-border relative mx-auto max-w-5xl origin-bottom rounded-[32px] p-px">
          <div className="relative grid grid-cols-1 gap-8 rounded-[31px] bg-white/95 p-8 sm:p-10 md:grid-cols-[1fr_1.2fr] lg:gap-14 lg:p-14 dark:bg-neutral-900/95">
            <div>
              <p className="text-sm font-medium text-neutral-500">Free trial</p>
              <p className="mt-2 font-display text-7xl leading-none text-neutral-900 tabular-nums dark:text-neutral-50">
                <span className="sr-only">{legal.trialDays}</span>
                <motion.span aria-hidden>{dayText}</motion.span>
                <span className="ml-2 text-2xl text-neutral-500">days</span>
              </p>
              <p className="mt-3 text-sm text-neutral-600 dark:text-neutral-300">
                Starter&apos;s features, with up to 10 prepared applications and 5 resume checks. Ask for more time from inside
                the app if you need it.
              </p>
              <a
                href={`${site.appUrl}/signup`}
                className="press group mt-8 inline-flex h-12 w-full items-center justify-center gap-2 rounded-full bg-neutral-900 px-6 text-[15px] font-medium text-neutral-50 hover:bg-neutral-800 dark:bg-neutral-100 dark:text-neutral-900 dark:hover:bg-white"
              >
                Start free
                <ArrowRight className="size-4 transition-transform duration-300 group-hover:translate-x-1" aria-hidden />
              </a>
            </div>
            <ul className="space-y-3 self-center">
              {included.map((t, k) => (
                <Included key={t} text={t} k={k} p={p} />
              ))}
            </ul>
          </div>
        </motion.div>
      </div>
      <PlanCards />
    </section>
  );
}

const tierOrder: Tier[] = ["free", "starter", "pro"];

/**
 * Free, Starter and Pro with the visitor's prices (US or India, from their
 * address through /region). Elsewhere: coming soon. Until the answer comes,
 * or if it doesn't, both price lists can be picked. Mirrors the app's /billing page.
 */
function PlanCards() {
  const ref = useRef<HTMLDivElement>(null);
  const { scrollYProgress } = useScroll({ target: ref, offset: ["start 95%", "start 40%"] });
  const p = useScrubbed(scrollYProgress);
  const [chosen, setChosen] = useState<Region>("us");
  const [months, setMonths] = useState<1 | 3>(1);
  const [market, setMarket] = useState<RegionInfo | null>(null);
  useEffect(() => {
    // The page itself stays static; the visitor's market is asked for after it loads.
    fetch("/region", { cache: "no-store" })
      .then((r) => (r.ok ? r.json() : null))
      .then((m: RegionInfo | null) => setMarket(m?.known ? m : null))
      .catch(() => {});
  }, []);
  const region: Region = market?.region || chosen;
  const toggle = (on: boolean) =>
    `rounded-full px-3.5 py-1.5 text-sm font-medium transition-colors ${on ? "bg-neutral-900 text-neutral-50 dark:bg-neutral-100 dark:text-neutral-900" : "text-neutral-600 hover:text-neutral-900 dark:text-neutral-400 dark:hover:text-white"}`;
  if (market && market.region === "") {
    return <ComingSoonCard country={market.country} />;
  }
  return (
    <div ref={ref} className="mx-auto mt-16 max-w-5xl">
      <div className="flex flex-wrap items-center justify-center gap-3">
        {market ? (
          <span className="text-sm text-neutral-500">Prices for {REGION_NAMES[region]}</span>
        ) : (
          <div role="radiogroup" aria-label="Prices for" className="inline-flex rounded-full border border-neutral-200 bg-white/70 p-1 dark:border-neutral-800 dark:bg-neutral-900/60">
            {(["us", "in"] as Region[]).map((r) => (
              <button key={r} type="button" role="radio" aria-checked={region === r} onClick={() => setChosen(r)} className={toggle(region === r)}>
                {REGION_NAMES[r]}
              </button>
            ))}
          </div>
        )}
        <div role="radiogroup" aria-label="Period" className="inline-flex rounded-full border border-neutral-200 bg-white/70 p-1 dark:border-neutral-800 dark:bg-neutral-900/60">
          {([1, 3] as const).map((m) => (
            <button key={m} type="button" role="radio" aria-checked={months === m} onClick={() => setMonths(m)} className={toggle(months === m)}>
              {m === 1 ? "1 month" : `3 months · save ${savings(region, "pro")}%`}
            </button>
          ))}
        </div>
      </div>
      <p className="mx-auto mt-3 max-w-2xl text-center text-sm text-neutral-500">{REGION_TERMS[region]}</p>
      <ul className="mt-8 grid grid-cols-1 gap-4 md:grid-cols-3">
        {tierOrder.map((tier, k) => (
          <PlanCard key={tier} tier={tier} region={region} months={months} k={k} p={p} />
        ))}
      </ul>
    </div>
  );
}

/** For visitors from a country Hunt HQ isn't open in yet. */
function ComingSoonCard({ country }: { country: string }) {
  const name = countryName(country) || "your country";
  return (
    <div className="mx-auto mt-16 max-w-2xl rounded-[28px] border border-neutral-200/80 bg-white/80 p-8 text-center backdrop-blur dark:border-neutral-800 dark:bg-neutral-900/60">
      <Globe2 className="mx-auto size-8 text-neutral-400" strokeWidth={1.5} aria-hidden />
      <h3 className="mt-4 font-display text-3xl">Coming soon in {name}.</h3>
      <p className="mt-3 text-[15px] text-neutral-600 dark:text-neutral-400">
        Hunt HQ finds jobs and sells plans in the United States and India for now. Create an account and ask for {name}: requests
        tell us where to open next.
      </p>
      <a
        href={`${site.appUrl}/signup`}
        className="press mt-6 inline-flex h-11 items-center justify-center gap-2 rounded-full bg-neutral-900 px-5 text-sm font-medium text-neutral-50 hover:bg-neutral-800 dark:bg-neutral-100 dark:text-neutral-900"
      >
        Request Hunt HQ in {name}
        <ArrowRight className="size-4" aria-hidden />
      </a>
    </div>
  );
}

function PlanCard({ tier, region, months, k, p }: { tier: Tier; region: Region; months: 1 | 3; k: number; p: MotionValue<number> }) {
  const at = [k * 0.15, k * 0.15 + 0.55];
  const y = useTransform(p, at, [80, 0]);
  const rotate = useTransform(p, at, [(k - 1) * 6, 0]);
  const opacity = useTransform(p, [at[0], at[0] + 0.3], [0, 1]);
  const featured = tier === "pro";
  const price = tier === "free" ? (region === "in" ? "₹0" : "$0") : formatPrice(PRICES[region][tier as PaidTier][months], region);
  return (
    <motion.li
      style={{ y, rotate, opacity }}
      className={`flex flex-col rounded-[28px] border p-7 ${
        featured
          ? "border-neutral-900 bg-neutral-900 text-neutral-100 dark:border-neutral-100 dark:bg-neutral-100 dark:text-neutral-900"
          : "border-neutral-200/80 bg-white/80 text-neutral-900 backdrop-blur dark:border-neutral-800 dark:bg-neutral-900/60 dark:text-neutral-50"
      }`}
    >
      <h3 className="font-display text-3xl">{TIER_NAMES[tier]}</h3>
      <p className={`mt-1 text-sm ${featured ? "opacity-75" : "text-neutral-500"}`}>{TIER_BLURBS[tier]}</p>
      <p className="mt-5 flex items-baseline gap-1.5">
        <span className="font-display text-5xl tabular-nums">{price}</span>
        <span className={`text-sm ${featured ? "opacity-75" : "text-neutral-500"}`}>{tier === "free" ? "forever" : periodLabel(months, region)}</span>
      </p>
      <ul className="mt-5 flex-1 space-y-2 text-sm">
        {LIMIT_ROWS.map((row) => {
          const n = TIER_LIMITS[tier][row.key];
          return (
            <li key={row.key} className={`flex items-start gap-2 ${n === 0 ? "opacity-50" : ""}`}>
              <Check className="mt-0.5 size-4 shrink-0" strokeWidth={2} aria-hidden />
              <span className="flex-1">{row.label}</span>
              <span className="font-medium tabular-nums">{n === 0 ? "None" : row.unit(tier, n)}</span>
            </li>
          );
        })}
      </ul>
      <a
        href={`${site.appUrl}/signup`}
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

function Included({ text, k, p }: { text: string; k: number; p: MotionValue<number> }) {
  const at = [0.4 + k * 0.08, 0.6 + k * 0.08];
  const x = useTransform(p, at, [30, 0]);
  const opacity = useTransform(p, at, [0, 1]);
  const tick = useTransform(p, [at[1] - 0.05, at[1]], [0, 1]);
  return (
    <motion.li style={{ x, opacity }} className="flex items-start gap-3 text-sm text-neutral-700 dark:text-neutral-200">
      <span className="mt-0.5 grid size-5 shrink-0 place-items-center rounded-full bg-emerald-100 text-emerald-700 dark:bg-emerald-900 dark:text-emerald-200">
        <motion.span style={{ scale: tick }} className="grid place-items-center">
          <Check className="size-3" strokeWidth={3} aria-hidden />
        </motion.span>
      </span>
      {text}
    </motion.li>
  );
}

export function FinalCta() {
  const ref = useRef<HTMLElement>(null);
  const { scrollYProgress } = useScroll({ target: ref, offset: ["start end", "end end"] });
  const p = useScrubbed(scrollYProgress);
  const sunY = useTransform(p, [0, 1], ["40%", "15%"]);
  const glow = useTransform(p, [0, 1], [0.2, 1]);
  const rays = useTransform(p, [0, 1], [0, 120]);
  const hills = useTransform(p, [0, 1], [50, 0]);
  const textO = useTransform(p, [0.6, 0.8], [0, 1]);
  const textY = useTransform(p, [0.6, 0.8], [20, 0]);
  const ctaO = useTransform(p, [0.72, 0.92], [0, 1]);
  const ctaY = useTransform(p, [0.72, 0.92], [30, 0]);
  const ctaS = useTransform(p, [0.72, 0.92], [0.9, 1]);

  return (
    <section ref={ref} className={`relative pt-12 pb-24 ${frame}`}>
      <div className="relative overflow-hidden rounded-[40px] border border-neutral-200/80 bg-gradient-to-b from-amber-50 via-neutral-50 to-emerald-50 px-6 pt-56 pb-20 text-center sm:px-12 dark:border-neutral-800 dark:from-neutral-900 dark:via-neutral-900 dark:to-neutral-950">
        <div aria-hidden className="paper-dots pointer-events-none absolute inset-0 opacity-60" />
        <motion.div aria-hidden style={{ top: sunY, opacity: glow }} className="pointer-events-none absolute left-1/2 size-48 -translate-x-1/2 -translate-y-1/2">
          <div className="absolute inset-0 rounded-full bg-amber-200/70 blur-3xl dark:bg-amber-700/30" />
          <svg viewBox="-80 -80 160 160" className="relative size-full">
            <motion.g style={{ rotate: rays }}>
              {Array.from({ length: 20 }, (_, n) => (
                <path key={n} d="M0 -52 V-64" stroke="var(--ill-clay-deep)" strokeWidth="2.5" strokeLinecap="round" transform={`rotate(${n * 18})`} />
              ))}
            </motion.g>
            <circle r="40" fill="var(--ill-clay)" stroke="var(--ill-ink)" strokeWidth="2" />
          </svg>
        </motion.div>
        <motion.svg aria-hidden style={{ y: hills }} viewBox="0 0 1200 200" preserveAspectRatio="none" className="pointer-events-none absolute inset-x-0 bottom-0 h-32 w-full">
          <path d="M0 140 Q260 60 560 120 T1200 100 V200 H0 Z" fill="var(--ill-sage)" />
          <path d="M300 170 Q620 110 900 150 T1300 140 V200 H300 Z" fill="var(--ill-sage-deep)" opacity="0.5" />
        </motion.svg>
        <div className="relative">
          <h2 className="mx-auto max-w-5xl font-display text-[clamp(2.6rem,6vw,6rem)] leading-[1] text-neutral-900 dark:text-neutral-50">
            <ScrubWords text="Tomorrow morning," progress={p} from={0.3} to={0.5} />
            <ScrubWords text="your board could be full." progress={p} from={0.45} to={0.7} className="text-neutral-500 italic dark:text-neutral-400" />
          </h2>
          <motion.p style={{ opacity: textO, y: textY }} className="mx-auto mt-5 max-w-xl text-base text-neutral-600 dark:text-neutral-300">
            Set up your searches tonight. Upload your resume, pick your roles, and let the morning do the rest.
          </motion.p>
          <motion.div style={{ opacity: ctaO, y: ctaY, scale: ctaS }} className="mt-9 flex flex-wrap justify-center gap-3 pb-10">
            <a
              href={`${site.appUrl}/signup`}
              className="press group inline-flex h-12 items-center gap-2 rounded-full bg-neutral-900 px-7 text-[15px] font-medium text-neutral-50 shadow-[0_12px_30px_-12px_rgb(31_28_25/0.7)] hover:bg-neutral-800 dark:bg-neutral-100 dark:text-neutral-900 dark:hover:bg-white"
            >
              Create your account
              <ArrowRight className="size-4 transition-transform duration-300 group-hover:translate-x-1" aria-hidden />
            </a>
            <a
              href={`${site.appUrl}/signin`}
              className="press inline-flex h-12 items-center rounded-full border border-neutral-300 bg-white/80 px-7 text-[15px] font-medium text-neutral-800 hover:border-neutral-400 hover:bg-white dark:border-neutral-700 dark:bg-neutral-900/70 dark:text-neutral-100"
            >
              I already have one
            </a>
          </motion.div>
        </div>
      </div>
    </section>
  );
}

export function LandingFooter({ onLanding = true }: { onLanding?: boolean }) {
  const base = onLanding ? "" : "/";
  return (
    <footer className={`flex flex-col items-start justify-between gap-6 border-t border-neutral-200/70 py-10 text-sm text-neutral-500 sm:flex-row sm:items-center dark:border-neutral-800 ${frame}`}>
      <div className="flex items-center gap-2.5">
        <LogoMark className="size-7 text-neutral-900 dark:text-neutral-100 dark:[--logo-fg:#1f1c19]" />
        <span className="font-display text-xl text-neutral-800 dark:text-neutral-100">Hunt HQ</span>
      </div>
      <nav aria-label="Footer" className="flex flex-wrap gap-x-6 gap-y-2">
        <a href={`${base}#features`} className="hover:text-neutral-900 dark:hover:text-neutral-100">Features</a>
        <a href={`${base}#pricing`} className="hover:text-neutral-900 dark:hover:text-neutral-100">Pricing</a>
        <Link href="/students" className="hover:text-neutral-900 dark:hover:text-neutral-100">For students</Link>
        <Link href="/blog" className="hover:text-neutral-900 dark:hover:text-neutral-100">Blog</Link>
        <a href="/privacy" className="hover:text-neutral-900 dark:hover:text-neutral-100">Privacy</a>
        <a href="/terms" className="hover:text-neutral-900 dark:hover:text-neutral-100">Terms</a>
        <a href={`${site.appUrl}/signin`} className="hover:text-neutral-900 dark:hover:text-neutral-100">Sign in</a>
      </nav>
    </footer>
  );
}
