import type { ReactNode } from "react";

import type { Quoted } from "@/lib/types";

/** A page's own words, shown under a fact. */
export function Quote({ children }: { children: ReactNode }) {
  return <blockquote className="mt-1 border-l-2 border-neutral-300 pl-3 text-xs leading-relaxed text-neutral-500 italic dark:border-neutral-700">“{children}”</blockquote>;
}

/** One fact from a page with its quote, or "Not published" when the page didn't state it. */
export function Fact({ name, q, missing = "Not published on the course page" }: { name: string; q?: Quoted; missing?: string }) {
  return (
    <div>
      <dt className="text-xs font-medium tracking-wide text-neutral-500 uppercase">{name}</dt>
      <dd className="mt-0.5 text-sm">
        {q?.value ? (
          <>
            {q.value}
            {q.quote && q.quote !== q.value && <Quote>{q.quote}</Quote>}
          </>
        ) : (
          <span className="text-neutral-500">{missing}</span>
        )}
      </dd>
    </div>
  );
}
