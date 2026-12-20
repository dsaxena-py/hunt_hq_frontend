/*
 * The blog's posts. Plain data, so the pages stay static.
 * Claims about Hunt HQ must match what the app does (see CLAUDE.md), and
 * general advice must not cite numbers or studies we can't back up.
 */

import { EXTENSION } from "./features";

export type Art = "morning" | "desk" | "search" | "profile" | "extension" | "plane" | "preparing" | "done" | "empty";

export type Block =
  | { type: "p"; text: string }
  | { type: "h2"; id: string; text: string }
  | { type: "list"; items: string[] }
  | { type: "steps"; items: { title: string; text: string }[] }
  | { type: "tip"; title: string; text: string }
  | { type: "quote"; text: string };

export type Post = {
  slug: string;
  title: string;
  description: string;
  tag: Tag;
  /** ISO date, and how it's shown. Fixed strings, so pages never read the clock. */
  date: string;
  dateLabel: string;
  art: Art;
  body: Block[];
};

export const tags = ["Using Hunt HQ", "Resumes", "Applying", "Visas", "Interviews"] as const;
export type Tag = (typeof tags)[number];

export const author = "The Hunt HQ team";

const allPosts: Post[] = [
  {
    slug: "how-your-morning-board-is-built",
    title: "How your morning board is built",
    description: "What happens between the searches you save and the jobs waiting on your board.",
    tag: "Using Hunt HQ",
    date: "2026-12-17",
    dateLabel: "December 17, 2026",
    art: "morning",
    body: [
      {
        type: "p",
        text: "The slowest part of a job hunt usually isn't applying. It's looking: opening the same five sites every morning, scrolling past roles you've already seen, and finding the same posting copied onto three boards. Hunt HQ does the looking for you, so your morning starts with a short list instead of a search bar.",
      },
      { type: "h2", id: "searches", text: "It starts with your searches" },
      {
        type: "p",
        text: "A search is the job you're after, written down: the roles you want, where you want to work, whether that's remote, hybrid or on-site, and the salary range you're aiming for. You can keep several searches side by side, say one for product design roles and another for design systems work, and every one of them is checked every 4 hours.",
      },
      { type: "h2", id: "sources", text: "Every source, all day" },
      {
        type: "p",
        text: "Every 4 hours Hunt HQ checks your searches against LinkedIn, Indeed, Glassdoor, Naukri and other job boards in the US and India, the Workday sites and the Greenhouse, Lever and Ashby boards companies use for their own hiring, and company career pages. A new search is matched straight away against the jobs Hunt HQ already has, and new matches land on your board through the day.",
      },
      { type: "h2", id: "duplicates", text: "One posting, not five" },
      {
        type: "p",
        text: "The same role often appears on a company's own careers page and on several job boards at once. Hunt HQ merges those copies into a single card and shows you the best place to apply, so you review each job once and don't send two applications to the same opening by accident.",
      },
      { type: "h2", id: "what-next", text: "What you do with it" },
      {
        type: "steps",
        items: [
          { title: "Skim the board", text: "Each card shows the role, company, place and where to apply. Skip anything that isn't right." },
          { title: "Check your fit", text: "One click compares your resume with the posting and tells you which asked-for skills your resume doesn't show yet." },
          EXTENSION
            ? { title: "Prepare and approve", text: "For the roles you want, Hunt HQ prepares the application with a cover letter. You review it and approve." }
            : { title: "Review and apply", text: "For the roles you want, Hunt HQ drafts the answers with a cover letter. You review them and apply on the company's site." },
        ],
      },
      {
        type: "tip",
        title: "Keep searches narrow",
        text: "A broad search fills your board with near misses, and near misses are tiring to read. Several specific searches give you a shorter board where almost every card is worth a look.",
      },
    ],
  },
  {
    slug: "tailoring-your-resume-without-stretching-the-truth",
    title: "Tailoring your resume without stretching the truth",
    description: "Make every application speak the posting's language while keeping every line on it true.",
    tag: "Resumes",
    date: "2026-12-12",
    dateLabel: "December 12, 2026",
    art: "desk",
    body: [
      {
        type: "p",
        text: "Sending the same resume everywhere is easy, and it shows. Tailoring means the person reading it can see, in their own words, that you've done the work they need done. It doesn't mean adding things you haven't done. The line between the two matters, because anything on your resume is fair game in an interview.",
      },
      { type: "h2", id: "fit-check", text: "What a fit check shows you" },
      {
        type: "p",
        text: "When you check your resume against a job in Hunt HQ, Claude reads both and gives you a fit score, the skills the posting asks for that your resume doesn't show (quoted from the posting, so you can see exactly where they come from), and suggested rewordings of your existing lines. The rewordings keep your facts: the same jobs, the same results, described in terms closer to the posting.",
      },
      { type: "h2", id: "tick", text: "Tick only what's true" },
      {
        type: "p",
        text: "Missing skills are only added to the tailored version when you tick them. Often a \"missing\" skill is something you have but never wrote down, like user research you did as part of a design project. Tick those. If you haven't used a skill, leave it unticked. A good interviewer will ask about it, and an honest gap is far easier to talk about than an invented strength.",
      },
      { type: "h2", id: "reword", text: "Reword, don't rewrite" },
      {
        type: "list",
        items: [
          "Use the posting's words for the same thing. If you \"built a component library\" and they want \"design systems\", say design systems.",
          "Lead with the bullets that match. Move the most relevant work to the top of each role.",
          "Only use numbers you can stand behind. A real \"cut onboarding from five steps to two\" beats a vague percentage.",
          "Cut what doesn't help. A shorter, sharper resume reads better than a complete one.",
        ],
      },
      { type: "h2", id: "versions", text: "Keep track of what works" },
      {
        type: "p",
        text: EXTENSION
          ? "Each tailored resume downloads as its own PDF, and the extension attaches the version made for that job. Your weekly report has a \"Which resume works\" section that groups the applications the extension sent by the resume attached, so over time you can see which versions earn replies."
          : "Each tailored resume downloads as its own PDF, so you can attach the version made for that job when you apply.",
      },
      {
        type: "tip",
        title: "A quick honesty test",
        text: "Before you send it, read each line and ask: could I talk about this for two minutes, with an example? If not, soften it or take it out.",
      },
    ],
  },
  {
    slug: "how-to-read-a-job-posting",
    title: "How to read a job posting",
    description: "Separate the real requirements from the wish list, spot what the team cares about, and decide in two minutes.",
    tag: "Applying",
    date: "2026-12-08",
    dateLabel: "December 8, 2026",
    art: "search",
    body: [
      {
        type: "p",
        text: "Job postings are often written by several people, edited over time and padded with boilerplate. Reading one well is a skill: it tells you whether to apply, what to put first on your resume, and what you'll be asked in the interview.",
      },
      { type: "h2", id: "must-haves", text: "Must-haves versus the wish list" },
      {
        type: "p",
        text: "Most postings mix true requirements with nice-to-haves, and they don't always label which is which. Requirements tend to be specific and repeated: a tool named in the summary, the responsibilities and the qualifications is almost certainly central. A long list of loosely related technologies near the end is usually a wish list. If you meet the core of the role and a fair share of the rest, apply.",
      },
      { type: "h2", id: "clues", text: "Clues about the job itself" },
      {
        type: "list",
        items: [
          "Verbs: \"own\", \"lead\" and \"define\" describe a different job from \"support\" and \"assist\", whatever the title says.",
          "Who you'd work with: a role that partners with sales is not the same as one that sits inside engineering.",
          "What's new: phrases like \"build out\", \"first\" or \"from scratch\" mean ambiguity and room to shape things.",
          "What's measured: the outcomes they mention are what they'll judge you on. Bring examples of those.",
        ],
      },
      { type: "h2", id: "fine-print", text: "Read the fine print" },
      {
        type: "p",
        text: "Check the location rules (remote within one country is common), the salary range where it's published, travel, and anything said about work authorization or visa sponsorship. These are the details most likely to make a great-looking role impossible, and they're cheaper to catch now than after three interviews.",
      },
      { type: "h2", id: "with-hunt-hq", text: "Let the fit check do the first pass" },
      {
        type: "p",
        text: "Hunt HQ's fit check quotes the skills the posting asks for that your resume doesn't show. That's a fast way to see the gap between the posting and your experience, and to decide whether it's a gap you can honestly close with better wording or one that means the role isn't for you.",
      },
      {
        type: "tip",
        title: "The two-minute rule",
        text: "Give each posting two minutes: role, must-haves, fine print. If it passes, tailor and apply. If not, skip it without guilt. Your board will have more tomorrow.",
      },
    ],
  },
  {
    slug: "visa-sponsorship-what-public-h1b-data-can-tell-you",
    title: "Visa sponsorship: what public H-1B data can and can't tell you",
    description: "How to read an employer's filing history, why names don't always match, and how to ask about sponsorship.",
    tag: "Visas",
    date: "2026-12-03",
    dateLabel: "December 3, 2026",
    art: "profile",
    body: [
      {
        type: "p",
        text: "If you need visa sponsorship, the hardest part of a search can be finding out, early, whether an employer will consider it. Hunt HQ shows two signals on each job: what the posting itself says about sponsorship, and the employer's past H-1B filings from the US Department of Labor's public data. Both are useful. Neither is a promise.",
      },
      { type: "h2", id: "posting", text: "Signal one: what the posting says" },
      {
        type: "p",
        text: "Many postings state their position directly, with lines like \"we are unable to sponsor visas\" or \"visa sponsorship available\". Hunt HQ looks for that language and labels the job \"Says it offers sponsorship\" or \"Says it doesn't sponsor\". A clear \"no\" in the posting is the most reliable signal you'll get, so it's worth respecting.",
      },
      { type: "h2", id: "filings", text: "Signal two: past filings" },
      {
        type: "p",
        text: "Before an employer can file an H-1B petition, it files a Labor Condition Application with the Department of Labor, and the Department publishes those filings. Hunt HQ shows how many H-1B applications were certified for the employer in a fiscal year. A history of filings tells you the company has sponsored people before, and often for which kinds of roles.",
      },
      { type: "h2", id: "limits", text: "What the data can't tell you" },
      {
        type: "list",
        items: [
          "A certified application isn't an approved visa. It's an early step in the process.",
          "Past filings don't mean they'll sponsor this role, or you. Policies change, and teams differ.",
          "No filings doesn't always mean no sponsorship. The employer may file under a different legal name, like \"Juniper Laboratories Inc.\" instead of \"Juniper Labs\".",
          "The data covers H-1B. Other visa types and other countries aren't included.",
        ],
      },
      { type: "h2", id: "asking", text: "How to ask" },
      {
        type: "p",
        text: "Ask early, ideally in your first conversation with a recruiter, and keep it simple and factual. Recruiters get this question often, and asking early saves everyone time.",
      },
      {
        type: "quote",
        text: "Before we go further, I want to be upfront: I'd need H-1B sponsorship for this role. Is that something the team supports?",
      },
      {
        type: "tip",
        title: "Not legal advice",
        text: "Visa rules are detailed and change over time. Use these signals to choose where to spend your effort, and talk to an immigration attorney about your own situation.",
      },
    ],
  },
  {
    slug: "follow-the-companies-you-want-to-work-for",
    title: "Follow the companies you want to work for",
    description: "A short watchlist, checked every 20 minutes, means you hear about new roles while they're still fresh.",
    tag: "Using Hunt HQ",
    date: "2026-11-30",
    dateLabel: "November 30, 2026",
    art: "empty",
    body: [
      {
        type: "p",
        text: "Most job searches are reactive: you find what's posted and decide whether it fits. A few companies, though, you'd join for almost any role that matches your skills. For those, waiting for a posting to drift onto a job board is a poor plan.",
      },
      { type: "h2", id: "watchlist", text: "How the watchlist works" },
      {
        type: "p",
        text: "Add a company to your watchlist and Hunt HQ checks its job board every 20 minutes. When a role that matches your searches opens, you get an alert in the bell at the top of the app, usually well before the next regular check.",
      },
      { type: "h2", id: "why-early", text: "Why being early helps" },
      {
        type: "p",
        text: "Many teams review applications as they arrive, and some stop looking once they have a strong shortlist. Applying in the first days a role is open won't get you hired on its own, but it makes sure your application is read while the team is still actively looking.",
      },
      { type: "h2", id: "short-list", text: "Keep the list short" },
      {
        type: "p",
        text: "A watchlist works best as a shortlist of places you're genuinely excited about, not every company you've heard of. Ten to twenty is plenty. If alerts start to feel like noise, trim the list or tighten your searches.",
      },
      { type: "h2", id: "be-ready", text: "Be ready before the alert" },
      {
        type: "steps",
        items: [
          { title: "Have a base resume you like", text: "Tailoring takes minutes when you start from a strong resume rather than a blank page." },
          { title: "Fill in your profile", text: "Contact details and common answers live in your profile, so a prepared application only needs your review." },
          { title: "Know your story for each company", text: "One or two sentences on why them. It's the core of the cover letter and your first interview answer." },
        ],
      },
      {
        type: "tip",
        title: "Use alerts to learn, too",
        text: "Even roles that aren't right for you show what a company is investing in. A burst of hiring on one team is useful context for an interview later.",
      },
    ],
  },
  {
    slug: "auto-apply-the-careful-way",
    title: "Auto apply, the careful way",
    description: "What the browser extension fills in, what it never touches, and a checklist before you press approve.",
    tag: "Applying",
    date: "2026-11-26",
    dateLabel: "November 26, 2026",
    art: "extension",
    body: [
      {
        type: "p",
        text: "Filling in the same name, email and LinkedIn link on form after form is the most tedious part of applying. Automating it is useful. Automating it carelessly, with applications going out that you never saw, is how people end up embarrassed. Hunt HQ's auto apply is built around one rule: nothing goes to an employer until you say so.",
      },
      { type: "h2", id: "what-it-does", text: "What the extension does" },
      {
        type: "p",
        text: "On Greenhouse, Lever and Ashby application forms, the Hunt HQ browser extension fills in the fields from your profile and the answers prepared for that job, and attaches your tailored resume. It runs in your own browser, so the application goes out from your machine, the same as if you'd typed it yourself.",
      },
      { type: "h2", id: "what-it-doesnt", text: "What it never does" },
      {
        type: "list",
        items: [
          "It never sends anything you haven't approved.",
          "It never ticks consent or agreement boxes for you.",
          "It never guesses voluntary self-identification answers. It uses only the choice you saved, \"prefer not to say\" included.",
          "It doesn't invent experience. Prepared answers come from your profile and resume.",
        ],
      },
      { type: "h2", id: "other-sites", text: "Everywhere else, apply by hand" },
      {
        type: "p",
        text: "Many applications live on other systems. For those, choose manual apply: you fill in the form yourself, with your prepared answers and cover letter to hand.",
      },
      { type: "h2", id: "checklist", text: "Before you press approve" },
      {
        type: "steps",
        items: [
          { title: "Right job, right resume", text: "Check the role and that the tailored resume attached is the one for this posting." },
          { title: "Read the answers", text: "Especially the free-text ones. They should sound like you and be true." },
          { title: "Check the cover letter's specifics", text: "Company name, role title and the reason you want this job." },
          { title: "Mind the fine print", text: "Location and work authorization questions deserve a second look." },
        ],
      },
      {
        type: "tip",
        title: "Approve in batches, review one by one",
        text: "\"Approve all\" saves clicks, not judgment. Review each application, then approve the set you're happy with in one go.",
      },
    ],
  },
  {
    slug: "cover-letters-that-sound-like-you",
    title: "Cover letters that sound like you",
    description: "A three-part structure, what to cut, and how to edit a drafted letter so it reads like a person wrote it.",
    tag: "Applying",
    date: "2026-11-20",
    dateLabel: "November 20, 2026",
    art: "plane",
    body: [
      {
        type: "p",
        text: "Not every hiring manager reads cover letters. The ones who do are usually looking for one thing: evidence that you understand the job and have done something like it before. A short, specific letter does that. A long, general one gets skimmed.",
      },
      { type: "h2", id: "structure", text: "A structure that works" },
      {
        type: "steps",
        items: [
          { title: "Why this role", text: "One or two sentences on what drew you to this company and this job. Specific beats flattering." },
          { title: "Proof", text: "One example from your experience that matches the heart of the posting, with what you did and what changed." },
          { title: "Close", text: "A sentence on what you'd bring, and that you'd welcome a conversation. That's it." },
        ],
      },
      { type: "h2", id: "cut", text: "What to cut" },
      {
        type: "list",
        items: [
          "Restating your resume line by line.",
          "Openers like \"I am writing to apply for\". They already know.",
          "Claims you can't support with an example.",
          "Anything over about three short paragraphs.",
        ],
      },
      { type: "h2", id: "drafts", text: "Editing a drafted letter" },
      {
        type: "p",
        text: "When Hunt HQ prepares an application, Claude drafts a cover letter from your profile and resume for that posting. Treat it as a strong first draft. Read it aloud, swap any phrase you'd never say, and add the one detail only you know, such as the product of theirs you actually use or the person whose talk made you want to work there.",
      },
      {
        type: "tip",
        title: "The swap test",
        text: "If you could swap in another company's name and the letter would still work, it isn't specific enough yet. Add one sentence that only fits this company.",
      },
    ],
  },
  {
    slug: "interview-prep-from-your-own-story",
    title: "Interview prep from your own story",
    description: "Build a handful of true stories that answer most questions, rehearse them out loud, and arrive with good questions of your own.",
    tag: "Interviews",
    date: "2026-11-14",
    dateLabel: "November 14, 2026",
    art: "preparing",
    body: [
      {
        type: "p",
        text: "Most interview questions are versions of the same few: tell me about a time something went wrong, a time you disagreed with someone, something you're proud of. You can't predict every question, but you can arrive with a handful of true stories that flex to fit most of them.",
      },
      { type: "h2", id: "pack", text: "What's in a prep pack" },
      {
        type: "p",
        text: "For any job on your board, Hunt HQ can build an interview prep pack: likely questions for that role, practice stories built only from your resume, and thoughtful questions to ask them. Because the stories come from your own experience, they're a starting point you can make yours, not a script to memorise.",
      },
      { type: "h2", id: "stories", text: "Build five or six stories" },
      {
        type: "p",
        text: "Pick a few moments from your work: a project you led, one that failed, a hard disagreement, a time you learned something fast, a result you're proud of. For each, know the situation, what you specifically did, and what happened as a result. That shape, often called STAR (situation, task, action, result), keeps answers focused.",
      },
      { type: "h2", id: "rehearse", text: "Rehearse out loud" },
      {
        type: "list",
        items: [
          "Say each story aloud at least twice. Writing it down isn't the same as saying it.",
          "Aim for about two minutes, then stop and let them ask follow-ups.",
          "Practise the hard ones most: the failure and the disagreement.",
          "Be ready to go one level deeper on anything you mention.",
        ],
      },
      { type: "h2", id: "ask", text: "Questions to ask them" },
      {
        type: "p",
        text: "Your questions show how you think. Ask about what success looks like in the first few months, what the team is struggling with, and how decisions get made. Skip anything you could have read on their website.",
      },
      {
        type: "tip",
        title: "Afterwards, write it down",
        text: "Within an hour of the interview, note the questions you were asked and how you'd answer them better. Then mark the outcome in Hunt HQ so your weekly report stays accurate.",
      },
    ],
  },
  {
    slug: "what-to-track-in-a-job-search",
    title: "What to track in a job search, and what to ignore",
    description: "The few numbers that tell you whether your search is working, and how the weekly report puts them in one place.",
    tag: "Using Hunt HQ",
    date: "2026-11-10",
    dateLabel: "November 10, 2026",
    art: "done",
    body: [
      {
        type: "p",
        text: "A job search can feel like shouting into a void. Tracking a few simple things turns it into something you can adjust: you can see which searches lead somewhere, which resume earns replies, and who you should follow up with this week.",
      },
      { type: "h2", id: "outcomes", text: "Mark what happens" },
      {
        type: "p",
        text: "Every application in Hunt HQ has an outcome: Waiting, Replied, Interview, Offer or Rejected. Updating it takes a second, and it's what makes everything else useful. Rejections count too. They're data, not a verdict on you.",
      },
      { type: "h2", id: "report", text: "Your weekly report" },
      {
        type: "list",
        items: [
          "New jobs and applications per day, so you can see your rhythm.",
          "What's working: where your jobs come from, ranked by interviews, then replies.",
          "Your funnel, from applications to replies, interviews and offers.",
          ...(EXTENSION ? ["Which resume works, for applications the extension sent."] : []),
          "Waiting to hear back: applications from 10 or more days ago with no reply recorded.",
        ],
      },
      { type: "h2", id: "ignore", text: "What to ignore" },
      {
        type: "p",
        text: "Raw application counts are the easiest number to grow and the least useful on their own. Sending more applications that don't get replies is a signal to change something, like the searches, the resume or the roles, not to send even more.",
      },
      { type: "h2", id: "follow-up", text: "Follow up, briefly" },
      {
        type: "p",
        text: "For applications waiting more than a week or two, a short, polite note to the recruiter or hiring manager is reasonable. Keep it to a few lines and make it easy to answer.",
      },
      {
        type: "quote",
        text: "Hi Sam, I applied for the Product Designer role last week and wanted to say I'm still very interested. Happy to share more about my design systems work if it's helpful. Thanks for your time.",
      },
      {
        type: "tip",
        title: "Change one thing at a time",
        text: "If replies are slow, change one thing (a search, the top of your resume, the roles you target) and watch the next couple of reports before changing another.",
      },
    ],
  },
];

/** Posts about the browser extension are hidden while it's off (src/lib/features.ts). */
const extensionPosts = new Set(["auto-apply-the-careful-way"]);
export const posts = allPosts.filter((p) => EXTENSION || !extensionPosts.has(p.slug));

export const postBySlug = (slug: string) => posts.find((p) => p.slug === slug);

/** Minutes to read, at about 220 words a minute. */
export function readMinutes(post: Post) {
  const text = post.body
    .map((b) => {
      if (b.type === "list") return b.items.join(" ");
      if (b.type === "steps") return b.items.map((i) => `${i.title} ${i.text}`).join(" ");
      if (b.type === "tip") return `${b.title} ${b.text}`;
      return b.text;
    })
    .join(" ");
  return Math.max(2, Math.round(text.split(/\s+/).length / 220));
}

/** Newest first. */
export const sortedPosts = [...posts].sort((a, b) => b.date.localeCompare(a.date));
