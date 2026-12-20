import { Sparkles } from "lucide-react";
import { Suspense } from "react";

import { CollegeEmails } from "@/components/college/CollegeEmails";
import { CollegeProfileForm } from "@/components/college/CollegeProfileForm";
import { CampusIllustration, ProfileIllustration } from "@/components/illustrations";
import { ModeSwitchCard } from "@/components/ModeSwitchCard";
import { AvatarPicker } from "@/components/AvatarPicker";
import { DeleteAccount } from "@/components/DeleteAccount";
import { ProfileCompletion } from "@/components/ProfileCompletion";
import { ProfileForm } from "@/components/ProfileForm";
import { ResumeList } from "@/components/ResumeList";
import { ErrorBox, PageHero, PageTransition, Reveal, SkeletonList } from "@/components/ui";
import { apiErrorMessage, getCollegeProfile, getPreferences, getProfile } from "@/lib/api";
import { getModeCookie } from "@/lib/session";
import { EXTENSION, profileMeter } from "@/lib/features";

export const metadata = { title: "Profile · Hunt HQ" };

export default function ProfilePage({ searchParams }: PageProps<"/profile">) {
  return (
    <Suspense fallback={<SkeletonList rows={3} />}>
      <ByMode searchParams={searchParams} />
    </Suspense>
  );
}

async function ByMode({ searchParams }: { searchParams: PageProps<"/profile">["searchParams"] }) {
  if ((await getModeCookie()) === "college") return <CollegeProfilePage />;
  return <JobsProfilePage searchParams={searchParams} />;
}

function CollegeProfilePage() {
  return (
    <PageTransition>
      <div className="space-y-6">
        <PageHero eyebrow="Your profile" title={<>What you want <em>to study.</em></>} illustration={<CampusIllustration />}>
          Your goals, studies so far and test scores, so each program can be checked against what you have.
        </PageHero>
        <Reveal fallback={<SkeletonList rows={3} />}>
          <CollegeProfileView />
        </Reveal>
      </div>
    </PageTransition>
  );
}

async function CollegeProfileView() {
  let data, college, prefs;
  try {
    [data, college, prefs] = await Promise.all([getProfile(), getCollegeProfile(), getPreferences()]);
  } catch (err) {
    return <ErrorBox title="Couldn't load your profile" message={apiErrorMessage(err)} />;
  }
  return (
    <div className="space-y-5">
      <AvatarPicker name={data.profile.first_name || data.email} at={data.avatar_at ?? 0} />
      <CollegeProfileForm initial={college.profile} />
      <CollegeEmails prefs={prefs} />
      <ModeSwitchCard mode="college" />
      <DeleteAccount />
    </div>
  );
}

function JobsProfilePage({ searchParams }: { searchParams: PageProps<"/profile">["searchParams"] }) {
  return (
    <PageTransition>
      <div className="space-y-6">
        <PageHero eyebrow="Your profile" title={<>The details we <em>apply with.</em></>} illustration={<ProfileIllustration />}>
          {EXTENSION
            ? "Your resume and answers fill in every application, so you only type them once."
            : "A few key details power your matches and prepared answers. The rest is optional."}
        </PageHero>
        <Reveal fallback={<SkeletonList rows={3} />}>
          <ProfileView searchParams={searchParams} />
        </Reveal>
      </div>
    </PageTransition>
  );
}

async function ProfileView({ searchParams }: { searchParams: PageProps<"/profile">["searchParams"] }) {
  const welcome = (await searchParams).welcome === "1";
  let data;
  try {
    data = await getProfile();
  } catch (err) {
    return <ErrorBox title="Couldn't load your profile" message={apiErrorMessage(err)} />;
  }
  return (
    <div className="space-y-5">
      {welcome && (
        <div className="anim-pop flex items-start gap-3 rounded-2xl bg-neutral-900 px-5 py-4 text-sm text-neutral-100 dark:bg-neutral-100 dark:text-neutral-900">
          <Sparkles className="mt-0.5 size-4 shrink-0 text-amber-300 dark:text-amber-600" aria-hidden />
          <p>
            <span className="font-display text-lg">Welcome to Hunt HQ.</span>{" "}
            {EXTENSION
              ? "Fill in your profile and upload your resume, then add job searches on the Searches page."
              : "Upload your resume and fill in the key details, then add job searches on the Searches page."}
          </p>
        </div>
      )}
      <ProfileCompletion completion={profileMeter(data.completion)} />
      <AvatarPicker name={data.profile.first_name || data.email} at={data.avatar_at ?? 0} />
      <ResumeList resumes={data.resumes ?? []} max={5} />
      <ProfileForm email={data.email} profile={data.profile} completion={profileMeter(data.completion)} india={data.region.region === "in"} />
      <ModeSwitchCard mode="jobs" />
      <DeleteAccount />
    </div>
  );
}
