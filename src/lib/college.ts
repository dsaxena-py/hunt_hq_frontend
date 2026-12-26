/**
 * College hunt: option lists and labels. The allowed values match the
 * backend's internal/colleges/validate.go; keep the two in step.
 */
import type { CollegeProfile, EssayKind, LetterStatus, ProgramStatus, ScholarshipStatus, StudyLevel } from "./types";

/** Study destinations, in the order the app lists them. */
export const COLLEGE_COUNTRIES = [
  { code: "US", name: "United States", short: "US" },
  { code: "GB", name: "United Kingdom", short: "UK" },
  { code: "CA", name: "Canada", short: "Canada" },
  { code: "AU", name: "Australia", short: "Australia" },
  { code: "DE", name: "Germany", short: "Germany" },
  { code: "IN", name: "India", short: "India" },
] as const;

export function collegeCountryName(code: string, short = false) {
  const c = COLLEGE_COUNTRIES.find((c) => c.code === code);
  return c ? (short ? c.short : c.name) : code;
}

export const TARGET_LEVELS: { value: StudyLevel; label: string }[] = [
  { value: "bachelor", label: "Bachelor's" },
  { value: "master", label: "Master's" },
  { value: "phd", label: "PhD" },
];

export const levelLabel = (v: string) => TARGET_LEVELS.find((l) => l.value === v)?.label ?? "";

export const CURRENT_LEVELS = [
  { value: "school", label: "High school" },
  { value: "bachelor", label: "Bachelor's" },
  { value: "master", label: "Master's" },
  { value: "other", label: "Other" },
];

export const GRADE_SCALES = [
  { value: "cgpa10", label: "CGPA out of 10" },
  { value: "percent", label: "Percentage" },
  { value: "gpa4", label: "GPA out of 4" },
  { value: "uk_class", label: "UK class (First, 2:1, ...)" },
  { value: "other", label: "Other" },
];

export const INTAKE_TERMS = [
  { value: "fall", label: "Fall / autumn" },
  { value: "spring", label: "Spring" },
  { value: "winter", label: "Winter semester (Germany)" },
  { value: "summer", label: "Summer semester (Germany)" },
];

export const intakeLabel = (term: string) => INTAKE_TERMS.find((t) => t.value === term)?.label.split(" (")[0] ?? "";

export const CURRENCIES = ["USD", "GBP", "CAD", "AUD", "EUR", "INR"] as const;

export const TESTS = ["IELTS", "TOEFL", "PTE", "Duolingo", "GRE", "GMAT", "SAT", "ACT", "TestDaF", "Goethe"] as const;

/** Most fields a student can list. */
export const MAX_FIELDS = 5;

export const PROGRAM_STATUSES: { value: ProgramStatus; label: string; hint: string }[] = [
  { value: "researching", label: "Researching", hint: "Reading up on it" },
  { value: "applying", label: "Applying", hint: "Working on the application" },
  { value: "submitted", label: "Submitted", hint: "Waiting for a decision" },
  { value: "admitted", label: "Admitted", hint: "An offer to decide on" },
  { value: "waitlisted", label: "Waitlisted", hint: "Still in the running" },
  { value: "rejected", label: "Not admitted", hint: "Closed" },
  { value: "accepted", label: "Accepted", hint: "You're going" },
];

export const statusLabel = (s: string) => PROGRAM_STATUSES.find((x) => x.value === s)?.label ?? s;

/** The dashboard's columns: what's next, what's out, and the answers. */
export const BOARD_COLUMNS: { title: string; statuses: ProgramStatus[] }[] = [
  { title: "Researching", statuses: ["researching"] },
  { title: "Applying", statuses: ["applying"] },
  { title: "Submitted", statuses: ["submitted", "waitlisted"] },
  { title: "Decisions", statuses: ["admitted", "accepted", "rejected"] },
];

/** Today as YYYY-MM-DD in the visitor's own calendar is not known on the server; UTC is close enough for deadlines. */
export function todayISO(now = new Date()) {
  return now.toISOString().slice(0, 10);
}

/** Whole days from today to a YYYY-MM-DD date (negative once it has passed). */
export function daysUntil(date: string, today = todayISO()) {
  const ms = Date.parse(`${date}T00:00:00Z`) - Date.parse(`${today}T00:00:00Z`);
  return Math.round(ms / 86_400_000);
}

