import { Lightbulb } from "lucide-react";
import type { Metadata } from "next";
import { notFound } from "next/navigation";

import { PostCard } from "@/components/blog/BlogIndex";
import { PostHeader, Rise, Toc } from "@/components/blog/PostParts";
import { FinalCta, LandingFooter } from "@/components/landing/Closing";
import { LandingMotion } from "@/components/landing/LandingMotion";
import { LandingNav } from "@/components/landing/LandingNav";
import { frame } from "@/lib/frame";
import { author, postBySlug, posts, sortedPosts, type Block } from "@/lib/blog";

export function generateStaticParams() {
  return posts.map((p) => ({ slug: p.slug }));
}

export async function generateMetadata({ params }: PageProps<"/blog/[slug]">): Promise<Metadata> {
  const post = postBySlug((await params).slug);
  if (!post) return { title: "Post not found · Hunt HQ" };
  return {
    title: `${post.title} · Hunt HQ`,
    description: post.description,
    authors: [{ name: author }],
    openGraph: { type: "article", title: post.title, description: post.description, publishedTime: post.date },
  };
}

export default async function PostPage({ params }: PageProps<"/blog/[slug]">) {
  const post = postBySlug((await params).slug);
  if (!post) notFound();

  const headings = post.body.flatMap((b) => (b.type === "h2" ? [{ id: b.id, text: b.text }] : []));
  // The next posts in the list, wrapping round, so every post links to three others.
  const at = sortedPosts.findIndex((p) => p.slug === post.slug);
  const more = [1, 2, 3].map((k) => sortedPosts[(at + k) % sortedPosts.length]);

  return (
    <LandingMotion>
      <div className="overflow-x-clip">
        <LandingNav onLanding={false} />
        <main>
          <article>
            <PostHeader post={post} />
            <div className={`grid grid-cols-1 gap-12 pb-24 lg:grid-cols-[220px_minmax(0,720px)] lg:gap-20 xl:grid-cols-[260px_minmax(0,760px)] ${frame}`}>
              <aside>
                <Toc items={headings} />
              </aside>
              <div className="space-y-6">
                {post.body.map((b, i) => (
                  <Rise key={i}>
                    <BlockView block={b} />
                  </Rise>
                ))}
              </div>
            </div>
          </article>

          <section aria-labelledby="more" className={`border-t border-neutral-200/70 pt-20 pb-8 dark:border-neutral-800 ${frame}`}>
            <h2 id="more" className="font-display text-[clamp(2.2rem,4vw,3.4rem)] leading-none text-neutral-900 dark:text-neutral-50">
              Keep <span className="text-neutral-500 italic dark:text-neutral-400">reading.</span>
            </h2>
            <ul className="mt-10 grid grid-cols-1 gap-6 md:grid-cols-2 xl:grid-cols-3">
              {more.map((p, i) => (
                <li key={p.slug}>
                  <PostCard post={p} i={i} />
                </li>
              ))}
            </ul>
          </section>
          <FinalCta />
        </main>
        <LandingFooter onLanding={false} />
      </div>
    </LandingMotion>
  );
}

function BlockView({ block: b }: { block: Block }) {
  switch (b.type) {
    case "p":
      return <p className="text-[1.08rem] leading-8 text-neutral-700 dark:text-neutral-300">{b.text}</p>;
    case "h2":
      return (
        <h2 id={b.id} className="scroll-mt-28 pt-8 font-display text-[clamp(1.9rem,3vw,2.5rem)] leading-tight text-neutral-900 dark:text-neutral-50">
          {b.text}
        </h2>
      );
    case "list":
      return (
        <ul className="space-y-3">
          {b.items.map((it) => (
            <li key={it} className="flex gap-3 text-[1.08rem] leading-8 text-neutral-700 dark:text-neutral-300">
              <span aria-hidden className="mt-3.5 size-1.5 shrink-0 rounded-full bg-amber-500" />
              {it}
            </li>
          ))}
        </ul>
      );
    case "steps":
      return (
        <ol className="grid grid-cols-1 gap-3">
          {b.items.map((it, k) => (
            <li key={it.title} className="flex gap-4 rounded-3xl border border-neutral-200/80 bg-white/70 p-5 dark:border-neutral-800 dark:bg-neutral-900/60">
              <span className="grid size-9 shrink-0 place-items-center rounded-full bg-neutral-900 font-mono text-xs text-neutral-50 dark:bg-neutral-100 dark:text-neutral-900">
                {String(k + 1).padStart(2, "0")}
              </span>
              <span>
                <span className="block font-medium text-neutral-900 dark:text-neutral-50">{it.title}</span>
                <span className="mt-1 block leading-7 text-neutral-600 dark:text-neutral-300">{it.text}</span>
              </span>
            </li>
          ))}
        </ol>
      );
    case "tip":
      return (
        <aside className="rounded-3xl border border-amber-200/80 bg-amber-50/80 p-6 dark:border-amber-900/60 dark:bg-amber-950/30">
          <p className="flex items-center gap-2 font-medium text-amber-900 dark:text-amber-200">
            <Lightbulb className="size-4" aria-hidden /> {b.title}
          </p>
          <p className="mt-2 leading-7 text-amber-950/80 dark:text-amber-100/80">{b.text}</p>
        </aside>
      );
    case "quote":
      return (
        <blockquote className="border-l-2 border-amber-400 py-1 pl-6 font-display text-[1.6rem] leading-snug text-neutral-800 italic dark:text-neutral-100">
          {b.text}
        </blockquote>
      );
  }
}
