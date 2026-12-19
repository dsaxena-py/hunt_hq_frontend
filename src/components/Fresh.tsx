import { Ghost, MessageCircleReply, MessageCircleX, TimerOff } from "lucide-react";

import type { Freshness, Job, ReplyStats } from "@/lib/types";

import { Badge } from "./ui";

/** Shares of applications answered, matching the backend's ghost signals. */
export const RARELY = 0.15;
export const OFTEN = 0.5;

export function replyRate(r: ReplyStats | null | undefined) {
  if (!r?.enough || r.applications <= 0) return null;
  return r.replies / r.applications;
}

export const FRESH_TEXT: Record<Freshness["level"], { title: string; blurb: string }> = {
  ok: { title: "Looks open", blurb: "Nothing suggests this job is stale." },
  caution: { title: "Worth a check", blurb: "Some signs this job may be stale. Check it's still open before you spend time on it." },
  likely_ghost: {
    title: "Possible ghost job",
    blurb: "Several signs this posting may not be an active opening. Apply if you like it, but don't count on a reply.",
  },
  closed: { title: "No longer listed", blurb: "The company took this job down from its careers page." },
};

/** Badge for a closed, likely ghost or worth-checking job (nothing when it looks fine). */
export function FreshBadge({ job }: { job: Job }) {
  const level = job.freshness?.level;
  if (level === "closed")
    return <Badge icon={<TimerOff className="size-3" strokeWidth={2} aria-hidden />}>No longer listed</Badge>;
  if (level === "likely_ghost")
    return (
      <Badge tone="amber" icon={<Ghost className="size-3" strokeWidth={2} aria-hidden />}>
        Possible ghost job
      </Badge>
    );
  if (level === "caution") return <Badge tone="amber">Worth a check</Badge>;
  return null;
}

/** "Usually replies" / "Rarely replies" from other users' applications. */
export function RepliesBadge({ job }: { job: Job }) {
  const rate = replyRate(job.replies);
  if (rate === null) return null;
  if (rate >= OFTEN)
    return (
      <Badge tone="green" icon={<MessageCircleReply className="size-3" strokeWidth={2} aria-hidden />}>
        Usually replies
      </Badge>
    );
  if (rate < RARELY)
    return <Badge icon={<MessageCircleX className="size-3" strokeWidth={2} aria-hidden />}>Rarely replies</Badge>;
  return null;
}
