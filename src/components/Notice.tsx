import { noticeLabel } from "@/lib/format";

import { Badge } from "./ui";

/**
 * The notice period an Indian posting asks for. Amber when it's shorter than
 * the user's own notice period (mine), so they know before applying.
 */
export function NoticeBadge({ days, mine }: { days?: number | null; mine?: number | null }) {
  const label = noticeLabel(days);
  if (!label) return null;
  const tooLong = mine != null && days != null && mine > days;
  return (
    <span title={tooLong ? `Your notice period is ${mine} days` : undefined}>
      <Badge tone={tooLong ? "amber" : "blue"} dot={tooLong}>
        {label}
        {tooLong ? " · yours is longer" : ""}
      </Badge>
    </span>
  );
}
