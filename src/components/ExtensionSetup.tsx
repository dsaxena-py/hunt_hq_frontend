"use client";

import { CheckCircle2, Loader2, Plug, RefreshCw, Unplug } from "lucide-react";
import { useRouter } from "next/navigation";
import { useState, useTransition } from "react";

import { createExtensionToken, disconnectExtension, extensionConnected } from "@/app/(app)/extension/actions";
import { useExtension } from "@/lib/use-extension";

import { Badge, Card, SectionTitle, buttonClass } from "./ui";

const steps = [
  {
    title: "Get the extension folder",
    body: (
      <>
        It&apos;s the <code className="rounded bg-neutral-100 px-1 py-0.5 text-xs dark:bg-neutral-800">extension</code> folder
        in the Hunt HQ frontend repository.
      </>
    ),
  },
  {
    title: "Load it in Chrome",
    body: (
      <>
        Open <code className="rounded bg-neutral-100 px-1 py-0.5 text-xs dark:bg-neutral-800">chrome://extensions</code>, turn on
        Developer mode, choose <strong>Load unpacked</strong> and pick that folder. Edge and Brave work the same way.
      </>
    ),
  },
  {
    title: "Running Hunt HQ at your own address?",
    body: (
      <>
        It works on app.hunthq.tech and localhost:3000 out of the box. For any other address, open the extension&apos;s options, enter this site&apos;s address and allow access. Then reload this page.
      </>
    ),
  },
  { title: "Connect it", body: <>Press Connect below. The extension gets its own key, which only works for applying.</> },
];

export function ExtensionSetup({ connected, lastUsedAt }: { connected: boolean; lastUsedAt: string | null }) {
  const router = useRouter();
  const ext = useExtension();
  const [pending, start] = useTransition();
  const [error, setError] = useState<string | null>(null);

  const installed = ext.state.status === "ready";
  const here = ext.state.status === "ready" && ext.state.connected;
  // Connected on the server but this browser's extension has no key: another browser, or it was reinstalled.
  const elsewhere = connected && ext.state.status !== "checking" && !here;

  function connect() {
    setError(null);
    start(async () => {
      const res = await createExtensionToken();
      if (!res.ok) {
        setError(res.error);
        return;
      }
      const r = await ext.connect(res.token);
      if (!r.ok) setError(r.error ?? "The extension couldn't connect.");
      await extensionConnected();
      router.refresh();
    });
  }

  function disconnect() {
    setError(null);
    start(async () => {
      const res = await disconnectExtension();
      if (!res.ok) setError(res.error);
      ext.disconnect();
    });
  }

  return (
    <div className="grid gap-4 lg:grid-cols-[1fr_22rem]">
      <Card className="anim-rise space-y-4">
        <SectionTitle hint="One-time setup, about a minute.">Install</SectionTitle>
        <ol className="space-y-4">
          {steps.map((s, n) => (
            <li key={s.title} className="flex gap-3">
              <span className="grid size-7 shrink-0 place-items-center rounded-full bg-neutral-900 text-xs font-semibold text-neutral-50 dark:bg-neutral-100 dark:text-neutral-900">
                {n + 1}
              </span>
              <div className="text-sm">
                <p className="font-medium text-neutral-900 dark:text-neutral-100">{s.title}</p>
                <p className="mt-0.5 text-neutral-600 dark:text-neutral-400">{s.body}</p>
              </div>
            </li>
          ))}
        </ol>
        <div className="rounded-2xl bg-neutral-50 p-4 text-sm text-neutral-600 dark:bg-neutral-950/40 dark:text-neutral-400">
          <p className="font-medium text-neutral-800 dark:text-neutral-200">What it does</p>
          <ul className="mt-1.5 list-disc space-y-1 pl-5">
            <li>Every minute, it checks for applications you approved and opens one at a time in a new tab.</li>
            <li>It fills the form from your profile and the prepared answers, and attaches the resume you chose.</li>
            <li>
              It shows a countdown before pressing Submit, so you can stop and review. Change the delay, or turn off
              automatic submit, in the extension&apos;s options.
            </li>
            <li>If anything needs you (a captcha, a question it can&apos;t answer), it highlights it and waits for you.</li>
          </ul>
        </div>
      </Card>

      <Card className="anim-rise space-y-4 self-start">
        <SectionTitle>Status</SectionTitle>
        <ul className="space-y-2 text-sm">
          <li className="flex items-center justify-between gap-2">
            <span>In this browser</span>
            {ext.state.status === "checking" ? (
              <Badge>Checking…</Badge>
            ) : ext.state.status === "ready" ? (
              <Badge tone="green" dot>
                Installed · v{ext.state.version}
              </Badge>
            ) : (
              <Badge tone="amber">Not found</Badge>
            )}
          </li>
          <li className="flex items-center justify-between gap-2">
            <span>Account</span>
            {connected ? (
              <Badge tone={elsewhere ? "amber" : "green"} dot>
                {elsewhere ? "Connected in another browser" : "Connected"}
              </Badge>
            ) : (
              <Badge>Not connected</Badge>
            )}
          </li>
          {lastUsedAt && (
            <li className="flex items-center justify-between gap-2 text-neutral-500">
              <span>Last checked in</span>
              <span>
                {new Date(lastUsedAt).toLocaleString("en-US", { month: "short", day: "numeric", hour: "numeric", minute: "2-digit" })}
              </span>
            </li>
          )}
        </ul>

        {!installed && ext.state.status !== "checking" && (
          <p className="text-xs text-neutral-500">
            Installed it already? Reload this page.{" "}
            <button type="button" onClick={ext.recheck} className="inline-flex items-center gap-1 underline underline-offset-2">
              <RefreshCw className="size-3" aria-hidden /> Check again
            </button>
          </p>
        )}

        <div className="flex flex-wrap gap-2">
          {installed && (!connected || elsewhere) && (
            <button type="button" onClick={connect} disabled={pending} className={buttonClass.primary}>
              {pending ? <Loader2 className="size-4 animate-spin" aria-hidden /> : <Plug className="size-4" aria-hidden />}
              {elsewhere ? "Connect this browser" : "Connect"}
            </button>
          )}
          {connected && (
            <button type="button" onClick={disconnect} disabled={pending} className={buttonClass.ghost}>
              <Unplug className="size-4" aria-hidden />
              Disconnect
            </button>
          )}
        </div>
        {here && (
          <p className="flex items-center gap-2 text-sm text-emerald-800 dark:text-emerald-300">
            <CheckCircle2 className="size-4" aria-hidden />
            Ready. Use Auto apply on a job, or approve applications on the Apply page.
          </p>
        )}
        {elsewhere && (
          <p className="text-xs text-neutral-500">Connecting this browser disconnects the other one: only one can send applications.</p>
        )}
        {error && (
          <p role="alert" className="text-sm text-red-600 dark:text-red-400">
            {error}
          </p>
        )}
      </Card>
    </div>
  );
}