export function deadlineLabel(date: string, today = todayISO()) {
  if (!date) return "No deadline set";
  const d = daysUntil(date, today);
  const day = new Date(`${date}T00:00:00Z`).toLocaleDateString("en-US", { month: "short", day: "numeric", year: "numeric", timeZone: "UTC" });
  if (d < 0) return `${day} (passed)`;
  if (d === 0) return `${day} (today)`;
  if (d === 1) return `${day} (tomorrow)`;
  return `${day} (in ${d} days)`;
}

export const ESSAY_KINDS: { value: EssayKind; label: string; hint: string }[] = [
  { value: "sop", label: "Statement of purpose", hint: "Mostly for master's and PhD: your background, why this field and program, your goals." },
  { value: "personal_statement", label: "Personal statement", hint: "UCAS or US undergraduate: why the subject and what you've done to explore it." },
  { value: "motivation_letter", label: "Motivation letter", hint: "Germany (Motivationsschreiben): a formal one-page letter on why this program." },
  { value: "essay", label: "Essay", hint: "A university's own question, answered within its word limit." },
];
export const essayKindLabel = (k: string) => ESSAY_KINDS.find((x) => x.value === k)?.label ?? "Essay";

export const FACT_TOPICS = [
  { value: "why_program", label: "Why this program" },
  { value: "background", label: "Studies" },
  { value: "project", label: "Project" },
  { value: "work", label: "Work" },
  { value: "achievement", label: "Achievement" },
  { value: "goal", label: "Goal" },
  { value: "why_country", label: "Why this country" },
  { value: "other", label: "Other" },
] as const;
export const factTopicLabel = (t: string) => FACT_TOPICS.find((x) => x.value === t)?.label ?? "Other";

/** Matches the backend's colleges.MinReviewWords. */
export const MIN_REVIEW_WORDS = 40;

export const wordCount = (s: string) => s.split(/\s+/).filter(Boolean).length;

export const LETTER_STATUSES: { value: LetterStatus; label: string }[] = [
  { value: "to_ask", label: "To ask" },
  { value: "asked", label: "Asked" },
  { value: "agreed", label: "Agreed" },
  { value: "submitted", label: "Submitted" },
  { value: "declined", label: "Declined" },
];
export const letterStatusLabel = (s: string) => LETTER_STATUSES.find((x) => x.value === s)?.label ?? s;

export const RELATIONS = [
  { value: "professor", label: "Professor or teacher" },
  { value: "supervisor", label: "Research or thesis supervisor" },
  { value: "manager", label: "Manager" },
  { value: "colleague", label: "Colleague" },
  { value: "other", label: "Other" },
] as const;

export const emptyCollegeProfile = (): CollegeProfile => ({
  current_level: "",
  institution: "",
  field: "",
  grade: "",
  grade_scale: "",
  graduation_year: null,
  work_years: null,
  tests: [],
  target_level: "",
  target_fields: [],
  target_countries: [],
  intake_term: "",
  intake_year: null,
  budget: null,
  budget_currency: "",
  citizenship: "",
});

/**
 * A request email the student sends a recommender themselves (a template,
 * never the AI): the programs and their due dates, and what they can send.
 */
export function letterRequestEmail(
  recommender: { name: string },
  letters: { university: string; program: string; due: string; deadline: string }[],
  studentName: string,
) {
  const lines = letters.map((l) => {
    const due = l.due || l.deadline;
    const when = due ? `: due ${new Date(`${due}T00:00:00Z`).toLocaleDateString("en-US", { month: "long", day: "numeric", year: "numeric", timeZone: "UTC" })}` : "";
    return `- ${[l.university, l.program].filter(Boolean).join(", ")}${when}`;
  });
  const subject = "Request for a recommendation letter";
  const body = [
    `Dear ${recommender.name},`,
    "",
    `I'm applying to the following ${letters.length === 1 ? "program" : "programs"}, and I would be very grateful if you could write a recommendation letter for me:`,
    "",
    ...lines,
    "",
    "If you agree, the universities will email you a link to upload the letter. I'm happy to send my CV, transcript, statement of purpose and a short summary of the work we did together, whatever would help.",
    "",
    "Thank you for considering it.",
    "",
    "Best regards,",
    studentName || "[your name]",
  ].join("\n");
  return { subject, body };
}

/**
 * Every country, for the citizenship picker: ISO 3166-1 alpha-2 code and
 * English name, in order. A fixed list, not Intl: the server's and the
 * browser's names can differ, which breaks hydration.
 */
