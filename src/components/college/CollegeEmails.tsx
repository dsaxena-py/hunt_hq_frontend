"use client";

import { setPreference } from "@/app/feature-actions";
import type { Preferences } from "@/lib/types";

import { Toggle } from "../BoardSettings";
import { Card } from "../ui";

/** College hunt's email settings: deadline reminders. */
export function CollegeEmails({ prefs }: { prefs: Preferences }) {
  return (
    <Card id="emails" className="anim-rise scroll-mt-24 py-1">
      <Toggle id="pref-deadlines" on={prefs.deadline_email} onChange={(on) => setPreference("deadline_email", on)} title="Deadline reminders">
        An email 14, 7 and 2 days before a deadline on your shortlist, for programs you&apos;re researching or applying to. Sent in
        the morning; programs you&apos;ve submitted don&apos;t count.
      </Toggle>
    </Card>
  );
}
