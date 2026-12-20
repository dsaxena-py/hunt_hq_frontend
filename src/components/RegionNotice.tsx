import { Globe2 } from "lucide-react";
import Link from "next/link";

import { getRegionRequest } from "@/lib/api";
import { countryName } from "@/lib/format";
import { getModeCookie, getSessionToken } from "@/lib/session";
import type { RegionRequestState } from "@/lib/types";

import { RegionRequestForm } from "./RegionRequestForm";

/**
 * Shown at the top of every page to users in a country Hunt HQ isn't open in
 * yet (the backend decides, from the profile's country or the IP address).
 * Jobs only: College hunt works from anywhere.
 */
export async function RegionNotice() {
  // College hunt is open in every country.
  if (!(await getSessionToken()) || (await getModeCookie()) === "college") return null;
  let state: RegionRequestState;
  try {
    state = await getRegionRequest();
  } catch {
    return null; // the page shows any error
  }
  if (state.region !== "") return null;
  return <ComingSoon state={state} />;
}

/** "Coming soon in your country", with a way to ask for it. Also used on Plans and Searches. */
export function ComingSoon({ state, compact = false }: { state: RegionRequestState; compact?: boolean }) {
  const name = countryName(state.country) || "your country";
  return (
    <div
      role="status"
      className={`anim-rise flex items-start gap-3 rounded-2xl border border-sky-200 bg-sky-50/80 px-4 py-3 text-sm text-sky-950 dark:border-sky-900 dark:bg-sky-950/40 dark:text-sky-100 ${compact ? "" : "mb-6"}`}
    >
      <Globe2 className="mt-0.5 size-4 shrink-0" strokeWidth={1.8} aria-hidden />
      <div className="min-w-0 flex-1 space-y-2">
        <p>
          <span className="font-medium">Coming soon in {name}.</span> Hunt HQ finds jobs and sells plans in the United States
          and India for now. Ask for {name} and we&apos;ll know where to open next.
        </p>
        {state.requested ? (
          <p className="font-medium">You&apos;ve asked for {name}. Thanks, we&apos;ll keep you posted.</p>
        ) : (
          <RegionRequestForm country={state.country} name={name} />
        )}
        <p className="text-xs opacity-80">
          Looking for jobs in the US or India? Set your country on your{" "}
          <Link href="/profile" className="underline underline-offset-2">
            profile
          </Link>
          .
        </p>
      </div>
    </div>
  );
}
