import { CircleCheck, Info } from "lucide-react";
import type { CSSProperties } from "react";

import { collegeCountryName } from "@/lib/college";
import type { VisaView } from "@/lib/types";

import { Card } from "../ui";
import { OfficialLinks, VisaSteps } from "./PlanForms";

/** One country's student visa steps, with the official pages and notes. */
export function VisaCard({ v, n = 0 }: { v: VisaView; n?: number }) {
  const notes = v.guide.notes ?? [];
  return (
    <Card id={`visa-${v.country.toLowerCase()}`} className="anim-rise scroll-mt-24 space-y-5 p-5 sm:p-6" style={{ "--i": Math.min(n, 10) } as CSSProperties}>
      <div className="space-y-1">
        <p className="text-xs font-medium tracking-[0.14em] text-neutral-500 uppercase">{collegeCountryName(v.country)}</p>
        <h2 className="font-display text-3xl">{v.guide.visa}</h2>
      </div>
      {!v.needed && (
        <p className="flex items-start gap-2 rounded-2xl bg-emerald-50 px-4 py-3 text-sm text-emerald-900 dark:bg-emerald-950/40 dark:text-emerald-200">
          <CircleCheck className="mt-0.5 size-4 shrink-0" aria-hidden />
          <span>{v.reason} The steps are here in case your situation is different.</span>
        </p>
      )}
      <VisaSteps guide={v.guide} items={v.items} />
      {notes.length > 0 && (
        <ul className="space-y-1.5">
          {notes.map((note) => (
            <li key={note} className="flex items-start gap-2 text-sm text-neutral-600 dark:text-neutral-400">
              <Info className="mt-0.5 size-4 shrink-0 text-neutral-400" aria-hidden />
              {note}
            </li>
          ))}
        </ul>
      )}
      <div className="space-y-2 border-t border-neutral-200/80 pt-4 dark:border-neutral-800">
        <p className="text-sm text-neutral-600 dark:text-neutral-400">The official pages have the current rules, fees and times:</p>
        <OfficialLinks guide={v.guide} />
      </div>
    </Card>
  );
}

/** Said on every visa page: these are general steps, not advice. */
export function VisaNotice() {
  return (
    <p className="flex items-start gap-2 rounded-2xl border border-amber-200 bg-amber-50/70 px-4 py-3 text-sm text-amber-950 dark:border-amber-900/60 dark:bg-amber-950/30 dark:text-amber-100">
      <Info className="mt-0.5 size-4 shrink-0" aria-hidden />
      <span>
        These are the general steps each government&apos;s own pages describe, to help you keep track. They aren&apos;t immigration
        advice: rules change and depend on your nationality and situation, so follow the official pages, and ask your
        university&apos;s international office or a licensed adviser if you&apos;re unsure.
      </span>
    </p>
  );
}
