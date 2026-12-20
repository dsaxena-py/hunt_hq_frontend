import { BookMarked, CreditCard, IdCard, MessageCircleQuestion, LogOut, Puzzle, ShieldCheck } from "lucide-react";
import Link from "next/link";

import { signOut } from "@/app/auth-actions";
import { getProfile, listAlerts } from "@/lib/api";
import { getModeCookie, getSessionToken } from "@/lib/session";
import type { Alert, Mode, Plan, Trial } from "@/lib/types";

import { AlertsBell } from "./AlertsBell";
import { Avatar } from "./Avatar";
import { ModeSync } from "./ModeSync";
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
  let avatarAt = 0;
  let alerts: Alert[] = [];
  let unread = 0;
  // The cookie picks the menu; the account's mode wins when they differ (ModeSync).
  const mode: Mode = await getModeCookie();
  let accountMode: Mode = mode;
  try {
    const [{ email, profile, trial: t, plan: p, college_plan, is_admin, avatar_at, mode: m }, a] = await Promise.all([
      getProfile(),
      mode === "jobs" ? listAlerts().catch(() => ({ alerts: [], unread: 0 })) : { alerts: [], unread: 0 },
    ]);
    name = profile.first_name || email;
    trial = t;
    plan = mode === "college" ? college_plan : p;
    accountMode = m ?? "jobs";
    admin = is_admin;
    avatarAt = avatar_at ?? 0;
    ({ alerts, unread } = a);
  } catch {
    // Fall back to a generic label; the page itself shows any error.
  }
  return (
    <>
      {accountMode !== mode && <ModeSync mode={accountMode} />}
      <nav aria-label="Main" className="mx-auto">
        <NavLinks mode={mode} />
      </nav>
      <div className="flex items-center gap-1">
        {plan && <PlanChip plan={plan} trial={trial} />}
        {mode === "jobs" && <AlertsBell alerts={alerts} unread={unread} />}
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
          {mode === "jobs" && (
          <>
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
          </>
          )}
          {EXTENSION && mode === "jobs" && (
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
          <Avatar name={name} at={avatarAt} />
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
