import { Suspense } from "react";

import { SignInForm } from "@/components/AuthForms";
import { Card } from "@/components/ui";

export const metadata = { title: "Sign in · Hunt HQ" };

export default function SignInPage() {
  return (
    <div className="mx-auto max-w-sm space-y-6 pt-8">
      <div className="text-center">
        <h1 className="text-2xl font-semibold tracking-tight">Sign in</h1>
        <p className="mt-1 text-sm text-neutral-500">Welcome back to Hunt HQ.</p>
      </div>
      <Card className="p-6">
        <Suspense>
          <SignInForm />
        </Suspense>
      </Card>
    </div>
  );
}
