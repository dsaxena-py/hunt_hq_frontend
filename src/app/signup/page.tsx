import { AuthShell } from "@/components/AuthShell";
import { SignUpForm } from "@/components/AuthForms";

export const metadata = { title: "Create account · Hunt HQ" };

export default function SignUpPage() {
  return (
    <AuthShell title={<>Start your <em>hunt.</em></>} subtitle="Fresh jobs every morning, in one place.">
      <SignUpForm />
    </AuthShell>
  );
}
