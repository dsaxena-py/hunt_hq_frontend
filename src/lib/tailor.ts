import type { ResumeDoc, ReviewAnalysis, ReviewSelection } from "./types";

const norm = (s: string) => s.toLowerCase().split(/\s+/).filter(Boolean).join(" ");

/** What changed in a tailored resume, for highlighting in the preview. */
export interface TailorMarks {
  addedSkills: Set<string>;
  removedSkills: Set<string>;
  /** "experience-bullet" keys of rewritten bullets. */
  changedBullets: Set<string>;
  summaryChanged: boolean;
}

/**
 * Applies the chosen changes to a copy of the resume. Mirrors resume.Tailor
 * in the backend, which builds the PDF; this one drives the live preview.
 */
export const normSkill = norm;

export function tailor(doc: ResumeDoc, a: ReviewAnalysis, sel: ReviewSelection): { doc: ResumeDoc; marks: TailorMarks } {
  const marks: TailorMarks = { addedSkills: new Set(), removedSkills: new Set(), changedBullets: new Set(), summaryChanged: false };
  const removed = new Set((sel.remove_skills ?? []).map(norm));
  const skills: string[] = [];
  const have = new Set<string>();
  for (const s of doc.skills ?? []) {
    if (removed.has(norm(s))) marks.removedSkills.add(s);
    else skills.push(s);
    have.add(norm(s));
  }
  for (const s of sel.add_skills ?? []) {
    const k = norm(s);
    if (!k || have.has(k)) continue;
    have.add(k);
    skills.push(s.trim());
    marks.addedSkills.add(s.trim());
  }
  const experience = (doc.experience ?? []).map((r) => ({ ...r, bullets: [...(r.bullets ?? [])] }));
  const accepted = new Set(sel.bullet_ids ?? []);
  for (const e of a.bullet_edits ?? []) {
    const role = experience[e.experience];
    if (accepted.has(e.id) && role && e.bullet < role.bullets.length) {
      role.bullets[e.bullet] = e.suggested;
      marks.changedBullets.add(`${e.experience}-${e.bullet}`);
    }
  }
  let summary = doc.summary ?? "";
  if (sel.use_summary && a.summary_suggested) {
    summary = a.summary_suggested;
    marks.summaryChanged = true;
  }
  return { doc: { ...doc, skills, experience, summary }, marks };
}
