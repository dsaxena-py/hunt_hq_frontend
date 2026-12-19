"use client";

import { motion, useScroll, useSpring, useTransform } from "motion/react";
import { ArrowLeft, Clock } from "lucide-react";
import Link from "next/link";
import { useEffect, useRef, useState, type ReactNode } from "react";

import { author, readMinutes, type Post } from "@/lib/blog";

import { ease, frame, useScrubbed } from "../landing/scroll";
import { BlogArt, artTone } from "./BlogArt";

/** Title and cover. The cover drifts, turns and shrinks back as you scroll into the post. */
export function PostHeader({ post }: { post: Post }) {
  const ref = useRef<HTMLElement>(null);
  const { scrollYProgress } = useScroll({ target: ref, offset: ["start start", "end start"] });
  const p = useScrubbed(scrollYProgress);
  const artY = useTransform(p, [0, 1], [0, 120]);
  const artR = useTransform(p, [0, 1], [0, 6]);
  const artS = useTransform(p, [0, 1], [1, 0.88]);
  const textY = useTransform(p, [0, 1], [0, 60]);
  const textO = useTransform(p, [0, 0.9], [1, 0.3]);

  return (
    <header ref={ref} className={`grid grid-cols-1 items-center gap-12 pt-32 pb-16 md:pt-40 lg:grid-cols-[minmax(0,1.1fr)_minmax(0,1fr)] lg:gap-16 ${frame}`}>
      <motion.div style={{ y: textY, opacity: textO }}>
        <motion.div initial={{ opacity: 0, x: -16 }} animate={{ opacity: 1, x: 0 }} transition={{ duration: 0.6, ease }}>
          <Link href="/blog" className="group inline-flex items-center gap-1.5 text-sm text-neutral-500 hover:text-neutral-900 dark:hover:text-neutral-100">
            <ArrowLeft className="size-4 transition-transform duration-300 group-hover:-translate-x-1" aria-hidden />
            All posts
          </Link>
        </motion.div>
        <motion.p
          initial={{ opacity: 0, y: 10 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.6, ease, delay: 0.1 }}
          className="mt-8 text-xs font-medium tracking-[0.22em] text-amber-700 uppercase dark:text-amber-400"
        >
          {post.tag}
        </motion.p>
        <motion.h1
          initial={{ opacity: 0, y: 30, filter: "blur(8px)" }}
          animate={{ opacity: 1, y: 0, filter: "blur(0px)" }}
          transition={{ duration: 0.8, ease, delay: 0.15 }}
          className="mt-4 text-[clamp(2.6rem,5.4vw,5rem)] leading-[0.98] tracking-tight text-neutral-900 dark:text-neutral-50"
        >
          {post.title}
        </motion.h1>
        <motion.p
          initial={{ opacity: 0, y: 16 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.7, ease, delay: 0.3 }}
          className="mt-6 max-w-2xl text-lg leading-relaxed text-neutral-600 xl:text-xl dark:text-neutral-300"
        >
          {post.description}
        </motion.p>
        <motion.p
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          transition={{ duration: 0.7, ease, delay: 0.45 }}
          className="mt-8 flex flex-wrap items-center gap-x-4 gap-y-1 text-sm text-neutral-500"
        >
          <span className="font-medium text-neutral-700 dark:text-neutral-200">{author}</span>
          <time dateTime={post.date}>{post.dateLabel}</time>
          <span className="inline-flex items-center gap-1">
            <Clock className="size-3.5" aria-hidden /> {readMinutes(post)} min read
          </span>
        </motion.p>
      </motion.div>
      <motion.div
        initial={{ opacity: 0, scale: 0.92, y: 30 }}
        animate={{ opacity: 1, scale: 1, y: 0 }}
        transition={{ duration: 1, ease, delay: 0.2 }}
      >
        <motion.div
          style={{ y: artY, rotate: artR, scale: artS }}
          className={`relative grid aspect-[4/3] place-items-center overflow-hidden rounded-[36px] border border-neutral-200/80 bg-gradient-to-br p-10 shadow-[0_40px_80px_-50px_rgb(31_28_25/0.5)] dark:border-neutral-800 ${artTone[post.art]}`}
        >
          <div aria-hidden className="paper-dots absolute inset-0 opacity-50" />
          <BlogArt art={post.art} className="relative w-full max-w-md" />
        </motion.div>
      </motion.div>
    </header>
  );
}

/** "On this page": follows the heading you're reading, with a rail that fills as you go. */
export function Toc({ items }: { items: { id: string; text: string }[] }) {
  const [active, setActive] = useState(items[0]?.id);
  const { scrollYProgress } = useScroll();
  const rail = useSpring(scrollYProgress, { stiffness: 140, damping: 30 });

  useEffect(() => {
    const onScroll = () => {
      let current = items[0]?.id;
      for (const it of items) {
        const el = document.getElementById(it.id);
        if (el && el.getBoundingClientRect().top < window.innerHeight * 0.35) current = it.id;
      }
      setActive(current);
    };
    onScroll();
    window.addEventListener("scroll", onScroll, { passive: true });
    return () => window.removeEventListener("scroll", onScroll);
  }, [items]);

  return (
    <nav aria-label="On this page" className="sticky top-28 hidden lg:block">
      <p className="text-xs font-medium tracking-[0.18em] text-neutral-400 uppercase">On this page</p>
      <div className="relative mt-4 pl-4">
        <div className="absolute inset-y-0 left-0 w-px bg-neutral-200 dark:bg-neutral-800">
          <motion.div style={{ scaleY: rail }} className="absolute inset-0 origin-top bg-gradient-to-b from-amber-400 to-emerald-500" />
        </div>
        <ul className="space-y-2.5">
          {items.map((it) => (
            <li key={it.id}>
              <a
                href={`#${it.id}`}
                className={`block text-sm leading-snug transition-colors duration-300 ${
                  it.id === active ? "font-medium text-neutral-900 dark:text-neutral-50" : "text-neutral-500 hover:text-neutral-800 dark:hover:text-neutral-200"
                }`}
              >
                {it.text}
              </a>
            </li>
          ))}
        </ul>
      </div>
    </nav>
  );
}

/** A block of the article that slides up as it enters the screen. */
export function Rise({ children }: { children: ReactNode }) {
  const ref = useRef<HTMLDivElement>(null);
  const { scrollYProgress } = useScroll({ target: ref, offset: ["start 100%", "start 82%"] });
  const p = useScrubbed(scrollYProgress);
  const y = useTransform(p, [0, 1], [28, 0]);
  const opacity = useTransform(p, [0, 1], [0, 1]);
  return (
    <motion.div ref={ref} style={{ y, opacity }}>
      {children}
    </motion.div>
  );
}
