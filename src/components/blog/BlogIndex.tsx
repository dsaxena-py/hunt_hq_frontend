"use client";

import { AnimatePresence, LayoutGroup, motion, useScroll, useTransform } from "motion/react";
import { ArrowRight, ArrowUpRight, Clock } from "lucide-react";
import Link from "next/link";
import { useRef, useState } from "react";

import { readMinutes, sortedPosts, tags, type Post, type Tag } from "@/lib/blog";

import { ScrubWords, ease, frame, useScrubbed } from "../landing/scroll";
import { BlogArt, artTone } from "./BlogArt";

export function BlogIndex() {
  const [tag, setTag] = useState<Tag | "All">("All");
  const shown = tag === "All" ? sortedPosts : sortedPosts.filter((p) => p.tag === tag);
  const [featured, ...rest] = shown;

  const head = useRef<HTMLElement>(null);
  const { scrollYProgress } = useScroll({ target: head, offset: ["start start", "end start"] });
  const p = useScrubbed(scrollYProgress);
  const headY = useTransform(p, [0, 1], [0, 80]);
  const headO = useTransform(p, [0, 0.8], [1, 0.2]);

  return (
    <>
      <header ref={head} className={`relative pt-36 pb-12 md:pt-44 ${frame}`}>
        <motion.div style={{ y: headY, opacity: headO }}>
          <motion.p
            initial={{ opacity: 0, x: -20 }}
            animate={{ opacity: 1, x: 0 }}
            transition={{ duration: 0.6, ease }}
            className="text-xs font-medium tracking-[0.22em] text-amber-700 uppercase dark:text-amber-400"
          >
            The Hunt HQ blog
          </motion.p>
          <motion.h1
            initial={{ opacity: 0, y: 30, filter: "blur(8px)" }}
            animate={{ opacity: 1, y: 0, filter: "blur(0px)" }}
            transition={{ duration: 0.8, ease, delay: 0.1 }}
            className="mt-4 max-w-4xl text-[clamp(3rem,7vw,6.4rem)] leading-[0.95] tracking-tight text-neutral-900 dark:text-neutral-50"
          >
            Notes for a <span className="text-neutral-500 italic dark:text-neutral-400">calmer job hunt.</span>
          </motion.h1>
          <motion.p
            initial={{ opacity: 0, y: 16 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.7, ease, delay: 0.25 }}
            className="mt-6 max-w-2xl text-lg leading-relaxed text-neutral-600 xl:text-xl dark:text-neutral-300"
          >
            Practical advice on resumes, applications, visas and interviews, and how Hunt HQ handles the busywork so you can
            focus on the parts that need you.
          </motion.p>
        </motion.div>

        <LayoutGroup>
          <motion.div
            initial={{ opacity: 0, y: 16 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.7, ease, delay: 0.4 }}
            role="group"
            aria-label="Filter by topic"
            className="mt-10 flex flex-wrap gap-2"
          >
            {(["All", ...tags] as const).map((t) => {
              const on = t === tag;
              return (
                <button
                  key={t}
                  type="button"
                  aria-pressed={on}
                  onClick={() => setTag(t)}
                  className={`press relative rounded-full px-4 py-2 text-sm font-medium transition-colors ${
                    on ? "text-neutral-50 dark:text-neutral-900" : "text-neutral-600 hover:text-neutral-900 dark:text-neutral-300 dark:hover:text-white"
                  }`}
                >
                  {on && (
                    <motion.span
                      layoutId="blog-tag"
                      transition={{ type: "spring", stiffness: 380, damping: 30 }}
                      className="absolute inset-0 rounded-full bg-neutral-900 dark:bg-neutral-100"
                    />
                  )}
                  {!on && <span className="absolute inset-0 rounded-full border border-neutral-200 dark:border-neutral-800" />}
                  <span className="relative">{t}</span>
                </button>
              );
            })}
          </motion.div>
        </LayoutGroup>
      </header>

      <section aria-label="Posts" className={`pb-24 ${frame}`}>
        <AnimatePresence mode="popLayout">
          {featured && <Featured key={featured.slug} post={featured} />}
        </AnimatePresence>
        <motion.ul layout className="mt-6 grid grid-cols-1 gap-6 md:grid-cols-2 xl:grid-cols-3">
          <AnimatePresence mode="popLayout">
            {rest.map((post, i) => (
              <motion.li
                key={post.slug}
                layout
                initial={{ opacity: 0, scale: 0.94 }}
                animate={{ opacity: 1, scale: 1 }}
                exit={{ opacity: 0, scale: 0.94 }}
                transition={{ duration: 0.35, ease }}
              >
                <PostCard post={post} i={i} />
              </motion.li>
            ))}
          </AnimatePresence>
        </motion.ul>
      </section>
    </>
  );
}

function Meta({ post }: { post: Post }) {
  return (
    <p className="flex flex-wrap items-center gap-x-3 gap-y-1 text-xs text-neutral-500">
      <span className="rounded-full bg-neutral-900/5 px-2.5 py-1 font-medium text-neutral-700 dark:bg-white/10 dark:text-neutral-200">{post.tag}</span>
      <time dateTime={post.date}>{post.dateLabel}</time>
      <span className="inline-flex items-center gap-1">
        <Clock className="size-3" aria-hidden /> {readMinutes(post)} min read
      </span>
    </p>
  );
}

