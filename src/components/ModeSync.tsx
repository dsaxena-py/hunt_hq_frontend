"use client";

import { useEffect, useRef } from "react";

import { syncMode } from "@/app/college-actions";
import type { Mode } from "@/lib/types";

/**
 * Renders nothing. When the account's mode differs from this browser's mode
 * cookie (switched on another device), it updates the cookie and refreshes.
 */
export function ModeSync({ mode }: { mode: Mode }) {
  const done = useRef(false);
  useEffect(() => {
    if (done.current) return;
    done.current = true;
    void syncMode(mode);
  }, [mode]);
  return null;
}
