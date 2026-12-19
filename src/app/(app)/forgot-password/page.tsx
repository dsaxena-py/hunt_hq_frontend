import { AuthShell } from "@/components/AuthShell";
import { ForgotPasswordForm } from "@/components/AuthForms";

export const metadata = { title: "Forgot password · Hunt HQ" };

export default function ForgotPasswordPage() {
  return (
    <AuthShell title={<>Forgot your <em>password?</em></>} subtitle="Enter your email and we'll send you a link to choose a new one.">
      <ForgotPasswordForm />
    </AuthShell>
  );
}
