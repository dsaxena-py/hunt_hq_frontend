import { BadgeCheck, CircleSlash, FileText, Plane } from "lucide-react";
import type { CSSProperties } from "react";

import { getVisaData } from "@/lib/api";
import type { Job } from "@/lib/types";

import { Badge, Card } from "./ui";

const plural = (n: number, one: string, many = one + "s") => `${n.toLocaleString("en-US")} ${n === 1 ? one : many}`;

/** A short visa signal for job cards: what the posting says, else the employer's filings. */
export function VisaBadge({ job }: { job: Job }) {
  if (job.visa_posting === "no") {
    return (
      <Badge icon={<CircleSlash className="size-3" strokeWidth={2} aria-hidden />}>No visa sponsorship</Badge>
    );
  }
  if (job.visa_posting === "yes") {
    return (
      <Badge tone="green" icon={<BadgeCheck className="size-3" strokeWidth={2} aria-hidden />}>
        Sponsors visas
      </Badge>
    );
  }
  // H-1B filings are about US jobs only.
  if (job.sponsor && job.sponsor.filings > 0 && !outsideUS(job)) {
    return (
      <Badge tone="blue" icon={<Plane className="size-3" strokeWidth={2} aria-hidden />}>
        {plural(job.sponsor.filings, "H-1B filing")} · {job.sponsor.fiscal_year}
      </Badge>
    );
  }
  return null;
}

/** Jobs in another country (e.g. India), where US H-1B filings don't apply. */
const outsideUS = (job: Job) => Boolean(job.country) && job.country!.toUpperCase() !== "US";

/** The job page's visa section: the posting's own words and the employer's H-1B history (US jobs). */
export async function VisaCard({ job, needsSponsorship }: { job: Job; needsSponsorship: boolean | null }) {
  let data;
  try {
    data = await getVisaData();
  } catch {
    data = null;
  }
  const s = job.sponsor;
  return (
    <Card className="anim-rise space-y-3" style={{ "--i": 1 } as CSSProperties}>
      <div className="flex items-center justify-between gap-2">
        <h2 className="font-display text-2xl">Visa sponsorship</h2>
        {needsSponsorship && <Badge tone="amber">You need it</Badge>}
      </div>

      <div className="space-y-1 text-sm">
        <p className="text-xs font-medium tracking-wide text-neutral-500 uppercase">The posting</p>
        {job.visa_posting === "" ? (
          <p className="text-neutral-600 dark:text-neutral-400">Doesn&apos;t mention sponsorship.</p>
        ) : (
          <>
            <p className="flex items-center gap-1.5 font-medium">
              {job.visa_posting === "yes" ? (
                <BadgeCheck className="size-4 text-emerald-600 dark:text-emerald-400" strokeWidth={1.8} aria-hidden />
              ) : (
                <CircleSlash className="size-4 text-red-600 dark:text-red-400" strokeWidth={1.8} aria-hidden />
              )}
              {job.visa_posting === "yes" ? "Says it offers sponsorship" : "Says it doesn't sponsor"}
            </p>
            {job.visa_quote && (
              <blockquote className="border-l-2 border-neutral-300 pl-3 text-neutral-600 italic dark:border-neutral-700 dark:text-neutral-400">
                “{job.visa_quote}”
              </blockquote>
            )}
          </>
        )}
      </div>

      <div className="space-y-1 text-sm">
        <p className="text-xs font-medium tracking-wide text-neutral-500 uppercase">H-1B history</p>
        {outsideUS(job) ? (
          <p className="text-neutral-600 dark:text-neutral-400">
            This job isn&apos;t in the US, so US H-1B filings don&apos;t apply.
          </p>
        ) : s ? (
          <>
            <p>
              <span className="font-medium">{s.name}</span> had {plural(s.filings, "H-1B application")} certified in{" "}
              {s.fiscal_year}.
            </p>
            {s.top_titles.length > 0 && (
              <ul className="mt-1.5 space-y-1 text-xs text-neutral-600 dark:text-neutral-400">
                {s.top_titles.map((t) => (
                  <li key={t.title} className="flex justify-between gap-3">
                    <span className="truncate capitalize">{t.title.toLowerCase()}</span>
                    <span className="shrink-0 tabular-nums">{t.count.toLocaleString("en-US")}</span>
                  </li>
                ))}
              </ul>
            )}
          </>
        ) : data?.loaded ? (
          <p className="text-neutral-600 dark:text-neutral-400">
            No H-1B filings found under “{job.company}” in {data.fiscal_year}. The filing may use a different legal name.
          </p>
        ) : (
          <p className="text-neutral-600 dark:text-neutral-400">Filing history isn&apos;t loaded yet.</p>
        )}
      </div>

      <p className="flex gap-1.5 text-xs text-neutral-500">
        <FileText className="mt-0.5 size-3.5 shrink-0" strokeWidth={1.8} aria-hidden />
        From the US Department of Labor&apos;s public filing data. A filing shows the employer has sponsored this kind
        of role before; it doesn&apos;t promise they&apos;ll sponsor you. Confirm with the recruiter.
      </p>
    </Card>
  );
}
