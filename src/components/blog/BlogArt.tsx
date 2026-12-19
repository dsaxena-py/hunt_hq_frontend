import type { ComponentType, SVGProps } from "react";

import {
  DeskIllustration,
  DoneIllustration,
  EmptyIllustration,
  ExtensionIllustration,
  MorningIllustration,
  PlaneIllustration,
  PreparingIllustration,
  ProfileIllustration,
  SearchIllustration,
} from "@/components/illustrations";
import type { Art } from "@/lib/blog";

const arts: Record<Art, ComponentType<SVGProps<SVGSVGElement>>> = {
  morning: MorningIllustration,
  desk: DeskIllustration,
  search: SearchIllustration,
  profile: ProfileIllustration,
  extension: ExtensionIllustration,
  plane: PlaneIllustration,
  preparing: PreparingIllustration,
  done: DoneIllustration,
  empty: EmptyIllustration,
};

/** Each post's backdrop tint, by its cover art. */
export const artTone: Record<Art, string> = {
  morning: "from-amber-100/90 to-amber-50/40 dark:from-amber-950/50 dark:to-neutral-900",
  desk: "from-emerald-100/90 to-emerald-50/40 dark:from-emerald-950/50 dark:to-neutral-900",
  search: "from-sky-100/90 to-sky-50/40 dark:from-sky-950/50 dark:to-neutral-900",
  profile: "from-amber-100/80 to-emerald-50/50 dark:from-amber-950/40 dark:to-neutral-900",
  extension: "from-sky-100/80 to-emerald-50/50 dark:from-sky-950/40 dark:to-neutral-900",
  plane: "from-sky-100/90 to-amber-50/40 dark:from-sky-950/50 dark:to-neutral-900",
  preparing: "from-emerald-100/80 to-amber-50/50 dark:from-emerald-950/40 dark:to-neutral-900",
  done: "from-emerald-100/90 to-sky-50/40 dark:from-emerald-950/50 dark:to-neutral-900",
  empty: "from-amber-100/80 to-sky-50/50 dark:from-amber-950/40 dark:to-neutral-900",
};

export function BlogArt({ art, className }: { art: Art; className?: string }) {
  const Art = arts[art];
  return <Art className={className} />;
}
