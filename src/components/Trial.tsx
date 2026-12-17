import { Hourglass } from "lucide-react";
import Link from "next/link";

import { getProfile } from "@/lib/api";
import { getSessionToken } from "@/lib/session";
import type { Trial } from "@/lib/types";

import { TrialRequestForm } from "./TrialRequestForm";

/** Days left before the trial ends at which the notice appears. */
const WARN_DAYS = 3;

const endDate = (t: Trial) => new Date(t.ends_at).toLocaleDateString("en-US", { month: "long", day: "numeric" });

/**
 * Header chip: days left in the free trial. Hidden below the lg breakpoint, where the
 * header is full of nav labels; TrialNotice covers the last days there.
 */
export function TrialChip({ trial }: { trial: Trial }) {
  const soon = trial.active && trial.days_left <= WARN_DAYS;
  const tone = !trial.active
    ? "border-red-200 bg-red-50 text-red-800 dark:border-red-900 dark:bg-red-950/60 dark:text-red-200"
    : soon
      ? "border-amber-200 bg-amber-50 text-amber-900 dark:border-amber-900 dark:bg-amber-950/60 dark:text-amber-200"
      : "border-neutral-200 bg-white/70 text-neutral-600 dark:border-neutral-800 dark:bg-neutral-900/60 dark:text-neutral-300";
  const label = trial.active ? `${trial.days_left} day${trial.days_left === 1 ? "" : "s"} left in your free trial` : "Free trial ended";
  return (
    <Link
      href="/terms#trial"
      title={trial.active ? `Free trial ends ${endDate(trial)}` : `Free trial ended ${endDate(trial)}`}
      aria-label={label}
      className={`press hidden h-8 shrink-0 lg:inline-flex items-center gap-1.5 rounded-full border px-2.5 text-xs font-medium tabular-nums ${tone}`}
    >
      <Hourglass className="size-3.5" strokeWidth={1.8} aria-hidden />
      {trial.active ? `${trial.days_left} ${trial.days_left === 1 ? "day" : "days"} left` : "Trial ended"}
    </Link>
  );
}

/** Days after a reply to an extension request during which the notice still shows it. */
const REPLY_DAYS = 7;

/** Whether a time is within the last `days` days. Kept out of the component for the purity lint. */
function within(iso: string, days: number) {
  return Date.now() - new Date(iso).getTime() < days * 86_400_000;
}

const shortDate = (iso: string) => new Date(iso).toLocaleDateString("en-US", { month: "long", day: "numeric" });

const tones = {
  red: "border-red-200 bg-red-50/80 text-red-900 dark:border-red-900 dark:bg-red-950/50 dark:text-red-200",
  amber: "border-amber-200 bg-amber-50/80 text-amber-900 dark:border-amber-900 dark:bg-amber-950/50 dark:text-amber-200",
  green: "border-emerald-200 bg-emerald-50/80 text-emerald-900 dark:border-emerald-900 dark:bg-emerald-950/50 dark:text-emerald-200",
};

/**
 * A notice at the top of every page in the trial's last days and after it ends, with a
 * way to ask for more time; also shows the reply to a request for a few days.
 */
export async function TrialNotice() {
  if (!(await getSessionToken())) return null;
  let profile;
  try {
    profile = await getProfile();
  } catch {
    return null; // the page shows any error
  }
  const { trial, request, can_request, request_blocked } = profile;
  if (!trial) return null;
  const ended = !trial.active;
  const soon = trial.active && trial.days_left <= WARN_DAYS;
  const pending = request?.status === "pending";
  const recentReply =
    request && request.status !== "pending" && request.decided_at
      ? within(request.decided_at, REPLY_DAYS)
      : false;
  const approved = recentReply && request?.status === "approved";
  if (!ended && !soon && !pending && !approved) return null;

  const tone = ended ? tones.red : approved && !soon ? tones.green : tones.amber;
  let headline: string;
  if (approved && !ended) {
    headline = `Your free trial was extended by ${request!.days} day${request!.days === 1 ? "" : "s"}, to ${endDate(trial)}.`;
  } else if (ended) {
    headline = `Your free trial ended on ${endDate(trial)}.`;
  } else {
    headline = `Your free trial ends in ${trial.days_left} day${trial.days_left === 1 ? "" : "s"}, on ${endDate(trial)}.`;
  }
  const detail = ended
    ? "Job searches, resume checks, and preparing and sending applications are paused. Everything you've saved is still here."
    : approved && !soon
      ? null
      : "After that, job searches, resume checks, and preparing and sending applications pause. Everything you've saved stays.";

  return (
    <div role="status" className={`anim-rise mb-6 flex items-start gap-3 rounded-2xl border px-4 py-3 text-sm ${tone}`}>
      <Hourglass className="mt-0.5 size-4 shrink-0" strokeWidth={1.8} aria-hidden />
      <div className="min-w-0 flex-1 space-y-2">
        <p>
          <span className="font-medium">{headline}</span> {detail && <>{detail} </>}
          Paid plans are coming soon. We&apos;ll tell you before anything changes, and you&apos;ll never be charged
          without agreeing.{" "}
          <Link href="/terms#trial" className="underline underline-offset-2">
            How the trial works
          </Link>
        </p>
        {request?.response && recentReply && (
          <p className="rounded-xl bg-white/60 px-3 py-2 dark:bg-neutral-900/40">
            <span className="font-medium">Our reply:</span> {request.response}
          </p>
        )}
        {pending ? (
          <p className="text-xs opacity-90">
            You asked for more time on {shortDate(request!.created_at)}. We&apos;ll reply soon.
          </p>
        ) : request?.status === "declined" && recentReply && !can_request ? (
          <p className="text-xs opacity-90">We couldn&apos;t extend your trial this time.</p>
        ) : null}
        {(ended || soon) &&
          !pending &&
          (can_request ? (
            <div className="flex flex-wrap items-center gap-2">
              {request?.status === "declined" && recentReply && (
                <p className="text-xs opacity-90">We couldn&apos;t extend your trial last time.</p>
              )}
              <TrialRequestForm again={request?.status === "declined"} />
            </div>
          ) : (
            request_blocked && <p className="text-xs opacity-90">{request_blocked}</p>
          ))}
      </div>
    </div>
  );
}
