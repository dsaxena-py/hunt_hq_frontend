import { SignUpForm } from "@/components/AuthForms";
import { Card } from "@/components/ui";

export const metadata = { title: "Create account · Hunt HQ" };

export default function SignUpPage() {
  return (
    <div className="mx-auto max-w-sm space-y-6 pt-8">
      <div className="text-center">
        <h1 className="text-2xl font-semibold tracking-tight">Create your account</h1>
        <p className="mt-1 text-sm text-neutral-500">Fresh jobs every morning, in one place.</p>
      </div>
      <Card className="p-6">
        <SignUpForm />
      </Card>
    </div>
  );
}
