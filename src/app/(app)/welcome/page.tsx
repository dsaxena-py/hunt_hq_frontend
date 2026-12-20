import { Check, Sparkles } from "lucide-react";
import Link from "next/link";
import type { CSSProperties } from "react";

import { readResumeAgain } from "@/app/(app)/profile/actions";
import { switchMode } from "@/app/college-actions";
import { ActionButton } from "@/components/ActionButton";
import { AutoRefresh } from "@/components/AutoRefresh";
import { ProfileIllustration, SearchIllustration } from "@/components/illustrations";
import { ResumeDrop } from "@/components/ResumeDrop";
import { SearchForm, type SearchDefaults } from "@/components/SourceForms";
import { Badge, ErrorBox, PageTransition, Reveal, SkeletonList, buttonClass } from "@/components/ui";
import { apiErrorMessage, getProfile } from "@/lib/api";
import { countryName } from "@/lib/format";
import type { Profile, ProfileResponse, Region } from "@/lib/types";

import { createFirstSearch, finishOnboarding, uploadFirstResume } from "./actions";

export const metadata = { title: "Welcome · Hunt HQ" };

export default function WelcomePage() {
  return (
    <PageTransition>
      <Reveal fallback={<SkeletonList rows={2} />}>
        <Welcome />
      </Reveal>
    </PageTransition>
  );
}

function Steps({ step }: { step: 1 | 2 }) {
  const items = ["Your resume", "Your first search", "Fresh jobs"];
  return (
    <ol className="flex flex-wrap items-center gap-2 text-sm">
      {items.map((label, i) => {
        const n = i + 1;
        const done = n < step;
        const current = n === step;
        return (
          <li key={label} className="flex items-center gap-2">
            {i > 0 && <span className="h-px w-6 bg-neutral-300 dark:bg-neutral-700" aria-hidden />}
            <span
              className={`grid size-6 place-items-center rounded-full text-xs font-semibold ${
                done || current
                  ? "bg-neutral-900 text-white dark:bg-neutral-100 dark:text-neutral-900"
                  : "bg-neutral-200 text-neutral-500 dark:bg-neutral-800"
              }`}
            >
              {done ? <Check className="size-3.5" strokeWidth={3} aria-hidden /> : n}
            </span>
            <span className={current ? "font-medium text-neutral-900 dark:text-neutral-100" : "text-neutral-500"}>{label}</span>
          </li>
        );
      })}
    </ol>
  );
}

const remoteToSite: Record<string, string> = { remote: "remote", hybrid: "hybrid", onsite: "onsite" };

function defaultsFrom(p: Profile, region: Region | ""): SearchDefaults {
  return {
    role: p.target_titles?.[0] || p.current_title || "",
    location: [p.city, p.state].filter(Boolean).join(", "),
    work_site: remoteToSite[p.remote_preference] ?? "any",
    salary_min: p.min_salary ? String(p.min_salary) : "",
    country: region || "us",
  };
}

