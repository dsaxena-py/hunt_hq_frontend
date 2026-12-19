import { DeleteAccount } from "@/components/DeleteAccount";
import { PageTransition } from "@/components/ui";

export const metadata = { title: "Delete account · Hunt HQ" };

/** Reachable before onboarding (src/proxy.ts), for accounts without a resume, which can't open /profile yet. */
export default function DeleteAccountPage() {
  return (
    <PageTransition>
      <div className="mx-auto max-w-3xl py-4">
        <DeleteAccount startOpen />
      </div>
    </PageTransition>
  );
}
