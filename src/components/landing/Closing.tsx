"use client";

import { motion, useScroll, useTransform } from "motion/react";
import { ArrowRight, Check, EyeOff, Hand, Lock, ShieldCheck } from "lucide-react";
import { useRef } from "react";

import { LogoMark } from "@/components/illustrations";
import { legal } from "@/lib/legal";
import { site } from "@/lib/site";

import { SectionHead } from "./HowItWorks";

const ease = [0.2, 0.7, 0.2, 1] as const;

const promises = [
  { icon: Hand, title: "You approve every application", text: "Nothing goes to an employer until you say so, and it's sent from your own browser." },
  { icon: ShieldCheck, title: "No invented experience", text: "Claude only rewords what's on your resume. New skills are added only when you tick them." },
  { icon: EyeOff, title: "Self-ID stays yours", text: "Voluntary questions are answered only with the choice you saved, \"prefer not to say\" included." },
  { icon: Lock, title: "Your data isn't for sale", text: "We don't sell it or use it for ads, and you can ask us to delete your account at any time." },
];

export function Promises() {
  return (
    <section className="relative mx-auto max-w-6xl px-4 py-24 sm:px-6">
      <SectionHead eyebrow="You stay in charge" title={<>Automation that <em>knows its place.</em></>} />
      <ul className="mt-14 grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
        {promises.map(({ icon: Icon, title, text }, k) => (
          <motion.li
            key={title}
            initial={{ opacity: 0, y: 30, rotate: k % 2 ? 1.5 : -1.5 }}
            whileInView={{ opacity: 1, y: 0, rotate: 0 }}
            viewport={{ once: true, margin: "-10% 0px" }}
            transition={{ duration: 0.7, ease, delay: k * 0.08 }}
            className="lift rounded-[24px] border border-neutral-200/80 bg-white/70 p-5 backdrop-blur dark:border-neutral-800 dark:bg-neutral-900/60"
          >
            <span className="grid size-10 place-items-center rounded-2xl bg-emerald-100 text-emerald-800 dark:bg-emerald-900 dark:text-emerald-200">
              <Icon className="size-5" aria-hidden />
            </span>
            <h3 className="mt-4 text-base font-medium text-neutral-900 dark:text-neutral-50">{title}</h3>
            <p className="mt-1.5 text-sm leading-relaxed text-neutral-600 dark:text-neutral-300">{text}</p>
          </motion.li>
        ))}
      </ul>
    </section>
  );
}

const included = [
  "Fresh matching jobs every morning",
  "Resume checks and tailored PDFs",
  "Applications prepared with cover letters",
  "Auto apply with the browser extension",
  "Company watchlist and instant alerts",
  "Interview prep and the weekly report",
];

export function Pricing() {
  return (
    <section id="pricing" className="relative mx-auto max-w-6xl scroll-mt-24 px-4 py-24 sm:px-6">
      <SectionHead
        eyebrow="Pricing"
        title={<>Try everything, <em>free for {legal.trialDays} days.</em></>}
        text="No card needed to start. Paid plans are on the way, and we'll tell you before anything changes."
      />
      <motion.div
        initial={{ opacity: 0, y: 40, scale: 0.97 }}
        whileInView={{ opacity: 1, y: 0, scale: 1 }}
        viewport={{ once: true, margin: "-10% 0px" }}
        transition={{ duration: 0.8, ease }}
        className="glow-border relative mx-auto mt-14 max-w-3xl rounded-[32px] p-px"
      >
        <div className="relative grid gap-8 rounded-[31px] bg-white/95 p-8 sm:p-10 md:grid-cols-[1fr_1.2fr] dark:bg-neutral-900/95">
          <div>
            <p className="text-sm font-medium text-neutral-500">Free trial</p>
            <p className="mt-2 font-display text-7xl leading-none text-neutral-900 dark:text-neutral-50">
              {legal.trialDays}
              <span className="ml-2 text-2xl text-neutral-500">days</span>
            </p>
            <p className="mt-3 text-sm text-neutral-600 dark:text-neutral-300">Every feature included. Ask for more time from inside the app if you need it.</p>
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
              <motion.li
                key={t}
                initial={{ opacity: 0, x: 20 }}
                whileInView={{ opacity: 1, x: 0 }}
                viewport={{ once: true }}
                transition={{ duration: 0.5, ease, delay: 0.2 + k * 0.06 }}
                className="flex items-start gap-3 text-sm text-neutral-700 dark:text-neutral-200"
              >
                <span className="mt-0.5 grid size-5 shrink-0 place-items-center rounded-full bg-emerald-100 text-emerald-700 dark:bg-emerald-900 dark:text-emerald-200">
                  <Check className="size-3" strokeWidth={3} aria-hidden />
                </span>
                {t}
              </motion.li>
            ))}
          </ul>
        </div>
      </motion.div>
    </section>
  );
}