async function Welcome() {
  let data: ProfileResponse;
  try {
    data = await getProfile();
  } catch (err) {
    return <ErrorBox title="Couldn't load your account" message={apiErrorMessage(err)} />;
  }
  const { resume, profile } = data;
  const firstName = profile.first_name;

  if (!resume) {
    return (
      <div className="mx-auto max-w-3xl space-y-8 py-4">
        <Steps step={1} />
        <div className="grid items-center gap-6 sm:grid-cols-[1fr_auto]">
          <div>
            <h1 className="anim-rise text-5xl leading-[1.05]">
              {firstName ? `Hi ${firstName}, ` : ""}let’s start with <em>your resume.</em>
            </h1>
            <p className="anim-rise mt-3 text-[15px] leading-relaxed text-neutral-600 dark:text-neutral-400" style={{ "--i": 1 } as CSSProperties}>
              Hunt HQ reads it once to fill in your profile, suggest your first search, and tailor it for each job you open.
            </p>
          </div>
          <div className="anim-fade hidden w-56 sm:block" style={{ "--i": 2 } as CSSProperties}>
            <ProfileIllustration />
          </div>
        </div>
        <div className="anim-rise" style={{ "--i": 2 } as CSSProperties}>
          <ResumeDrop action={uploadFirstResume} />
        </div>
        <div className="flex flex-col items-center gap-1 text-center text-xs text-neutral-500">
          <span>Applying to universities instead?</span>
          <ActionButton action={switchMode.bind(null, "college")} variant="ghost" pendingText="Switching…">
            Switch to College hunt
          </ActionButton>
        </div>
        <p className="text-center text-xs text-neutral-500">
          Changed your mind?{" "}
          <Link href="/delete-account" className="underline underline-offset-4 hover:text-neutral-900 dark:hover:text-neutral-100">
            Delete your account
          </Link>
        </p>
      </div>
    );
  }

  const parsing = resume.parse_status === "parsing";
  const doc = resume.parsed;
  return (
    <div className="mx-auto max-w-3xl space-y-8 py-4">
      <AutoRefresh active={parsing} />
      <Steps step={2} />

      <section className="anim-rise rounded-[28px] border border-neutral-200/80 bg-white/75 p-6 backdrop-blur dark:border-neutral-800 dark:bg-neutral-900/60">
        {parsing ? (
          <div className="flex flex-col items-center gap-2 py-2 text-center">
            <div className="w-44">
              <SearchIllustration />
            </div>
            <p className="font-display text-2xl">Reading {resume.file_name}…</p>
            <p className="text-sm text-neutral-500">Usually under a minute. Your first search is next.</p>
          </div>
        ) : resume.parse_status === "failed" ? (
          <div className="space-y-3">
            <ErrorBox title="Your resume couldn't be read" message={resume.parse_error ?? "Try again, or upload a different file."} />
            <div className="flex flex-wrap gap-2">
              <ActionButton action={readResumeAgain} pendingText="Starting…">
                Try again
              </ActionButton>
              <Link href="/profile" className={buttonClass.ghost}>
                Upload a different file
              </Link>
            </div>
          </div>
        ) : (
          <div className="space-y-3">
            <p className="flex items-center gap-2 text-sm font-medium text-emerald-700 dark:text-emerald-400">
              <Check className="size-4" strokeWidth={2.5} aria-hidden />
              {resume.file_name} uploaded
            </p>
            {doc.name && (
              <div>
                <p className="font-display text-3xl">{doc.name}</p>
                {doc.headline && <p className="text-neutral-500">{doc.headline}</p>}
              </div>
            )}
            {(doc.skills?.length ?? 0) > 0 && (
              <div className="flex flex-wrap gap-1.5">
                {doc.skills!.slice(0, 14).map((s, i) => (
                  <span key={s} className="anim-pop" style={{ "--i": i } as CSSProperties}>
                    <Badge>{s}</Badge>
                  </span>
                ))}
                {doc.skills!.length > 14 && <Badge tone="neutral">+{doc.skills!.length - 14} more</Badge>}
              </div>
            )}
            {resume.parse_status === "ready" && (
              <p className="flex items-center gap-2 text-sm text-neutral-500">
                <Sparkles className="size-3.5" aria-hidden />
                We filled in your profile from it.{" "}
                <Link href="/profile" className="underline underline-offset-4">
                  Check it
                </Link>
              </p>
            )}
          </div>
        )}
      </section>

      {!parsing && (
        <section className="anim-rise space-y-5" style={{ "--i": 1 } as CSSProperties}>
          <div>
            <h1 className="text-4xl leading-tight">
              What are you <em>looking for?</em>
            </h1>
            <p className="mt-2 text-[15px] text-neutral-600 dark:text-neutral-400">
              We’ll match it right away against the jobs we already have, then check for new ones every 4 hours.
            </p>
          </div>
          <div className="rounded-[28px] border border-neutral-200/80 bg-white/75 p-6 backdrop-blur dark:border-neutral-800 dark:bg-neutral-900/60">
            {data.region?.region === "" ? (
              <div className="space-y-4 text-sm text-neutral-600 dark:text-neutral-400">
                <p>
                  Searches open when Hunt HQ opens in {countryName(data.region.country) || "your country"}. Ask for it in the
                  note at the top of the page; you can finish your profile meanwhile.
                </p>
                <ActionButton action={finishOnboarding} variant="secondary" pendingText="…">
                  Continue
                </ActionButton>
              </div>
            ) : (
              <SearchForm
                action={createFirstSearch}
                defaults={defaultsFrom(profile, data.region?.region ?? "us")}
                submitLabel="Find jobs"
                pendingLabel="Starting…"
                secondary={
                  <ActionButton action={finishOnboarding} variant="ghost" pendingText="…">
                    Skip for now
                  </ActionButton>
                }
              />
            )}
          </div>
        </section>
      )}
    </div>
  );
}
