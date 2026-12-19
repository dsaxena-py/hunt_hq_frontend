import type { H1BWage } from "@/lib/types";

/** "$152k", per year. */
const usd = (n: number) => (n >= 1000 ? `$${Math.round(n / 1000)}k` : `$${n}`);
/** "SOFTWARE ENGINEER II" as "Software Engineer II": level numerals stay upper case. */
const titleCase = (t: string) =>
  t.toLowerCase().replace(/\b\w+/g, (w) => (/^(i|ii|iii|iv|v|vi)$/.test(w) ? w.toUpperCase() : w[0].toUpperCase() + w.slice(1)));

/** One row of H-1B pay: the title, the middle half as a bar, and the median. */
export function WageRow({ w, low, high }: { w: H1BWage; low: number; high: number }) {
  const span = Math.max(1, high - low);
  const left = ((w.p25 - low) / span) * 100;
  const width = Math.max(2, ((w.p75 - w.p25) / span) * 100);
  const mid = ((w.median - low) / span) * 100;
  return (
    <li className="space-y-1">
      <div className="flex items-baseline justify-between gap-3 text-xs">
        <span className="truncate text-neutral-700 dark:text-neutral-300">{w.title ? titleCase(w.title) : "All roles"}</span>
        <span className="shrink-0 font-medium text-neutral-900 tabular-nums dark:text-neutral-100">{usd(w.median)}</span>
      </div>
      <div className="relative h-2 rounded-full bg-neutral-100 dark:bg-neutral-800" aria-hidden>
        <span className="absolute inset-y-0 rounded-full bg-sky-300/80 dark:bg-sky-700" style={{ left: `${left}%`, width: `${width}%` }} />
        <span className="absolute -top-0.5 h-3 w-0.5 rounded-full bg-neutral-900 dark:bg-neutral-100" style={{ left: `${mid}%` }} />
      </div>
      <p className="text-[11px] text-neutral-500 tabular-nums">
        {w.filings === 1 ? "1 filing" : `${w.filings.toLocaleString("en-US")} filings`}
        {w.filings > 1 && ` · middle half ${usd(w.p25)}–${usd(w.p75)}`}
      </p>
    </li>
  );
}

/** The scale for a list of wage rows. */
export function wageScale(rows: H1BWage[]) {
  return { low: Math.min(...rows.map((r) => r.p25)), high: Math.max(...rows.map((r) => r.p75)) };
}
