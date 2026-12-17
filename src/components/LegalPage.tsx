import Link from "next/link";
import type { CSSProperties, ReactNode } from "react";

import { legal } from "@/lib/legal";

import { PageTransition } from "./ui";

export interface LegalSection {
  id: string;
  title: string;
  body: ReactNode;
}

/** A long-form legal document: title, contents and numbered sections. */
export function LegalPage({
  eyebrow,
  title,
  intro,
  sections,
  other,
}: {
  eyebrow: string;
  title: string;
  intro: ReactNode;
  sections: LegalSection[];
  other: { href: string; label: string };
}) {
  return (
    <PageTransition>
      <article className="mx-auto max-w-5xl">
        <header className="anim-rise relative overflow-hidden rounded-[28px] border border-neutral-200/80 bg-gradient-to-br from-white via-neutral-50 to-amber-50/50 px-6 py-8 sm:px-10 sm:py-10 dark:border-neutral-800 dark:from-neutral-900 dark:via-neutral-900 dark:to-neutral-950">
          <div className="paper-dots pointer-events-none absolute inset-0 opacity-50" />
          <div className="relative">
            <p className="text-xs font-medium tracking-[0.18em] text-neutral-500 uppercase">{eyebrow}</p>
            <h1 className="mt-2 text-4xl leading-tight text-neutral-900 sm:text-5xl dark:text-neutral-50">{title}</h1>
            <p className="mt-3 text-sm text-neutral-500">Effective {legal.effectiveDate}</p>
            <div className="mt-4 max-w-2xl text-[15px] leading-relaxed text-neutral-600 dark:text-neutral-400">{intro}</div>
          </div>
        </header>

        <div className="mt-8 grid gap-10 lg:grid-cols-[14rem_1fr]">
          <nav aria-label="Contents" className="hidden lg:block">
            <div className="sticky top-24">
              <p className="text-xs font-medium tracking-[0.14em] text-neutral-500 uppercase">Contents</p>
              <ol className="mt-3 space-y-1.5 text-sm">
                {sections.map((s, i) => (
                  <li key={s.id}>
                    <a
                      href={`#${s.id}`}
                      className="flex gap-2 text-neutral-600 hover:text-neutral-900 dark:text-neutral-400 dark:hover:text-neutral-100"
                    >
                      <span className="w-5 shrink-0 text-neutral-400 tabular-nums">{i + 1}.</span>
                      {s.title}
                    </a>
                  </li>
                ))}
              </ol>
              <Link
                href={other.href}
                className="mt-6 inline-block text-sm font-medium text-neutral-900 underline decoration-neutral-300 underline-offset-4 dark:text-neutral-100"
              >
                {other.label}
              </Link>
            </div>
          </nav>

          <div className="legal min-w-0 space-y-10">
            {sections.map((s, i) => (
              <section key={s.id} id={s.id} className="anim-rise scroll-mt-24" style={{ "--i": Math.min(i, 6) } as CSSProperties}>
                <h2 className="font-display text-3xl text-neutral-900 dark:text-neutral-50">
                  <span className="mr-2 text-neutral-400">{i + 1}.</span>
                  {s.title}
                </h2>
                <div className="mt-3 space-y-3 text-[15px] leading-relaxed text-neutral-700 dark:text-neutral-300">{s.body}</div>
              </section>
            ))}
            <p className="border-t border-neutral-200 pt-6 text-sm text-neutral-500 dark:border-neutral-800">
              Questions? Write to {legal.contactEmail}. See also our{" "}
              <Link href={other.href} className="underline underline-offset-4">
                {other.label}
              </Link>
              .
            </p>
          </div>
        </div>
      </article>
    </PageTransition>
  );
}

/** A bulleted list in a legal section. */
export function List({ children }: { children: ReactNode }) {
  return <ul className="list-disc space-y-1.5 pl-5 marker:text-neutral-400">{children}</ul>;
}

/** A bold lead-in for a list item or paragraph. */
export function Term({ children }: { children: ReactNode }) {
  return <strong className="font-medium text-neutral-900 dark:text-neutral-100">{children}</strong>;
}
