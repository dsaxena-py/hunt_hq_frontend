import Link from "next/link";
import { Suspense } from "react";

import { LogoMark } from "@/components/illustrations";
import { RegionNotice } from "@/components/RegionNotice";
import { TrialNotice } from "@/components/Trial";
import { UserMenu } from "@/components/UserMenu";

/** The signed-in app's frame: header with navigation, the page, and the footer. */
export default function AppLayout({ children }: LayoutProps<"/">) {
  return (
    <>
      <header
        style={{ viewTransitionName: "site-header" }}
        className="sticky top-0 z-20 border-b border-neutral-200/60 bg-neutral-50/75 backdrop-blur-xl dark:border-neutral-800/60 dark:bg-neutral-950/75"
      >
        <div className="mx-auto flex h-16 max-w-6xl items-center gap-3 px-4 sm:px-6 2xl:max-w-7xl">
          <Link href="/" transitionTypes={["nav-tab"]} className="group flex shrink-0 items-center gap-2.5">
            <LogoMark className="size-8 text-neutral-900 transition-transform duration-500 group-hover:-rotate-6 dark:text-neutral-100 dark:[--logo-fg:#1f1c19]" />
            <span className="hidden font-display text-[1.35rem] leading-none tracking-tight whitespace-nowrap min-[420px]:inline">
              Hunt HQ
            </span>
          </Link>
          <Suspense>
            <UserMenu />
          </Suspense>
        </div>
      </header>
      <main className="mx-auto w-full max-w-6xl flex-1 px-4 py-8 sm:px-6 2xl:max-w-7xl">
        <Suspense>
          <TrialNotice />
        </Suspense>
        <Suspense>
          <RegionNotice />
        </Suspense>
        {children}
      </main>
      <footer className="mx-auto flex w-full max-w-6xl flex-wrap items-center justify-between gap-2 px-4 pb-8 text-xs text-neutral-400 sm:px-6 2xl:max-w-7xl">
        <span>Hunt HQ: jobs and university places, tracked in one place.</span>
        <nav aria-label="Legal" className="flex gap-4">
          <Link href="/privacy" className="hover:text-neutral-700 dark:hover:text-neutral-200">
            Privacy
          </Link>
          <Link href="/terms" className="hover:text-neutral-700 dark:hover:text-neutral-200">
            Terms
          </Link>
        </nav>
      </footer>
    </>
  );
}