export function FinalCta() {
  const ref = useRef<HTMLElement>(null);
  const { scrollYProgress } = useScroll({ target: ref, offset: ["start end", "end end"] });
  const sunY = useTransform(scrollYProgress, [0, 1], ["34%", "15%"]);
  const glow = useTransform(scrollYProgress, [0, 1], [0.2, 1]);

  return (
    <section ref={ref} className="relative mx-auto max-w-6xl px-4 pt-12 pb-24 sm:px-6">
      <div className="relative overflow-hidden rounded-[40px] border border-neutral-200/80 bg-gradient-to-b from-amber-50 via-neutral-50 to-emerald-50 px-6 pt-56 pb-20 text-center sm:px-12 dark:border-neutral-800 dark:from-neutral-900 dark:via-neutral-900 dark:to-neutral-950">
        <div aria-hidden className="paper-dots pointer-events-none absolute inset-0 opacity-60" />
        <motion.div aria-hidden style={{ top: sunY, opacity: glow }} className="pointer-events-none absolute left-1/2 size-48 -translate-x-1/2 -translate-y-1/2">
          <div className="absolute inset-0 rounded-full bg-amber-200/70 blur-3xl dark:bg-amber-700/30" />
          <svg viewBox="-80 -80 160 160" className="relative size-full">
            <g className="ill-spin">
              {Array.from({ length: 20 }, (_, n) => (
                <path key={n} d="M0 -52 V-64" stroke="var(--ill-clay-deep)" strokeWidth="2.5" strokeLinecap="round" transform={`rotate(${n * 18})`} />
              ))}
            </g>
            <circle r="40" fill="var(--ill-clay)" stroke="var(--ill-ink)" strokeWidth="2" />
          </svg>
        </motion.div>
        <svg aria-hidden viewBox="0 0 1200 200" preserveAspectRatio="none" className="pointer-events-none absolute inset-x-0 bottom-0 h-32 w-full">
          <path d="M0 140 Q260 60 560 120 T1200 100 V200 H0 Z" fill="var(--ill-sage)" />
          <path d="M300 170 Q620 110 900 150 T1300 140 V200 H300 Z" fill="var(--ill-sage-deep)" opacity="0.5" />
        </svg>
        <div className="relative">
          <motion.h2
            initial={{ opacity: 0, y: 30 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true }}
            transition={{ duration: 0.8, ease }}
            className="mx-auto max-w-3xl font-display text-[clamp(2.6rem,6vw,4.6rem)] leading-[1] text-neutral-900 dark:text-neutral-50"
          >
            Tomorrow at 8:45, <em className="text-neutral-500 dark:text-neutral-400">your board could be full.</em>
          </motion.h2>
          <motion.p
            initial={{ opacity: 0, y: 16 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true }}
            transition={{ duration: 0.7, ease, delay: 0.1 }}
            className="mx-auto mt-5 max-w-xl text-base text-neutral-600 dark:text-neutral-300"
          >
            Set up your searches tonight. Upload your resume, pick your roles, and let the morning do the rest.
          </motion.p>
          <motion.div
            initial={{ opacity: 0, y: 16 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true }}
            transition={{ duration: 0.7, ease, delay: 0.2 }}
            className="mt-9 flex flex-wrap justify-center gap-3 pb-10"
          >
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

export function LandingFooter() {
  return (
    <footer className="mx-auto flex max-w-6xl flex-col items-start justify-between gap-6 border-t border-neutral-200/70 px-4 py-10 text-sm text-neutral-500 sm:flex-row sm:items-center sm:px-6 dark:border-neutral-800">
      <div className="flex items-center gap-2.5">
        <LogoMark className="size-7 text-neutral-900 dark:text-neutral-100 dark:[--logo-fg:#1f1c19]" />
        <span className="font-display text-xl text-neutral-800 dark:text-neutral-100">Hunt HQ</span>
      </div>
      <nav aria-label="Footer" className="flex flex-wrap gap-x-6 gap-y-2">
        <a href="#features" className="hover:text-neutral-900 dark:hover:text-neutral-100">Features</a>
        <a href="#pricing" className="hover:text-neutral-900 dark:hover:text-neutral-100">Pricing</a>
        <a href="/privacy" className="hover:text-neutral-900 dark:hover:text-neutral-100">Privacy</a>
        <a href="/terms" className="hover:text-neutral-900 dark:hover:text-neutral-100">Terms</a>
        <a href={`${site.appUrl}/signin`} className="hover:text-neutral-900 dark:hover:text-neutral-100">Sign in</a>
      </nav>
    </footer>
  );
}
