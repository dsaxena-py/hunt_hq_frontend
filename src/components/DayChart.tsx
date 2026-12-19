"use client";

import { useState } from "react";

export interface DayValue {
  date: string; // YYYY-MM-DD
  value: number;
}

const weekday = (d: string) => new Date(d + "T12:00:00").toLocaleDateString("en-US", { weekday: "short" });
const longDay = (d: string) => new Date(d + "T12:00:00").toLocaleDateString("en-US", { weekday: "long", month: "short", day: "numeric" });

/** A clean top value for the axis: 1, 2, 5, 10, 20, 50, ... at or above max. */
function niceMax(max: number) {
  if (max <= 4) return Math.max(1, max);
  const p = 10 ** Math.floor(Math.log10(max));
  for (const m of [1, 2, 2.5, 5, 10]) if (m * p >= max) return m * p;
  return 10 * p;
}

/**
 * One series of daily counts as columns. Hovering or focusing a column shows
 * its value; the axis carries the scale and the largest value is labeled.
 */
export function DayChart({ title, unit, days }: { title: string; unit: [string, string]; days: DayValue[] }) {
  const [hover, setHover] = useState<number | null>(null);
  const max = Math.max(0, ...days.map((d) => d.value));
  const top = niceMax(max);
  const peak = max > 0 ? days.findIndex((d) => d.value === max) : -1;
  const total = days.reduce((a, d) => a + d.value, 0);
  const H = 120;
  const fmt = (n: number) => `${n} ${n === 1 ? unit[0] : unit[1]}`;

  return (
    <figure className="space-y-2">
      <figcaption className="flex items-baseline justify-between gap-2">
        <span className="text-sm font-medium text-neutral-800 dark:text-neutral-200">{title}</span>
        <span className="text-xs text-neutral-500">{fmt(total)} this week</span>
      </figcaption>
      {/* pt-6 leaves room above the tallest column for its label. */}
      <div className="flex gap-2 pt-6">
        {/* y-axis */}
        <div className="relative w-6 shrink-0 text-right text-[11px] text-neutral-500 tabular-nums" style={{ height: H }} aria-hidden>
          {max > 0 && (
            <>
              <span className="absolute -top-1.5 right-0">{top}</span>
              {top % 2 === 0 && <span className="absolute top-1/2 right-0 -translate-y-1/2">{top / 2}</span>}
            </>
          )}
          <span className="absolute right-0 -bottom-1.5">0</span>
        </div>
        <div className="relative flex-1" style={{ height: H }}>
          {max > 0 && (
            <>
              <div className="absolute inset-x-0 top-0 border-t border-dashed border-neutral-200 dark:border-neutral-800" aria-hidden />
              {top % 2 === 0 && (
                <div className="absolute inset-x-0 top-1/2 border-t border-dashed border-neutral-200 dark:border-neutral-800" aria-hidden />
              )}
            </>
          )}
          <div className="absolute inset-x-0 bottom-0 border-t border-neutral-300 dark:border-neutral-700" aria-hidden />
          {max === 0 && (
            <p className="absolute inset-0 flex items-center justify-center text-xs text-neutral-500">No {unit[1]} yet this week</p>
          )}
          <div className="absolute inset-0 flex items-end justify-around">
            {days.map((d, i) => {
              const h = top > 0 ? (d.value / top) * H : 0;
              return (
                <button
                  key={d.date}
                  type="button"
                  className="group relative flex h-full w-full max-w-12 cursor-default items-end justify-center outline-none"
                  onPointerEnter={() => setHover(i)}
                  onPointerLeave={() => setHover((x) => (x === i ? null : x))}
                  onFocus={() => setHover(i)}
                  onBlur={() => setHover((x) => (x === i ? null : x))}
                  aria-label={`${longDay(d.date)}: ${fmt(d.value)}`}
                >
                  {i === peak && (
                    <span
                      className="absolute text-[11px] font-medium text-neutral-700 tabular-nums dark:text-neutral-300"
                      style={{ bottom: h + 4 }}
                      aria-hidden
                    >
                      {d.value}
                    </span>
                  )}
                  <span
                    className="block w-full max-w-7 rounded-t-md bg-[var(--color-amber-500)] transition-opacity group-focus-visible:ring-2 group-focus-visible:ring-neutral-900 dark:bg-[var(--color-amber-400)] dark:group-focus-visible:ring-white"
                    style={{ height: d.value > 0 ? Math.max(h, 2) : 0, opacity: hover === null || hover === i ? 1 : 0.45 }}
                  />
                  {hover === i && (
                    <span
                      role="tooltip"
                      className="pointer-events-none absolute z-10 -translate-y-2 rounded-lg border border-neutral-200 bg-white px-2.5 py-1.5 text-left text-xs whitespace-nowrap shadow-lg dark:border-neutral-700 dark:bg-neutral-900"
                      style={{ bottom: h + 4 }}
                    >
                      <strong className="block text-sm text-neutral-900 tabular-nums dark:text-neutral-50">{d.value}</strong>
                      <span className="text-neutral-500">{longDay(d.date)}</span>
                    </span>
                  )}
                </button>
              );
            })}
          </div>
        </div>
      </div>
      <div className="flex gap-2 pl-8 text-[11px] text-neutral-500" aria-hidden>
        <div className="flex flex-1 justify-around">
          {days.map((d) => (
            <span key={d.date} className="w-full max-w-12 text-center">
              {weekday(d.date)}
            </span>
          ))}
        </div>
      </div>
    </figure>
  );
}
