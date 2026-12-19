"use client";

import { Search } from "lucide-react";
import { useEffect, useId, useState, useTransition } from "react";

import { findH1BEmployers, h1bWages } from "@/app/feature-actions";
import type { H1BEmployer, H1BWage } from "@/lib/types";

import { inputClass } from "./ui";
import { WageRow, wageScale } from "./Wages";

const label = "mb-1.5 block text-xs font-medium text-neutral-600 dark:text-neutral-400";

type Wages = { employer: H1BEmployer; titles: H1BWage[]; all: H1BWage | null };

/** Search an employer's H-1B filings and show what they paid, by title. */
export function WageLookup() {
  const id = useId();
  const [q, setQ] = useState("");
  const [matches, setMatches] = useState<H1BEmployer[]>([]);
  const [loaded, setLoaded] = useState(true);
  const [error, setError] = useState("");
  const [employer, setEmployer] = useState<H1BEmployer | null>(null);
  const [title, setTitle] = useState("");
  const [wages, setWages] = useState<Wages | null>(null);
  const [pending, startLoad] = useTransition();

  // Search as the user types, a moment after they stop.
  useEffect(() => {
    if (employer || q.trim().length < 2) return;
    const t = setTimeout(async () => {
      const res = await findH1BEmployers(q);
      if ("error" in res) {
        setError(res.error);
        return;
      }
      setError("");
      setLoaded(res.loaded);
      setMatches(res.employers);
    }, 300);
    return () => clearTimeout(t);
  }, [q, employer]);

  const load = (e: H1BEmployer, t: string) =>
    startLoad(async () => {
      const res = await h1bWages(e.key, t);
      if ("error" in res) {
        setError(res.error);
        setWages(null);
      } else {
        setError("");
        setWages(res);
      }
    });

  // Filter by title a moment after the user stops typing.
  useEffect(() => {
    if (!employer) return;
    const t = setTimeout(() => load(employer, title), 300);
    return () => clearTimeout(t);
  }, [employer, title]);

  const rows = wages ? [...wages.titles, ...(wages.all ? [wages.all] : [])] : [];
  const scale = rows.length ? wageScale(rows) : null;
  const shown = q.trim().length >= 2 ? matches : [];

  return (
    <div className="space-y-5">
      <div className="grid gap-3 sm:grid-cols-2">
        <div className="relative">
          <label htmlFor={`${id}-q`} className={label}>
            Employer
          </label>
          <div className="relative">
            <Search className="pointer-events-none absolute top-1/2 left-3.5 size-4 -translate-y-1/2 text-neutral-400" aria-hidden />
            <input
              id={`${id}-q`}
              value={employer ? employer.name : q}
              onChange={(e) => {
                setEmployer(null);
                setWages(null);
                setQ(e.target.value);
              }}
              placeholder="Start typing a company"
              autoComplete="off"
              maxLength={100}
              className={`${inputClass} pl-10`}
            />
          </div>
          {!employer && shown.length > 0 && (
            <ul
              role="listbox"
              aria-label="Employers"
              className="absolute z-10 mt-1 max-h-72 w-full overflow-auto rounded-xl border border-neutral-200 bg-white p-1 shadow-lg dark:border-neutral-700 dark:bg-neutral-900"
            >
              {shown.map((e) => (
                <li key={e.key} role="option" aria-selected={false}>
                  <button
                    type="button"
                    onClick={() => setEmployer(e)}
                    className="flex w-full items-baseline justify-between gap-3 rounded-lg px-3 py-2 text-left text-sm hover:bg-neutral-100 dark:hover:bg-neutral-800"
                  >
                    <span className="truncate">{e.name}</span>
                    <span className="shrink-0 text-xs text-neutral-500 tabular-nums">
                      {e.filings.toLocaleString("en-US")} filings
                    </span>
                  </button>
                </li>
              ))}
            </ul>
          )}
        </div>
        <div>
          <label htmlFor={`${id}-title`} className={label}>
            Job title (optional)
          </label>
          <input
            id={`${id}-title`}
            value={title}
            onChange={(e) => setTitle(e.target.value)}
            placeholder="e.g. Software Engineer"
            maxLength={120}
            disabled={!employer}
            className={inputClass}
          />
        </div>
      </div>

      {error && (
        <p role="alert" className="text-sm text-red-600 dark:text-red-400">
          {error}
        </p>
      )}
      {!loaded && (
        <p className="text-sm text-neutral-600 dark:text-neutral-400">H-1B pay data isn&apos;t loaded yet. Check back soon.</p>
      )}
      {loaded && !employer && q.trim().length >= 2 && shown.length === 0 && !error && (
        <p className="text-sm text-neutral-500">No employer by that name in the filings.</p>
      )}

      {employer && wages && (
        <div className={`space-y-3 transition-opacity ${pending ? "opacity-60" : ""}`} aria-busy={pending}>
          <p className="text-sm text-neutral-700 dark:text-neutral-300">
            <span className="font-medium">{wages.employer.name}</span> filed{" "}
            {wages.employer.filings.toLocaleString("en-US")} H-1B applications in {wages.employer.fiscal_year || "the year we have"}.
          </p>
          {rows.length === 0 ? (
            <p className="text-sm text-neutral-500">No pay data for {title ? "that title" : "this employer"}.</p>
          ) : (
            <>
              {title && wages.titles.length === 0 && (
                <p className="text-sm text-neutral-500">No filings for a title like that. Here&apos;s all roles.</p>
              )}
              <ul className="space-y-4">
                {rows.map((w) => (
                  <WageRow key={w.title || "_all"} w={w} low={scale!.low} high={scale!.high} />
                ))}
              </ul>
              <p className="text-xs text-neutral-500">
                Pay offered on Labor Condition Applications, per year. The bar is the middle half; the line is the median.
              </p>
            </>
          )}
        </div>
      )}
    </div>
  );
}
