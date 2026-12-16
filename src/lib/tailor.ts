import type { ResumeDoc, ReviewAnalysis, ReviewSelection } from "./types";

const norm = (s: string) => s.toLowerCase().split(/\s+/).filter(Boolean).join(" ");

/** What changed in a tailored resume, for highlighting in the preview. */
export interface TailorMarks {
  addedSkills: Set<string>;
  /** "experience-bullet" keys of rewritten bullets. */
  changedBullets: Set<string>;
  summaryChanged: boolean;
}

/**
 * Applies the chosen changes to a copy of the resume. Mirrors resume.Tailor
 * in the backend, which builds the PDF; this one drives the live preview.
 */
export function tailor(doc: ResumeDoc, a: ReviewAnalysis, sel: ReviewSelection): { doc: ResumeDoc; marks: TailorMarks } {
  const marks: TailorMarks = { addedSkills: new Set(), changedBullets: new Set(), summaryChanged: false };
  const skills = [...(doc.skills ?? [])];
  const have = new Set(skills.map(norm));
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
