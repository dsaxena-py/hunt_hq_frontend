import Link from "next/link";
import { Suspense } from "react";

import { AuthShell } from "@/components/AuthShell";
import { ResetPasswordForm } from "@/components/AuthForms";
import { buttonClass } from "@/components/ui";
import { ApiError, checkPasswordReset } from "@/lib/api";

// The link's token is in the URL: don't pass it on to other sites.
export const metadata = { title: "Choose a new password · Hunt HQ", referrer: "no-referrer" as const };

export default function ResetPasswordPage({ searchParams }: PageProps<"/reset-password">) {
  return (
    <AuthShell title={<>Choose a new <em>password.</em></>} subtitle="Pick something you haven't used here before.">
      <Suspense>
        <ResetView searchParams={searchParams} />
      </Suspense>
    </AuthShell>
  );
}

async function ResetView({ searchParams }: { searchParams: PageProps<"/reset-password">["searchParams"] }) {
  const raw = (await searchParams).token;
  const token = typeof raw === "string" ? raw : "";
  let valid = token !== "";
  if (valid) {
    try {
      await checkPasswordReset(token);
    } catch (err) {
      // Anything but a dead link (say, the backend is down): show the form,
      // which reports the problem when submitted.
      if (err instanceof ApiError && (err.status === 410 || err.status === 400)) valid = false;
    }
  }
  if (!valid) {
    return (
      <div className="space-y-5">
        <p role="alert" className="rounded-lg bg-amber-50 px-3 py-2 text-sm text-amber-800 dark:bg-amber-950 dark:text-amber-300">
          This link has expired or was already used. Reset links work once, for an hour.
        </p>
        <Link href="/forgot-password" className={`${buttonClass.primary} h-11 w-full`}>
          Send a new link
        </Link>
      </div>
    );
  }
  return <ResetPasswordForm token={token} />;
}
