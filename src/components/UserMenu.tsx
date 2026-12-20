import { BookMarked, CreditCard, IdCard, MessageCircleQuestion, LogOut, Puzzle, ShieldCheck } from "lucide-react";
import Link from "next/link";

import { signOut } from "@/app/auth-actions";
import { getProfile, listAlerts } from "@/lib/api";
import { getSessionToken } from "@/lib/session";
import type { Alert, Plan, Trial } from "@/lib/types";

import { AlertsBell } from "./AlertsBell";
import { NavLinks } from "./NavLinks";
import { PlanChip } from "./PlanChip";
import { buttonClass, iconButtonClass } from "./ui";
import { EXTENSION } from "@/lib/features";

/** Header navigation for the signed-in user. Reads the session, so render inside <Suspense>. */
export async function UserMenu() {
  if (!(await getSessionToken())) {
    return (
      <div className="ml-auto">
        <Link href="/signin" className={buttonClass.secondary}>
          Sign in
        </Link>
      </div>
    );
  }
  let name = "Profile";
  let trial: Trial | undefined;
  let plan: Plan | undefined;
  let admin = false;
  let alerts: Alert[] = [];
  let unread = 0;
  try {
    const [{ email, profile, trial: t, plan: p, is_admin }, a] = await Promise.all([
      getProfile(),
      listAlerts().catch(() => ({ alerts: [], unread: 0 })),
    ]);
    name = profile.first_name || email;
    trial = t;
    plan = p;
    admin = is_admin;
    ({ alerts, unread } = a);
  } catch {
    // Fall back to a generic label; the page itself shows any error.
  }
  return (
    <>
      <nav aria-label="Main" className="mx-auto">
        <NavLinks />
      </nav>
      <div className="flex items-center gap-1">
        {plan && <PlanChip plan={plan} trial={trial} />}
        <AlertsBell alerts={alerts} unread={unread} />
        <Link
          href="/billing"
          transitionTypes={["nav-tab"]}
          className={`${iconButtonClass} lg:hidden`}
          title="Plans and billing"
        >
          <CreditCard className="size-4" strokeWidth={1.8} aria-hidden />
          <span className="sr-only">Plans and billing</span>
        </Link>
        {/* Desktop-only: the extension needs a desktop browser, and space is short on phones. */}
        <div className="hidden items-center gap-1 sm:flex">
          {admin && (
            <Link
              href="/admin/trials"
              transitionTypes={["nav-tab"]}
              className={iconButtonClass}
              title="Admin"
            >
              <ShieldCheck className="size-4" strokeWidth={1.8} aria-hidden />
              <span className="sr-only">Admin</span>
            </Link>
          )}
          <Link
            href="/answers"
            transitionTypes={["nav-tab"]}
            className={iconButtonClass}
            title="Answer bank"
          >
            <BookMarked className="size-4" strokeWidth={1.8} aria-hidden />
            <span className="sr-only">Answer bank</span>
          </Link>
          <Link
            href="/visa"
            transitionTypes={["nav-tab"]}
            className={iconButtonClass}
            title="Visa tools"
          >
            <IdCard className="size-4" strokeWidth={1.8} aria-hidden />
            <span className="sr-only">Visa tools</span>
          </Link>
          <Link
            href="/replies"
            transitionTypes={["nav-tab"]}
            className={iconButtonClass}
            title="Will they reply?"
          >
            <MessageCircleQuestion className="size-4" strokeWidth={1.8} aria-hidden />
            <span className="sr-only">Will they reply?</span>
          </Link>
          {EXTENSION && (
          <Link
            href="/extension"
            transitionTypes={["nav-tab"]}
            className={iconButtonClass}
            title="Browser extension"
          >
            <Puzzle className="size-4" strokeWidth={1.8} aria-hidden />
            <span className="sr-only">Browser extension</span>
          </Link>
          )}
        </div>
        <Link
          href="/profile"
          transitionTypes={["nav-tab"]}
          className="press flex items-center gap-2 rounded-full py-1 pr-1 pl-1 text-sm text-neutral-700 hover:bg-neutral-900/5 sm:pr-3 dark:text-neutral-300 dark:hover:bg-white/5"
        >
          <span className="grid size-8 place-items-center rounded-full bg-amber-100 font-display text-base text-amber-900 ring-2 ring-white dark:bg-amber-900 dark:text-amber-100 dark:ring-neutral-900">
            {(name.trim()[0] ?? "?").toUpperCase()}
          </span>
          <span className="hidden max-w-[8rem] truncate sm:inline">{name}</span>
        </Link>
        <form action={signOut}>
          <button type="submit" className={iconButtonClass} title="Sign out">
            <LogOut className="size-4" strokeWidth={1.8} aria-hidden />
            <span className="sr-only">Sign out</span>
          </button>
        </form>
      </div>
    </>
  );
}
