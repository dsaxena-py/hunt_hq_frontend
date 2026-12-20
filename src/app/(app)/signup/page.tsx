import { Suspense } from "react";

import { AuthShell } from "@/components/AuthShell";
import { SignUpForm } from "@/components/AuthForms";
import { legal } from "@/lib/legal";

export const metadata = { title: "Create account · Hunt HQ" };

export default function SignUpPage() {
  return (
    <AuthShell title={<>Start your <em>hunt.</em></>} subtitle={`A job or a university place, tracked in one place. Free for ${legal.trialDays} days.`}>
      <Suspense>
        <SignUpForm />
      </Suspense>
    </AuthShell>
  );
}
