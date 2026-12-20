import { CheckCircle2, Puzzle } from "lucide-react";
import Link from "next/link";

import type { Completion } from "@/lib/types";
import { EXTENSION } from "@/lib/features";

/** How complete the profile is for applications, with links to what's missing. */
export function ProfileCompletion({ completion, compact }: { completion: Completion; compact?: boolean }) {
  const { percent, missing } = completion;
  const done = missing.length === 0;
  return (
    <div
      className={`anim-rise rounded-2xl border p-5 ${
        done
          ? "border-emerald-200 bg-emerald-50/70 dark:border-emerald-900 dark:bg-emerald-950/40"
          : "border-amber-200 bg-amber-50/70 dark:border-amber-900 dark:bg-amber-950/40"
      }`}
    >
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div className="flex items-center gap-3">
          {done ? (
            <CheckCircle2 className="size-5 text-emerald-700 dark:text-emerald-400" strokeWidth={1.8} aria-hidden />
          ) : (
            <Puzzle className="size-5 text-amber-700 dark:text-amber-400" strokeWidth={1.8} aria-hidden />
          )}
          <div>
            <p className="font-medium text-neutral-900 dark:text-neutral-50">
              {EXTENSION
                ? done
                  ? "Profile complete: auto apply is on"
                  : `Profile ${percent}% complete`
                : done
                  ? "Key details filled in"
                  : `Key details: ${completion.done} of ${completion.total}`}
            </p>
            <p className="text-xs text-neutral-600 dark:text-neutral-400">
              {!EXTENSION ? (
                done ? (
                  "Matching, visa badges and prepared answers have what they need. Everything else is optional."
                ) : (
                  "These power your match scores, visa badges and prepared answers. Everything else is optional."
                )
              ) : done && compact ? (
                "Every detail auto apply needs is filled in."
              ) : done ? (
                <>
                  Connect the{" "}
                  <Link href="/extension" className="underline underline-offset-2">
                    browser extension
                  </Link>{" "}
                  to send applications for you.
                </>
              ) : (
                "Auto apply turns on once every detail below is filled in, so forms never go out with guesses."
              )}
            </p>
          </div>
        </div>
        <span className="font-display text-3xl tabular-nums">
          {EXTENSION ? `${percent}%` : `${completion.done}/${completion.total}`}
        </span>
      </div>
      <div
        className="mt-4 h-2 overflow-hidden rounded-full bg-white/80 dark:bg-neutral-900/60"
        role="progressbar"
        aria-valuemin={0}
        aria-valuemax={100}
        aria-valuenow={percent}
        aria-label={EXTENSION ? "Profile completeness" : "Key details filled in"}
      >
        <div
          className={`h-full rounded-full transition-[width] duration-700 ${done ? "bg-emerald-600" : "bg-amber-500"}`}
          style={{ width: `${percent}%` }}
        />
      </div>
      {!done && !compact && (
        <ul className="mt-4 flex flex-wrap gap-1.5">
          {missing.map((m) => (
            <li key={m.field}>
              <a
                href={m.field === "resume" ? "#resume" : `#${m.field}`}
                className="inline-flex rounded-full border border-amber-300/80 bg-white/80 px-2.5 py-1 text-xs text-amber-900 hover:border-amber-500 dark:border-amber-800 dark:bg-neutral-900/60 dark:text-amber-200"
              >
                {m.label}
              </a>
            </li>
          ))}
        </ul>
      )}
      {!done && compact && (
        <Link href="/profile" className="mt-3 inline-block text-xs font-medium underline underline-offset-2">
          Finish your profile ({missing.length} left)
        </Link>
      )}
    </div>
  );
}
