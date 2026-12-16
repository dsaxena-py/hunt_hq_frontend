import Link from "next/link";

import { signOut } from "@/app/auth-actions";
import { getProfile } from "@/lib/api";
import { getSessionToken } from "@/lib/session";

/** Header links for the signed-in user. Reads the session, so render inside <Suspense>. */
export async function UserMenu() {
  if (!(await getSessionToken())) {
    return (
      <Link href="/signin" className="text-sm font-medium text-emerald-700 dark:text-emerald-400">
        Sign in
      </Link>
    );
  }
  let name = "Profile";
  try {
    const { email, profile } = await getProfile();
    name = profile.first_name || email;
  } catch {
    // Fall back to a generic label; the page itself shows any error.
  }
  return (
    <div className="flex items-center gap-1 sm:gap-3">
      <Link
        href="/profile"
        className="max-w-[5rem] truncate text-sm sm:max-w-[9rem] text-neutral-600 hover:text-neutral-900 dark:text-neutral-400 dark:hover:text-white"
      >
        {name}
      </Link>
      <form action={signOut}>
        <button
          type="submit"
          className="rounded-md px-2 py-1 text-sm text-neutral-500 hover:bg-neutral-100 hover:text-neutral-900 dark:hover:bg-neutral-800 dark:hover:text-white"
        >
          Sign out
        </button>
      </form>
    </div>
  );
}
