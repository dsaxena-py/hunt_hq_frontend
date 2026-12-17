"use client";

import { BarChart3, Bell, Briefcase, CheckCheck } from "lucide-react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { useEffect, useRef, useState, useTransition } from "react";

import { readAlerts } from "@/app/feature-actions";
import type { Alert } from "@/lib/types";

import { LogoImage } from "./LogoImage";
import { iconButtonClass } from "./ui";

/** How often the header checks for new alerts while the tab is visible. */
const POLL_MS = 2 * 60_000;

function ago(iso: string) {
  const mins = Math.max(0, Math.round((Date.now() - new Date(iso).getTime()) / 60_000));
  if (mins < 1) return "just now";
  if (mins < 60) return `${mins} min ago`;
  const h = Math.round(mins / 60);
  if (h < 24) return `${h} h ago`;
  return new Date(iso).toLocaleDateString("en-US", { month: "short", day: "numeric" });
}

/** The bell in the header: new openings at watched companies and weekly reports. */
export function AlertsBell({ alerts, unread }: { alerts: Alert[]; unread: number }) {
  const [open, setOpen] = useState(false);
  const [, start] = useTransition();
  const router = useRouter();
  const box = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const id = setInterval(() => {
      if (document.visibilityState === "visible") router.refresh();
    }, POLL_MS);
    return () => clearInterval(id);
  }, [router]);

  useEffect(() => {
    if (!open) return;
    const onDown = (e: PointerEvent) => {
      if (box.current && !box.current.contains(e.target as Node)) setOpen(false);
    };
    const onKey = (e: KeyboardEvent) => e.key === "Escape" && setOpen(false);
    document.addEventListener("pointerdown", onDown);
    document.addEventListener("keydown", onKey);
    return () => {
      document.removeEventListener("pointerdown", onDown);
      document.removeEventListener("keydown", onKey);
    };
  }, [open]);

  const label = unread ? `Alerts, ${unread} new` : "Alerts";
  return (
    <div ref={box} className="relative">
      <button
        type="button"
        onClick={() => setOpen((o) => !o)}
        aria-expanded={open}
        aria-haspopup="dialog"
        title={label}
        className={`${iconButtonClass} relative`}
      >
        <Bell className="size-4" strokeWidth={1.8} aria-hidden />
        <span className="sr-only">{label}</span>
        {unread > 0 && (
          <span className="absolute top-1 right-1 grid min-w-4 place-items-center rounded-full bg-amber-600 px-1 text-[10px] leading-4 font-semibold text-white tabular-nums ring-2 ring-white dark:ring-neutral-950">
            {unread > 9 ? "9+" : unread}
          </span>
        )}
      </button>
      {open && (
        <div
          role="dialog"
          aria-label="Alerts"
          className="anim-pop absolute right-0 z-50 mt-2 w-[min(22rem,calc(100vw-2rem))] overflow-hidden rounded-2xl border border-neutral-200 bg-white shadow-xl dark:border-neutral-800 dark:bg-neutral-900"
        >
          <div className="flex items-center justify-between border-b border-neutral-100 px-4 py-2.5 dark:border-neutral-800">
            <p className="text-sm font-medium">Alerts</p>
            {unread > 0 && (
              <button
                type="button"
                onClick={() => start(async () => void (await readAlerts()))}
                className="inline-flex items-center gap-1 text-xs text-neutral-500 hover:text-neutral-900 dark:hover:text-white"
              >
                <CheckCheck className="size-3.5" aria-hidden />
                Mark all read
              </button>
            )}
          </div>
          {alerts.length === 0 ? (
            <p className="px-4 py-6 text-center text-sm text-neutral-500">
              Nothing yet. Watch a company on the{" "}
              <Link href="/sources#watchlist" onClick={() => setOpen(false)} className="font-medium underline underline-offset-2">
                Searches
              </Link>{" "}
              page to hear about new roles first.
            </p>
          ) : (
            <ul className="max-h-[60vh] divide-y divide-neutral-100 overflow-y-auto dark:divide-neutral-800">
              {alerts.map((a) => (
                <li key={a.id}>
                  <Link
                    href={a.link || "/"}
                    onClick={() => {
                      setOpen(false);
                      if (!a.read_at) start(async () => void (await readAlerts([a.id])));
                    }}
                    className="flex gap-3 px-4 py-3 hover:bg-neutral-50 dark:hover:bg-neutral-800/60"
                  >
                    <span className="mt-0.5 grid size-8 shrink-0 place-items-center overflow-hidden rounded-lg bg-neutral-100 text-neutral-500 dark:bg-neutral-800">
                      {a.kind === "weekly_report" ? (
                        <BarChart3 className="size-4" strokeWidth={1.8} aria-hidden />
                      ) : a.logo ? (
                        <LogoImage
                          src={a.logo}
                          className="size-full object-contain p-1"
                          fallback={<Briefcase className="size-4" strokeWidth={1.8} aria-hidden />}
                        />
                      ) : (
                        <Briefcase className="size-4" strokeWidth={1.8} aria-hidden />
                      )}
                    </span>
                    <span className="min-w-0 flex-1">
                      <span className={`block text-sm ${a.read_at ? "text-neutral-600 dark:text-neutral-400" : "font-medium text-neutral-900 dark:text-neutral-50"}`}>
                        {a.title}
                      </span>
                      {a.body && <span className="block truncate text-xs text-neutral-500">{a.body}</span>}
                      <span className="block text-[11px] text-neutral-400">{ago(a.created_at)}</span>
                    </span>
                    {!a.read_at && <span className="mt-2 size-2 shrink-0 rounded-full bg-amber-600" aria-label="New" />}
                  </Link>
                </li>
              ))}
            </ul>
          )}
        </div>
      )}
    </div>
  );
}
