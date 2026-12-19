"use client";

import { useState } from "react";

import { requestMyRegion } from "@/app/(app)/billing/actions";

import { ActionButton } from "./ActionButton";
import { inputClass } from "./ui";

/** Asks Hunt HQ to open in the user's country, with an optional note. */
export function RegionRequestForm({ country, name }: { country: string; name: string }) {
  const [note, setNote] = useState("");
  return (
    <div className="flex flex-col gap-2 sm:flex-row sm:items-start">
      <label className="sr-only" htmlFor="region-note">
        Anything we should know (optional)
      </label>
      <input
        id="region-note"
        value={note}
        onChange={(e) => setNote(e.target.value)}
        maxLength={500}
        placeholder="Your city or the roles you're after (optional)"
        className={`${inputClass} sm:max-w-sm`}
      />
      <ActionButton variant="primary" action={() => requestMyRegion(country, note)} pendingText="Sending…">
        Request Hunt HQ in {name}
      </ActionButton>
    </div>
  );
}
