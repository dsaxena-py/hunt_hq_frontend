import { AuthShell } from "@/components/AuthShell";
import { SignUpForm } from "@/components/AuthForms";
import { legal } from "@/lib/legal";

export const metadata = { title: "Create account · Hunt HQ" };

export default function SignUpPage() {
  return (
    <AuthShell title={<>Start your <em>hunt.</em></>} subtitle={`Fresh jobs every 4 hours, in one place. Free for ${legal.trialDays} days.`}>
      <SignUpForm />
    </AuthShell>
  );
}
