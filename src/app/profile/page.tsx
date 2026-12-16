import { Suspense } from "react";

import { ProfileForm, ResumeSection } from "@/components/ProfileForm";
import { ErrorBox, SkeletonList } from "@/components/ui";
import { apiErrorMessage, getProfile } from "@/lib/api";

export const metadata = { title: "Profile · Hunt HQ" };

export default function ProfilePage({ searchParams }: PageProps<"/profile">) {
  return (
    <div className="space-y-5">
      <div>
        <h1 className="text-2xl font-semibold tracking-tight">Profile</h1>
        <p className="mt-1 text-sm text-neutral-500">The details Hunt HQ uses when it applies for you.</p>
      </div>
      <Suspense fallback={<SkeletonList rows={3} />}>
        <ProfileView searchParams={searchParams} />
      </Suspense>
    </div>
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
    <div className="space-y-4">
      {welcome && (
        <p className="rounded-xl bg-emerald-50 px-4 py-3 text-sm text-emerald-800 ring-1 ring-emerald-600/20 dark:bg-emerald-950 dark:text-emerald-300">
          Welcome to Hunt HQ! Fill in your profile and upload your resume, then add job searches on the Searches page.
        </p>
      )}
      <ResumeSection resume={data.resume} />
      <ProfileForm email={data.email} profile={data.profile} />
    </div>
  );
}
