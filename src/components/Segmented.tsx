"use client";

import { LayoutGroup, motion } from "motion/react";
import Link from "next/link";
import { useId } from "react";

export interface SegmentItem {
  label: string;
  href: string;
  active: boolean;
  count?: number;
}

/** Tabs as links, with a highlight that slides to the active one. */
export function Segmented({ items, size = "md" }: { items: SegmentItem[]; size?: "sm" | "md" }) {
  const id = useId();
  return (
    <LayoutGroup id={id}>
      <div className="flex max-w-full gap-0.5 overflow-x-auto rounded-full border border-neutral-200/80 bg-neutral-100/80 p-1 dark:border-neutral-800 dark:bg-neutral-900/80">
        {items.map((t) => (
          <Link
            key={t.href}
            href={t.href}
            scroll={false}
            aria-current={t.active ? "page" : undefined}
            className={`relative rounded-full whitespace-nowrap ${size === "sm" ? "px-3 py-1 text-xs" : "px-3.5 py-1.5 text-sm"} font-medium transition-colors ${
              t.active
                ? "text-neutral-900 dark:text-white"
                : "text-neutral-500 hover:text-neutral-900 dark:text-neutral-400 dark:hover:text-white"
            }`}
          >
            {t.active && (
              <motion.span
                layoutId="segment"
                className="absolute inset-0 rounded-full bg-white shadow-sm ring-1 ring-neutral-900/5 dark:bg-neutral-800 dark:ring-white/10"
                transition={{ type: "spring", stiffness: 450, damping: 36 }}
              />
            )}
            <span className="relative">
              {t.label}
              {t.count !== undefined && <span className="ml-1.5 text-neutral-400 tabular-nums">{t.count}</span>}
            </span>
          </Link>
        ))}
      </div>
    </LayoutGroup>
  );
}
