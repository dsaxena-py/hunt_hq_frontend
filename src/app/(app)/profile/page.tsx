import { Sparkles } from "lucide-react";

import { ProfileIllustration } from "@/components/illustrations";
import { DeleteAccount } from "@/components/DeleteAccount";
import { ProfileCompletion } from "@/components/ProfileCompletion";
import { ProfileForm } from "@/components/ProfileForm";
import { ResumeList } from "@/components/ResumeList";
import { ErrorBox, PageHero, PageTransition, Reveal, SkeletonList } from "@/components/ui";
import { apiErrorMessage, getProfile } from "@/lib/api";

export const metadata = { title: "Profile · Hunt HQ" };

export default function ProfilePage({ searchParams }: PageProps<"/profile">) {
  return (
    <PageTransition>
      <div className="space-y-6">
        <PageHero eyebrow="Your profile" title={<>The details we <em>apply with.</em></>} illustration={<ProfileIllustration />}>
          Your resume and answers fill in every application, so you only type them once.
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
            Fill in your profile and upload your resume, then add job searches on the Searches page.
          </p>
        </div>
      )}
      <ProfileCompletion completion={data.completion} />
      <ResumeList resumes={data.resumes ?? []} max={5} />
      <ProfileForm email={data.email} profile={data.profile} completion={data.completion} india={data.region.region === "in"} />
      <DeleteAccount />
    </div>
  );
}