/** The newest post, large. Its art drifts and turns as you scroll past. */
function Featured({ post }: { post: Post }) {
  const ref = useRef<HTMLAnchorElement>(null);
  const { scrollYProgress } = useScroll({ target: ref, offset: ["start end", "end start"] });
  const p = useScrubbed(scrollYProgress);
  const artY = useTransform(p, [0, 1], [50, -50]);
  const artR = useTransform(p, [0, 1], [-4, 4]);
  return (
    <motion.div layout initial={{ opacity: 0, y: 30 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0 }} transition={{ duration: 0.5, ease }}>
      <Link
        ref={ref}
        href={`/blog/${post.slug}`}
        className="group grid grid-cols-1 overflow-hidden rounded-[32px] border border-neutral-200/80 bg-white/80 shadow-[0_40px_80px_-50px_rgb(31_28_25/0.5)] backdrop-blur transition-shadow duration-500 hover:shadow-[0_50px_90px_-45px_rgb(31_28_25/0.55)] lg:grid-cols-[1.1fr_1fr] dark:border-neutral-800 dark:bg-neutral-900/70"
      >
        <div className={`relative grid min-h-[280px] place-items-center overflow-hidden bg-gradient-to-br p-10 lg:min-h-[420px] ${artTone[post.art]}`}>
          <div aria-hidden className="paper-dots absolute inset-0 opacity-50" />
          <motion.div style={{ y: artY, rotate: artR }} className="relative w-full max-w-md transition-transform duration-700 group-hover:scale-105">
            <BlogArt art={post.art} className="w-full" />
          </motion.div>
        </div>
        <div className="flex flex-col justify-center p-8 lg:p-12 xl:p-16">
          <p className="mb-4 text-xs font-medium tracking-[0.22em] text-amber-700 uppercase dark:text-amber-400">Latest</p>
          <Meta post={post} />
          <h2 className="mt-4 font-display text-[clamp(2.2rem,3.6vw,3.6rem)] leading-[1.02] text-neutral-900 dark:text-neutral-50">{post.title}</h2>
          <p className="mt-4 text-base leading-relaxed text-neutral-600 xl:text-lg dark:text-neutral-300">{post.description}</p>
          <span className="mt-8 inline-flex items-center gap-2 text-sm font-medium text-neutral-900 dark:text-neutral-100">
            Read the post
            <ArrowRight className="size-4 transition-transform duration-300 group-hover:translate-x-1" aria-hidden />
          </span>
        </div>
      </Link>
    </motion.div>
  );
}

/** A post card that rises and straightens as it scrolls into view. */
export function PostCard({ post, i = 0 }: { post: Post; i?: number }) {
  const ref = useRef<HTMLAnchorElement>(null);
  const { scrollYProgress } = useScroll({ target: ref, offset: ["start end", "start 65%"] });
  const p = useScrubbed(scrollYProgress);
  const y = useTransform(p, [0, 1], [90, 0]);
  const rotate = useTransform(p, [0, 1], [i % 3 === 0 ? -3 : i % 3 === 1 ? 0 : 3, 0]);
  const opacity = useTransform(p, [0, 0.6], [0, 1]);
  const artScale = useTransform(p, [0, 1], [0.8, 1]);
  const words = useTransform(p, [0.3, 1], [0, 1]);

  return (
    <motion.div style={{ y, rotate, opacity }} className="h-full">
      <Link
        ref={ref}
        href={`/blog/${post.slug}`}
        className="group flex h-full flex-col overflow-hidden rounded-[28px] border border-neutral-200/80 bg-white/80 backdrop-blur transition-[transform,box-shadow] duration-500 hover:-translate-y-1.5 hover:shadow-[0_40px_70px_-40px_rgb(31_28_25/0.5)] dark:border-neutral-800 dark:bg-neutral-900/70"
      >
        <div className={`relative grid h-56 place-items-center overflow-hidden bg-gradient-to-br p-8 ${artTone[post.art]}`}>
          <div aria-hidden className="paper-dots absolute inset-0 opacity-50" />
          <motion.div style={{ scale: artScale }} className="relative h-full transition-transform duration-700 group-hover:scale-110 group-hover:-rotate-2">
            <BlogArt art={post.art} className="h-full w-auto" />
          </motion.div>
          <span className="absolute top-4 right-4 grid size-9 place-items-center rounded-full bg-white/80 text-neutral-700 opacity-0 transition-all duration-300 group-hover:opacity-100 dark:bg-neutral-900/80 dark:text-neutral-200">
            <ArrowUpRight className="size-4" aria-hidden />
          </span>
        </div>
        <div className="flex flex-1 flex-col p-6">
          <Meta post={post} />
          <h3 className="mt-3 font-display text-[1.9rem] leading-[1.05] text-neutral-900 dark:text-neutral-50">
            <ScrubWords text={post.title} progress={words} />
          </h3>
          <p className="mt-3 text-sm leading-relaxed text-neutral-600 dark:text-neutral-300">{post.description}</p>
        </div>
      </Link>
    </motion.div>
  );
}
