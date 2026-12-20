import Link from "next/link";
import type { CSSProperties } from "react";

import { switchMode } from "@/app/college-actions";
import { ActionButton } from "@/components/ActionButton";
import { CollegeProfileForm } from "@/components/college/CollegeProfileForm";
import { CampusIllustration } from "@/components/illustrations";
import { ErrorBox, PageTransition, Reveal, SkeletonList } from "@/components/ui";
import { apiErrorMessage, getCollegeProfile } from "@/lib/api";

export const metadata = { title: "Welcome · Hunt HQ" };

/** College onboarding: the student's level and countries, then the dashboard. */
export default function CollegeWelcomePage() {
  return (
    <PageTransition>
      <div className="mx-auto max-w-3xl space-y-8 py-4">
        <div className="grid items-center gap-6 sm:grid-cols-[1fr_auto]">
          <div>
            <h1 className="anim-rise text-5xl leading-[1.05]">
              Where do you want <em>to study?</em>
            </h1>
            <p className="anim-rise mt-3 text-[15px] leading-relaxed text-neutral-600 dark:text-neutral-400" style={{ "--i": 1 } as CSSProperties}>
              Tell us the level and the countries you&apos;re looking at. Then build a shortlist from universities in the US, the UK,
              Canada, Australia, Germany and India, and keep every deadline in one place.
            </p>
          </div>
          <div className="anim-fade hidden w-56 sm:block" style={{ "--i": 2 } as CSSProperties}>
            <CampusIllustration />
          </div>
        </div>
        <Reveal fallback={<SkeletonList rows={3} />}>
          <Form />
        </Reveal>
        <div className="flex flex-col items-center gap-2 text-center text-xs text-neutral-500">
          <span>Looking for a job instead?</span>
          <ActionButton action={switchMode.bind(null, "jobs")} variant="ghost" pendingText="Switching…">
            Switch to Jobs
          </ActionButton>
          <span>
            Changed your mind?{" "}
            <Link href="/delete-account" className="underline underline-offset-4 hover:text-neutral-900 dark:hover:text-neutral-100">
              Delete your account
            </Link>
          </span>
        </div>
      </div>
    </PageTransition>
  );
}

async function Form() {
  let profile;
  try {
    ({ profile } = await getCollegeProfile());
  } catch (err) {
    return <ErrorBox title="Couldn't load your profile" message={apiErrorMessage(err)} />;
  }
  return <CollegeProfileForm initial={profile} onboarding />;
}
