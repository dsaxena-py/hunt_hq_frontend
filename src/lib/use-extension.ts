"use client";

import { useRouter } from "next/navigation";
import { useCallback, useEffect, useRef, useState } from "react";

/**
 * Talks to the Hunt HQ browser extension through its bridge script, which
 * runs on this site's pages (extension/bridge.js). Messages go through
 * window.postMessage on this origin only.
 */

export type ExtensionState =
  | { status: "checking" }
  | { status: "missing" }
  | { status: "ready"; version: string; connected: boolean; email?: string; here: boolean };

export interface ExtensionProgress {
  applicationId: number;
  state: string;
  message: string;
}

type FromExtension =
  | { source: "hunt-ext"; type: "hello"; version: string; connected: boolean; email?: string; here?: boolean }
  | { source: "hunt-ext"; type: "connected"; ok: boolean; error?: string; email?: string }
  | { source: "hunt-ext"; type: "ran"; ok: boolean; error?: string }
  | { source: "hunt-ext"; type: "progress"; applicationId: number; state: string; message: string };

const post = (msg: Record<string, unknown>) => window.postMessage({ source: "hunt-app", ...msg }, window.location.origin);

export function useExtension({ onProgress }: { onProgress?: (p: ExtensionProgress) => void } = {}) {
  const router = useRouter();
  const [state, setState] = useState<ExtensionState>({ status: "checking" });
  const pending = useRef<((r: { ok: boolean; error?: string }) => void) | null>(null);
  const progressRef = useRef(onProgress);
  useEffect(() => {
    progressRef.current = onProgress;
  });

  useEffect(() => {
    function onMessage(e: MessageEvent) {
      if (e.source !== window || e.origin !== window.location.origin) return;
      const m = e.data as FromExtension;
      if (!m || m.source !== "hunt-ext") return;
      switch (m.type) {
        case "hello":
          // Connected counts only when the extension talks to this site (not another Hunt HQ address).
          setState({ status: "ready", version: m.version, connected: m.connected && m.here !== false, email: m.email, here: m.here !== false });
          break;
        case "connected":
          pending.current?.({ ok: m.ok, error: m.error });
          pending.current = null;
          break;
        case "progress":
          progressRef.current?.({ applicationId: m.applicationId, state: m.state, message: m.message });
          // The backend has the new status; show it.
          router.refresh();
          break;
      }
    }
    window.addEventListener("message", onMessage);
    post({ type: "ping" });
    // No answer: the extension isn't installed (or not allowed on this site).
    const t = setTimeout(() => setState((s) => (s.status === "checking" ? { status: "missing" } : s)), 1200);
    return () => {
      window.removeEventListener("message", onMessage);
      clearTimeout(t);
    };
  }, [router]);

  /** Hands a token from the backend to the extension. */
  const connect = useCallback(
    (token: string) =>
      new Promise<{ ok: boolean; error?: string }>((resolve) => {
        pending.current = resolve;
        post({ type: "connect", token });
        setTimeout(() => {
          if (pending.current === resolve) {
            pending.current = null;
            resolve({ ok: false, error: "The extension didn't answer. Reload this page and try again." });
          }
        }, 10000);
      }),
    [],
  );

  const disconnect = useCallback(() => post({ type: "disconnect" }), []);
  /** Asks the extension to start sending approved applications now. */
  const run = useCallback(() => post({ type: "run" }), []);
  const recheck = useCallback(() => post({ type: "ping" }), []);

  return { state, connect, disconnect, run, recheck };
}
