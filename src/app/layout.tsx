import type { Metadata, Viewport } from "next";
import { Geist, Geist_Mono, Instrument_Serif } from "next/font/google";
import Link from "next/link";
import { Suspense } from "react";

import { LogoMark } from "@/components/illustrations";
import { TrialNotice } from "@/components/Trial";
import { UserMenu } from "@/components/UserMenu";

import "./globals.css";

const geistSans = Geist({
  variable: "--font-geist-sans",
  subsets: ["latin"],
});

const geistMono = Geist_Mono({
  variable: "--font-geist-mono",
  subsets: ["latin"],
});

const instrumentSerif = Instrument_Serif({
  variable: "--font-instrument-serif",
  subsets: ["latin"],
  weight: "400",
  style: ["normal", "italic"],
});

export const metadata: Metadata = {
  title: "Hunt HQ",
  description: "Your daily job hunt, in one place.",
};

export const viewport: Viewport = {
  themeColor: [
    { media: "(prefers-color-scheme: light)", color: "#faf8f5" },
    { media: "(prefers-color-scheme: dark)", color: "#151311" },
  ],
};

export default function RootLayout({ children }: LayoutProps<"/">) {
  return (
    <html
      lang="en"
      className={`${geistSans.variable} ${geistMono.variable} ${instrumentSerif.variable} h-full antialiased`}
    >
      <body className="relative flex min-h-full flex-col bg-neutral-50 text-neutral-900 dark:bg-neutral-950 dark:text-neutral-100">
        <div aria-hidden className="pointer-events-none fixed inset-0 -z-10">
          <div className="paper-dots absolute inset-0" />
          <div className="absolute -top-40 left-1/2 h-[28rem] w-[60rem] -translate-x-1/2 rounded-full bg-amber-100/50 blur-3xl dark:bg-amber-900/10" />
          <div className="absolute top-60 -right-40 h-96 w-96 rounded-full bg-emerald-100/50 blur-3xl dark:bg-emerald-900/10" />
          <div className="grain absolute inset-0" />
        </div>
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
          {children}
        </main>
        <footer className="mx-auto flex w-full max-w-6xl flex-wrap items-center justify-between gap-2 px-4 pb-8 text-xs text-neutral-400 sm:px-6 2xl:max-w-7xl">
          <span>Fresh jobs every morning at 8:45.</span>
          <nav aria-label="Legal" className="flex gap-4">
            <Link href="/privacy" className="hover:text-neutral-700 dark:hover:text-neutral-200">
              Privacy
            </Link>
            <Link href="/terms" className="hover:text-neutral-700 dark:hover:text-neutral-200">
              Terms
            </Link>
          </nav>
        </footer>
      </body>
    </html>
  );
}
