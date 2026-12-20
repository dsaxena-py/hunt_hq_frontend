"use client";

import { AnimatePresence, motion, useMotionValueEvent, useScroll, useSpring } from "motion/react";
import { ArrowRight, Menu, X } from "lucide-react";
import { useEffect, useState } from "react";

import { LogoMark } from "@/components/illustrations";
import { site } from "@/lib/site";

const sections = [
  { href: "#how", label: "How it works" },
  { href: "#features", label: "Features" },
  { href: "#day", label: "Your day" },
  { href: "#pricing", label: "Pricing" },
];

/** Section links point at the landing page; on other pages (the blog) they go back to it. The students page has its own. */
function navLinks(onLanding: boolean, students: boolean) {
  if (students) {
    return [
      { href: "#how", label: "How it works" },
      { href: "#features", label: "Features" },
      { href: "#pricing", label: "Pricing" },
      { href: "/", label: "For job seekers" },
      { href: "/blog", label: "Blog" },
    ];
  }
  const base = onLanding ? "" : "/";
  return [...sections.map((l) => ({ ...l, href: base + l.href })), { href: "/students", label: "For students" }, { href: "/blog", label: "Blog" }];
}

/** Top bar: slides in, turns frosted once the page scrolls, and shows reading progress. */
export function LandingNav({ onLanding = true, students = false }: { onLanding?: boolean; students?: boolean }) {
  const links = navLinks(onLanding, students);
  const { scrollY, scrollYProgress } = useScroll();
  const progress = useSpring(scrollYProgress, { stiffness: 140, damping: 30, mass: 0.3 });
  const [scrolled, setScrolled] = useState(false);
  const [open, setOpen] = useState(false);
  useMotionValueEvent(scrollY, "change", (y) => setScrolled(y > 24));

  useEffect(() => {
    if (!open) return;
    const close = (e: KeyboardEvent) => e.key === "Escape" && setOpen(false);
    window.addEventListener("keydown", close);
    return () => window.removeEventListener("keydown", close);
  }, [open]);

  return (
    <motion.header
      initial={{ y: -80, opacity: 0 }}
      animate={{ y: 0, opacity: 1 }}
      transition={{ type: "spring", stiffness: 120, damping: 20, delay: 0.1 }}
      className="fixed inset-x-0 top-0 z-50 lg:px-10 xl:px-16"
    >
      <div
        className={`mx-auto mt-3 flex h-14 max-w-[1640px] items-center gap-3 rounded-full px-3 transition-all duration-500 sm:px-4 ${
          scrolled
            ? "mx-3 border border-neutral-200/70 bg-neutral-50/80 shadow-[0_10px_30px_-18px_rgb(31_28_25/0.45)] backdrop-blur-xl sm:mx-auto dark:border-neutral-800/70 dark:bg-neutral-950/75"
            : "border border-transparent"
        }`}
      >
        <a href={onLanding || students ? "#top" : "/"} className="group flex items-center gap-2.5 pl-1">
          <LogoMark className="size-8 text-neutral-900 transition-transform duration-500 group-hover:-rotate-12 dark:text-neutral-100 dark:[--logo-fg:#1f1c19]" />
          <span className="font-display text-[1.4rem] leading-none tracking-tight">Hunt HQ</span>
        </a>
        <nav aria-label="Sections" className="mx-auto hidden items-center gap-1 md:flex">
          {links.map((l) => (
            <a
              key={l.href}
              href={l.href}
              className="group relative rounded-full px-3.5 py-2 text-sm text-neutral-600 transition-colors hover:text-neutral-900 dark:text-neutral-400 dark:hover:text-white"
            >
              {l.label}
              <span className="absolute inset-x-3.5 bottom-1 h-px origin-left scale-x-0 bg-current transition-transform duration-300 ease-out group-hover:scale-x-100" />
            </a>
          ))}
        </nav>
        <div className="ml-auto flex items-center gap-1.5 md:ml-0">
          <a
            href={`${site.appUrl}/signin`}
            className="press hidden h-10 items-center rounded-full px-4 text-sm font-medium text-neutral-700 hover:bg-neutral-900/5 sm:inline-flex dark:text-neutral-300 dark:hover:bg-white/5"
          >
            Sign in
          </a>
          <a
            href={`${site.appUrl}/signup${students ? "?mode=college" : ""}`}
            className="press group inline-flex h-10 items-center gap-1.5 rounded-full bg-neutral-900 px-4 text-sm font-medium text-neutral-50 shadow-[0_6px_16px_-8px_rgb(31_28_25/0.6)] hover:bg-neutral-800 dark:bg-neutral-100 dark:text-neutral-900 dark:hover:bg-white"
          >
            Start free
            <ArrowRight className="size-4 transition-transform duration-300 group-hover:translate-x-0.5" aria-hidden />
          </a>
          <button
            type="button"
            onClick={() => setOpen((o) => !o)}
            aria-expanded={open}
            aria-controls="landing-menu"
            className="press grid size-10 place-items-center rounded-full text-neutral-700 hover:bg-neutral-900/5 md:hidden dark:text-neutral-300"
          >
            {open ? <X className="size-5" aria-hidden /> : <Menu className="size-5" aria-hidden />}
            <span className="sr-only">{open ? "Close menu" : "Open menu"}</span>
          </button>
        </div>
      </div>
      <motion.div
        aria-hidden
        style={{ scaleX: progress }}
        className="mx-auto mt-1 h-0.5 max-w-[1640px] origin-left rounded-full bg-gradient-to-r from-amber-400 via-amber-500 to-emerald-500 opacity-70"
      />
      <AnimatePresence>
        {open && (
          <motion.nav
            id="landing-menu"
            aria-label="Sections"
            initial={{ opacity: 0, y: -12, scale: 0.98 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            exit={{ opacity: 0, y: -8, scale: 0.98 }}
            transition={{ duration: 0.25, ease: [0.2, 0.7, 0.2, 1] }}
            className="mx-3 mt-2 overflow-hidden rounded-3xl border border-neutral-200 bg-neutral-50/95 p-2 shadow-xl backdrop-blur-xl md:hidden dark:border-neutral-800 dark:bg-neutral-950/95"
          >
            {[...links, { href: `${site.appUrl}/signin`, label: "Sign in" }].map((l, i) => (
              <motion.a
                key={l.href}
                href={l.href}
                onClick={() => setOpen(false)}
                initial={{ opacity: 0, x: -16 }}
                animate={{ opacity: 1, x: 0 }}
                transition={{ delay: 0.04 * i }}
                className="block rounded-2xl px-4 py-3 text-base text-neutral-800 hover:bg-neutral-900/5 dark:text-neutral-100 dark:hover:bg-white/5"
              >
                {l.label}
              </motion.a>
            ))}
          </motion.nav>
        )}
      </AnimatePresence>
    </motion.header>
  );
}