const COUNTRY_LIST: [string, string][] = [
  ["AF","Afghanistan"], ["AX","Åland Islands"], ["AL","Albania"], ["DZ","Algeria"], ["AS","American Samoa"],
  ["AD","Andorra"], ["AO","Angola"], ["AI","Anguilla"], ["AQ","Antarctica"], ["AG","Antigua & Barbuda"],
  ["AR","Argentina"], ["AM","Armenia"], ["AW","Aruba"], ["AU","Australia"], ["AT","Austria"], ["AZ","Azerbaijan"],
  ["BS","Bahamas"], ["BH","Bahrain"], ["BD","Bangladesh"], ["BB","Barbados"], ["BY","Belarus"], ["BE","Belgium"],
  ["BZ","Belize"], ["BJ","Benin"], ["BM","Bermuda"], ["BT","Bhutan"], ["BO","Bolivia"], ["BA","Bosnia & Herzegovina"],
  ["BW","Botswana"], ["BV","Bouvet Island"], ["BR","Brazil"], ["IO","British Indian Ocean Territory"],
  ["VG","British Virgin Islands"], ["BN","Brunei"], ["BG","Bulgaria"], ["BF","Burkina Faso"], ["BI","Burundi"],
  ["KH","Cambodia"], ["CM","Cameroon"], ["CA","Canada"], ["CV","Cape Verde"], ["BQ","Caribbean Netherlands"],
  ["KY","Cayman Islands"], ["CF","Central African Republic"], ["TD","Chad"], ["CL","Chile"], ["CN","China"],
  ["CX","Christmas Island"], ["CC","Cocos (Keeling) Islands"], ["CO","Colombia"], ["KM","Comoros"],
  ["CG","Congo - Brazzaville"], ["CD","Congo - Kinshasa"], ["CK","Cook Islands"], ["CR","Costa Rica"],
  ["CI","Côte d’Ivoire"], ["HR","Croatia"], ["CU","Cuba"], ["CW","Curaçao"], ["CY","Cyprus"], ["CZ","Czechia"],
  ["DK","Denmark"], ["DJ","Djibouti"], ["DM","Dominica"], ["DO","Dominican Republic"], ["EC","Ecuador"],
  ["EG","Egypt"], ["SV","El Salvador"], ["GQ","Equatorial Guinea"], ["ER","Eritrea"], ["EE","Estonia"],
  ["SZ","Eswatini"], ["ET","Ethiopia"], ["FK","Falkland Islands"], ["FO","Faroe Islands"], ["FJ","Fiji"],
  ["FI","Finland"], ["FR","France"], ["GF","French Guiana"], ["PF","French Polynesia"],
  ["TF","French Southern Territories"], ["GA","Gabon"], ["GM","Gambia"], ["GE","Georgia"], ["DE","Germany"],
  ["GH","Ghana"], ["GI","Gibraltar"], ["GR","Greece"], ["GL","Greenland"], ["GD","Grenada"], ["GP","Guadeloupe"],
  ["GU","Guam"], ["GT","Guatemala"], ["GG","Guernsey"], ["GN","Guinea"], ["GW","Guinea-Bissau"], ["GY","Guyana"],
  ["HT","Haiti"], ["HM","Heard & McDonald Islands"], ["HN","Honduras"], ["HK","Hong Kong SAR China"], ["HU","Hungary"],
  ["IS","Iceland"], ["IN","India"], ["ID","Indonesia"], ["IR","Iran"], ["IQ","Iraq"], ["IE","Ireland"],
  ["IM","Isle of Man"], ["IL","Israel"], ["IT","Italy"], ["JM","Jamaica"], ["JP","Japan"], ["JE","Jersey"],
  ["JO","Jordan"], ["KZ","Kazakhstan"], ["KE","Kenya"], ["KI","Kiribati"], ["KW","Kuwait"], ["KG","Kyrgyzstan"],
  ["LA","Laos"], ["LV","Latvia"], ["LB","Lebanon"], ["LS","Lesotho"], ["LR","Liberia"], ["LY","Libya"],
  ["LI","Liechtenstein"], ["LT","Lithuania"], ["LU","Luxembourg"], ["MO","Macao SAR China"], ["MG","Madagascar"],
  ["MW","Malawi"], ["MY","Malaysia"], ["MV","Maldives"], ["ML","Mali"], ["MT","Malta"], ["MH","Marshall Islands"],
  ["MQ","Martinique"], ["MR","Mauritania"], ["MU","Mauritius"], ["YT","Mayotte"], ["MX","Mexico"], ["FM","Micronesia"],
  ["MD","Moldova"], ["MC","Monaco"], ["MN","Mongolia"], ["ME","Montenegro"], ["MS","Montserrat"], ["MA","Morocco"],
  ["MZ","Mozambique"], ["MM","Myanmar (Burma)"], ["NA","Namibia"], ["NR","Nauru"], ["NP","Nepal"],
  ["NL","Netherlands"], ["NC","New Caledonia"], ["NZ","New Zealand"], ["NI","Nicaragua"], ["NE","Niger"],
  ["NG","Nigeria"], ["NU","Niue"], ["NF","Norfolk Island"], ["KP","North Korea"], ["MK","North Macedonia"],
  ["MP","Northern Mariana Islands"], ["NO","Norway"], ["OM","Oman"], ["PK","Pakistan"], ["PW","Palau"],
  ["PS","Palestinian Territories"], ["PA","Panama"], ["PG","Papua New Guinea"], ["PY","Paraguay"], ["PE","Peru"],
  ["PH","Philippines"], ["PN","Pitcairn Islands"], ["PL","Poland"], ["PT","Portugal"], ["PR","Puerto Rico"],
  ["QA","Qatar"], ["RE","Réunion"], ["RO","Romania"], ["RU","Russia"], ["RW","Rwanda"], ["WS","Samoa"],
  ["SM","San Marino"], ["ST","São Tomé & Príncipe"], ["SA","Saudi Arabia"], ["SN","Senegal"], ["RS","Serbia"],
  ["SC","Seychelles"], ["SL","Sierra Leone"], ["SG","Singapore"], ["SX","Sint Maarten"], ["SK","Slovakia"],
  ["SI","Slovenia"], ["SB","Solomon Islands"], ["SO","Somalia"], ["ZA","South Africa"],
  ["GS","South Georgia & South Sandwich Islands"], ["KR","South Korea"], ["SS","South Sudan"], ["ES","Spain"],
  ["LK","Sri Lanka"], ["BL","St. Barthélemy"], ["SH","St. Helena"], ["KN","St. Kitts & Nevis"], ["LC","St. Lucia"],
  ["MF","St. Martin"], ["PM","St. Pierre & Miquelon"], ["VC","St. Vincent & Grenadines"], ["SD","Sudan"],
  ["SR","Suriname"], ["SJ","Svalbard & Jan Mayen"], ["SE","Sweden"], ["CH","Switzerland"], ["SY","Syria"],
  ["TW","Taiwan"], ["TJ","Tajikistan"], ["TZ","Tanzania"], ["TH","Thailand"], ["TL","Timor-Leste"], ["TG","Togo"],
  ["TK","Tokelau"], ["TO","Tonga"], ["TT","Trinidad & Tobago"], ["TN","Tunisia"], ["TR","Türkiye"],
  ["TM","Turkmenistan"], ["TC","Turks & Caicos Islands"], ["TV","Tuvalu"], ["UM","U.S. Outlying Islands"],
  ["VI","U.S. Virgin Islands"], ["UG","Uganda"], ["UA","Ukraine"], ["AE","United Arab Emirates"],
  ["GB","United Kingdom"], ["US","United States"], ["UY","Uruguay"], ["UZ","Uzbekistan"], ["VU","Vanuatu"],
  ["VA","Vatican City"], ["VE","Venezuela"], ["VN","Vietnam"], ["WF","Wallis & Futuna"], ["EH","Western Sahara"],
  ["YE","Yemen"], ["ZM","Zambia"], ["ZW","Zimbabwe"],
];

export const CITIZENSHIPS = COUNTRY_LIST.map(([code, name]) => ({ code, name }));

export const SCHOLARSHIP_STATUSES: { value: ScholarshipStatus; label: string }[] = [
  { value: "researching", label: "Researching" },
  { value: "applying", label: "Applying" },
  { value: "submitted", label: "Submitted" },
  { value: "awarded", label: "Awarded" },
  { value: "rejected", label: "Not awarded" },
];
export const scholarshipStatusLabel = (s: string) => SCHOLARSHIP_STATUSES.find((x) => x.value === s)?.label ?? s;

/** "USD 12,000" (no conversion, no symbols that differ between currencies). */
export function money(amount: number | null | undefined, currency: string) {
  if (amount == null) return "";
  return `${currency ? `${currency} ` : ""}${amount.toLocaleString("en-US")}`;
}

/** "18 months", "2 years". */
export function monthsLabel(m: number | null | undefined) {
  if (!m) return "";
  if (m % 12 === 0) return m === 12 ? "1 year" : `${m / 12} years`;
  return m === 1 ? "1 month" : `${m} months`;
}

export const MISSING_COST_LABELS: Record<string, string> = {
  currency: "currency",
  tuition: "tuition",
  living: "living costs",
  duration: "length",
};
