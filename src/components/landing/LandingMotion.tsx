"use client";

import { MotionConfig } from "motion/react";
import type { ReactNode } from "react";

/** Turns the landing page's motion animations down when the visitor prefers reduced motion. */
export function LandingMotion({ children }: { children: ReactNode }) {
  return <MotionConfig reducedMotion="user">{children}</MotionConfig>;
}
