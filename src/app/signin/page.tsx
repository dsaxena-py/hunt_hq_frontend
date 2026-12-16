import { Suspense } from "react";

import { AuthShell } from "@/components/AuthShell";
import { SignInForm } from "@/components/AuthForms";

export const metadata = { title: "Sign in · Hunt HQ" };

export default function SignInPage() {
  return (
    <AuthShell title={<>Welcome <em>back.</em></>} subtitle="Sign in to see this morning's jobs.">
      <Suspense>
        <SignInForm />
      </Suspense>
    </AuthShell>
  );
}
