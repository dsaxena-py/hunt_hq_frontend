import { LegalPage, List, Term, type LegalSection } from "@/components/LegalPage";
import { legal } from "@/lib/legal";
import { EXTENSION } from "@/lib/features";

export const metadata = { title: "Privacy Policy · Hunt HQ" };

const { product, operator, operatorLocation, contactEmail, minimumAge } = legal;

const sections: LegalSection[] = [
  {
    id: "summary",
    title: "The short version",
    body: (
      <List>
        <li>We collect what you give us (your account, profile and resume, or your College hunt profile and shortlist) and what we need to find jobs and prepare applications for you.</li>
        <li>
          {EXTENSION
            ? "Applications go to an employer only when you approve them, and they are sent from your own browser."
            : "Hunt HQ never sends applications to employers: you submit every one yourself."}
        </li>
        <li>DeepSeek, an AI model made by a company in China, reads your resume and job postings to suggest changes and draft answers, and reads university pages and your essays in College hunt. Its servers are in China. It never receives your date of birth, home address or self-identification answers.</li>
        <li>We don&apos;t sell your data, and we don&apos;t use it for advertising.</li>
        <li>You can see and change your details at any time, and delete your account yourself from your Profile page.</li>
      </List>
    ),
  },
  {
    id: "who",
    title: "Who we are",
    body: (
      <p>
        {product} is run by {operator}, based in {operatorLocation} (&ldquo;we&rdquo;, &ldquo;us&rdquo;). We are responsible for
        the personal data described here. You can reach us at {contactEmail}.
      </p>
    ),
  },
  {
    id: "collect",
    title: "What we collect",
    body: (
      <>
        <List>
          <li>
            <Term>Account:</Term> your email address, name and password. We store only a secure hash of your password, never the
            password itself. Your free trial&apos;s dates, and any request you send for more time, with its note and our reply. How
            much of your plan you&apos;ve used (counts of resume checks, interview preps, mock interviews, offer plans, resume uploads, program pages read and essay reviews and drafts).
            Whether you use Jobs or College hunt.
          </li>
          <li>
            <Term>College hunt:</Term> if you use it, the level, fields and countries you want to study in, when you want to
            start, your yearly budget, your current or latest studies (school or university, field, grade, graduation year), years
            of work experience and test scores (with dates, or marked as planned), and your shortlist: the universities and
            programs you add, their links, deadlines and statuses, and your notes; for programs whose page you have read, what
            the page says (deadlines, fees, tests and documents, with quotes from the page), what you confirmed, and your
            application checklist. Your essays (their text, the university&apos;s question, the facts about yourself you list,
            and the AI&apos;s reviews and drafts), and the recommenders you add (name, email, title, where they work, how you
            know them, your notes) with the status of each letter. Your citizenship, if you add it (to show which visa steps
            apply to you), your progress on the visa steps and the steps you add, the scholarships you track (name, provider,
            link, amount, deadline, status, notes), and the costs you enter for a program (tuition and living costs, its length
            and the date to answer an offer by).
          </li>
          <li>
            <Term>Profile:</Term> phone number, home address, date of birth, citizenship, links (LinkedIn, GitHub, portfolio),
            current title and company, years of experience, education, work authorization and visa sponsorship needs, willingness
            to relocate, start date, expected salary and the jobs and locations you want. For jobs in India, also your notice
            period, whether you&apos;re serving it and your last working day, and your current and expected CTC, if you give them.
          </li>
          <li>
            <Term>Profile picture:</Term> a photo, if you add one. We crop it, shrink it and save it again as a small image, which
            removes details stored inside photo files (such as where it was taken). It&apos;s shown only to you, in the app&apos;s
            header, and is never sent to employers or to an AI provider. Removing it on your Profile page deletes it.
          </li>
          <li>
            <Term>Voluntary self-identification:</Term> gender, race or ethnicity, veteran status and disability status, if you
            choose to give them. &ldquo;Prefer not to say&rdquo; is always an option. See{" "}
            <a href="#sensitive" className="underline underline-offset-4">
              section 5
            </a>
            .
          </li>
          <li>
            <Term>Resumes:</Term> the files you upload (up to five, each with a name you choose, one of them the default), the
            details read from them (experience, education, skills, projects), which resume each search uses, plus any tailored
            versions you make for specific jobs.
          </li>
          <li>
            <Term>Job searches and jobs:</Term> the searches you set up, the job listings we find for you, and what you do with
            them (saved, applied, skipped), and what happened after you applied (a reply, an interview, an offer or a rejection)
            if you record it. We use these to build your weekly report and your pipeline. Each job gets a match score, worked out
            on our servers by comparing the skills in the posting with the ones on your resume (nothing is sent to an AI provider
            for this). For jobs you&apos;ve applied to, when you followed up and whether you told us there was no reply yet. Follow-up
            drafts are filled in from templates with the job, your name and your contact details (no AI), and we never send them
            for you.
          </li>
          <li>
            <Term>Answer bank:</Term> the questions and answers you save, and how many applications each has filled. They fill the
            same or similar questions on your later applications; never self-identification questions, files or consent boxes.
          </li>
          <li>
            <Term>Board and email settings:</Term> the companies you hide, whether you hide staffing agencies, and whether you get
            the daily email of new matches and the &ldquo;did they reply?&rdquo; email, with a random code that lets their
            unsubscribe and answer links work without signing in.
          </li>
          <li>
            <Term>Watched companies:</Term> the companies you watch, their job board links and your keywords, and the alerts we
            send you about new openings and your weekly report.
          </li>
          <li>
            <Term>Interview prep:</Term> the prep packs written for you (likely questions, practice stories and questions to
            ask), and your mock interviews: the questions, the answers you type, and the feedback and scores you get back.
          </li>
          <li>
            <Term>Offers:</Term> if you use the offer copilot, the offer details you enter (pay, equity, dates, location, other
            offers, notes and priorities), the negotiation plan written for you, and how the offer ended.
          </li>
          <li>
            <Term>Replies:</Term> whether an employer replied to your application, as you record it on the job (or answer our
            &ldquo;did they reply?&rdquo; email). Counted together with other users&apos; answers, this shows how often each
            company replies. A company&apos;s numbers appear only once at least 5 applications from at least 3 people are counted,
            and they never show who applied or link an answer to you.
          </li>
          <li>
            <Term>OPT counter:</Term> if you use it, the kind of OPT you have, its start and end dates, and the work periods you
            enter (employer name and dates). We use them only to count your unemployment days for you; they aren&apos;t sent to
            an AI provider, employers or the government.
          </li>
          <li>
            <Term>Applications:</Term> the answers, cover letters and resume choices prepared for each application, and whether it
            was sent.
          </li>
          {EXTENSION && (
          <li>
            <Term>Browser extension:</Term> a connection key for the extension and when it last checked in. See{" "}
            <a href="#extension" className="underline underline-offset-4">
              section 8
            </a>
            .
          </li>
          )}
          <li>
            <Term>Technical data:</Term> sign-in cookies (see{" "}
            <a href="#cookies" className="underline underline-offset-4">
              section {EXTENSION ? 9 : 8}
            </a>
            ), and your IP address, which we hold in memory for 15 minutes to limit repeated sign-in attempts. We also look up
            which country your IP address is in, using a database on our own servers (no outside service sees your address), and
            keep only that country with your account, to show the jobs and prices for where you are. If you ask us to open in your country, we keep that request
            (the country and any note you add). This site includes IP2Location LITE data available from{" "}
            <a href="https://lite.ip2location.com" className="underline underline-offset-4" rel="noopener noreferrer">
              lite.ip2location.com
            </a>
            . Our hosting providers keep
            standard server logs (such as IP address, time and page requested) for security and troubleshooting.
          </li>
          <li>
            <Term>Payment details:</Term> Stripe handles payments. We never see or store your full card number. We keep your plan,
            its dates, your Stripe customer and subscription IDs, and a record of each payment (plan, amount, currency, date and
            whether it was refunded). For India prices we check the country that issued your card, which Stripe tells us.
          </li>
        </List>
      </>
    ),
  },
  {
    id: "use",
    title: "How we use it",
    body: (
      <>
        <p>We use your data only to run {product} for you:</p>
        <List>
          <li>to find jobs that match your searches every few hours, and to check the job boards of companies you watch;</li>
          <li>to read your resume and compare it with job postings, and to build tailored resumes from the changes you pick;</li>
          <li>to prepare application answers and cover letters{EXTENSION ? ", and to fill in application forms when you approve them" : ""};</li>
          <li>to write interview prep and run mock interviews for jobs you ask about, and to show your weekly report;</li>
          <li>to count your OPT unemployment days and show H-1B pay and cap-exempt hints from public data and job postings;</li>
          <li>
            to estimate whether a job is still open: when you open a job from a Greenhouse, Lever or Ashby careers page, we read
            that company&apos;s public job list (nothing about you is sent), and we keep which postings were listed and when;
          </li>
          <li>to show anonymous reply rates per company, and to write offer negotiation plans when you ask;</li>
          <li>
            to keep your College hunt shortlist, with each program&apos;s deadline and status, to show your next deadlines and
            your checklist, and to email you before deadlines you track (you can turn this off);
          </li>
          <li>to review your essays and write first drafts from your facts when you ask, and to track your recommendation letters;</li>
          <li>
            to show student visa steps for the countries you&apos;re looking at, to track your scholarships, and to add up what your
            offers cost from the numbers you enter (your citizenship, visa progress, scholarships and costs are never sent to the AI);
          </li>
          <li>
            to read a program&apos;s public web page when you ask: our server downloads the page at the link you gave (only
            public pages; nothing about you is sent to the university&apos;s site beyond a normal page request from our server);
          </li>
          <li>
            to show universities&apos; courses: when you open a university or a course whose page hasn&apos;t been read recently,
            our server downloads public pages from the university&apos;s own website and the course list and details are kept for
            everyone who uses {product}, with nothing about you in them. We note which universities and courses you had read, and
            when, only to limit how many new reads one person can start a day;
          </li>
          <li>to keep your account secure, prevent abuse, and fix problems;</li>
          <li>to tell you about important changes to {product}, your trial or your subscription.</li>
        </List>
        <p>
          Where privacy law asks for a legal basis, we rely on performing our contract with you for the above, on your consent for
          voluntary self-identification, and on our legitimate interest in keeping the service secure.
        </p>
      </>
    ),
  },
  {
    id: "sensitive",
    title: "Sensitive details",
    body: (
      <>
        <p>
          Date of birth, citizenship and voluntary self-identification (gender, race or ethnicity, veteran and disability status)
          are sensitive. We handle them this way:
        </p>
        <List>
          <li>Self-identification is optional. You can choose &ldquo;Prefer not to say&rdquo; for each question, or change your answer at any time.</li>
          <li>
            These details are used only to answer the same questions {EXTENSION ? "on application forms you approve" : "in applications prepared for you"}, exactly as you saved them.
            We never guess them, and the AI model never answers them or sees them.
          </li>
          <li>Employers usually ask self-identification questions on a voluntary form that they keep separate from your application.</li>
        </List>
      </>
    ),
  },
  {
    id: "ai",
    title: "How AI is used",
    body: (
      <>
        <p>
          {product} uses DeepSeek, an AI model provided by Hangzhou DeepSeek Artificial Intelligence Co., Ltd. (China) through its
          API. When you upload a resume, check it against a job, prepare an application, ask for interview prep, take a mock
          interview or ask for an offer negotiation plan, we send DeepSeek:
        </p>
        <List>
          <li>the text of your resume;</li>
          <li>
            from your profile: your name, city and region, current title and company, years of experience, work authorization,
            sponsorship and relocation answers, work arrangement, expected salary and profile links;
          </li>
          <li>the job posting and the questions on the application form;</li>
          <li>in a mock interview, the questions and the answers you type;</li>
          <li>
            for an offer plan, the offer details you enter (including your notes and any other offers you mention), the pay ranges
            we compare it with, your years of experience, current title and target salary, and, for offers in rupees, your notice
            period and current CTC.
          </li>
        </List>
        <p>
          When you have a College hunt program&apos;s page read, we send DeepSeek only the text of that page, its address and the
          university&apos;s name, never anything about you. The details it finds are checked against the page and shown with the
          page&apos;s own words; nothing is added to your shortlist until you confirm it.
        </p>
        <p>
          When a university&apos;s course list or a course&apos;s page is read, we send DeepSeek only those public pages (their
          text, links and addresses) and the university&apos;s name, never anything about you.
        </p>
        <p>
          When you ask for an essay review or a first draft, we send DeepSeek the essay&apos;s text, the university&apos;s question
          and word limit, the program and university names, the facts you listed, and from your College profile your current or
          latest studies, grade, years of work experience, test scores and the fields you want to study. We don&apos;t send your
          name, email or your recommenders&apos; details. Recommenders are never contacted by Hunt HQ: request emails open in your
          own email app and you send them.
        </p>
        <p>
          We don&apos;t send your date of birth, home address, citizenship or self-identification answers. DeepSeek processes this
          data to return a result to us. DeepSeek says it stores and processes data on servers in the People&apos;s Republic of
          China. Its terms for API customers don&apos;t promise that data sent through its API is kept out of training its models,
          so don&apos;t upload anything you wouldn&apos;t want used that way. If you&apos;d rather not have your data sent to DeepSeek,
          don&apos;t use the AI features: the rest of {product} works without them.
        </p>
        <p>
          The AI only makes suggestions: skills are added to your resume only when you tick them, and you can review every
          answer before an application is sent. AI output can be wrong, so please read what is prepared for you.
        </p>
      </>
    ),
  },
  {
    id: "share",
    title: "Who we share it with",
    body: (
      <>
        <List>
          <li>
            <Term>Employers you apply to.</Term>{" "}
            {EXTENSION
              ? "When you approve an application, it is sent to the employer through their hiring system (such as Greenhouse, Lever or Ashby), from your own browser."
              : "You submit applications to employers yourself, on their hiring system; Hunt HQ doesn't send them."}{" "}
            What they do with it is covered by their own privacy policy.
          </li>
          <li>
            <Term>DeepSeek</Term>, for the AI features (see How AI is used). It processes data in China under its own terms.
          </li>
          <li>
            <Term>Service providers</Term> that run parts of {product} for us, under contracts that limit their use of your data:
            Stripe (payments: it receives your email address and the card details you
            enter on its checkout page), Supabase (database hosting), DigitalOcean (storage for uploaded resume files), our application and website hosting providers, our email provider, which delivers
            emails to your address (a welcome email when you sign up, password reset links, the daily email of new matches, and
            an email five days after you apply that asks whether the employer replied, and in College hunt, reminders 14, 7 and
            2 days before a program or scholarship deadline you track or the date to answer an offer by; you can turn off the last three on the Searches page or your profile, or with
            the unsubscribe link in each one), and
            JSearch by OpenWebNinja, which receives only your search criteria (such as job title and location), never your
            profile or resume.
          </li>
          <li>
            <Term>Job boards of companies you watch.</Term> We read Greenhouse, Lever and Ashby&apos;s public job listings for those
            companies. We send them nothing about you; the boards see only that {product} looked at a company&apos;s openings.
            Visa sponsorship history and H-1B pay come from the US Department of Labor&apos;s public filing data, which we
            download; we send nothing about you there either. Cap-exempt hints come from the posting&apos;s text and the
            employer&apos;s name.
          </li>
          <li>
            <Term>Legal reasons.</Term> If the law requires it, or to protect the rights, safety or property of our users, the
            public or us.
          </li>
          <li>
            <Term>Business changes.</Term> If {product} is sold or merged, your data may move to the new owner, who must keep
            protecting it as this policy says.
          </li>
        </List>
        <p>We don&apos;t sell your personal data, share it for advertising, or let others use it for their own purposes.</p>
      </>
    ),
  },
  {
    id: "extension",
    title: "The browser extension",
    body: (
      <>
        <p>The {product} extension sends the applications you approve. It:</p>
        <List>
          <li>runs only on {product} pages and on Greenhouse, Lever and Ashby application pages;</li>
          <li>
            acts only on tabs it opened itself for an application you approved, and then reads only that form&apos;s questions
            so it can fill them in;
          </li>
          <li>
            keeps its connection key and your settings in your browser&apos;s extension storage. The key works only for sending
            applications, and {product} pages can&apos;t read it;
          </li>
          <li>doesn&apos;t record your browsing history or read other websites.</li>
        </List>
        <p>
          The data it handles is used only to fill in and send your applications. It is not sold, not used for advertising,
          and not used for any purpose other than that.
        </p>
      </>
    ),
  },
  {
    id: "cookies",
    title: "Cookies",
    body: (
      <>
        <p>We use three cookies, all needed for {product} to work:</p>
        <List>
          <li>
            <Term>hunt_session</Term> keeps you signed in. Scripts on the page can&apos;t read it, and the sign-in it holds expires
            after 30 days without use.
          </li>
          <li>
            <Term>hunt_onboarded</Term> remembers that you finished setting up, so you aren&apos;t sent back to the welcome page.
          </li>
          <li>
            <Term>hunt_mode</Term> remembers that you use College hunt, so the right dashboard opens.
          </li>
        </List>
        <p>We don&apos;t use analytics, advertising or tracking cookies.</p>
      </>
    ),
  },
  {
    id: "retention",
    title: "How long we keep it",
    body: (
      <List>
        <li>We keep your data while your account is open, so your searches, resume and applications are there when you come back.</li>
        <li>When you replace or remove a resume, its file is deleted.</li>
        <li>
          After your trial or a paid plan ends you stay on the Free plan, and we keep your data while your account is open. Stripe
          keeps its own payment records as the law requires, even after you delete your account.
        </li>
        <li>
          When you delete your account on your Profile page, your data, including your resume file, is deleted from our database and file storage right away. If you ask us
          by email instead, we do it within 30 days. Copies in our database backups are overwritten on a rolling schedule after
          that.
        </li>
        <li>Sign-ins expire after 30 days without use, {EXTENSION ? " and the extension's key after 180 days" : ""}. Password reset links work once, for an hour.</li>
      </List>
    ),
  },
  {
    id: "security",
    title: "Security",
    body: (
      <p>
        Data travels over encrypted connections (HTTPS). Passwords are stored as secure hashes, and sign-in{EXTENSION ? " and extension" : ""} keys are
        stored only as hashes. Each account can see only its own data. No system is perfectly secure, so please use a strong
        password that you don&apos;t use anywhere else, and tell us at {contactEmail} if you think your account has been misused.
      </p>
    ),
  },
  {
    id: "rights",
    title: "Your choices and rights",
    body: (
      <>
        <List>
          <li>See and correct your details on your Profile page at any time.</li>
          <li>Remove your resumes and saved answers, discard prepared applications{EXTENSION ? ", and disconnect the extension" : ""} yourself.</li>
          <li>Delete your account and all its data yourself, at the bottom of your Profile page.</li>
          <li>Ask us for a copy of your data by writing to {contactEmail}.</li>
          <li>Withdraw your self-identification answers at any time by choosing &ldquo;Prefer not to say&rdquo;.</li>
        </List>
        <p>
          Depending on where you live (for example the European Union, the United Kingdom or California), you may also have the
          right to object to or restrict how we use your data, and to complain to your data protection authority. We answer
          requests within 30 days and don&apos;t treat you differently for using these rights.
        </p>
      </>
    ),
  },
  {
    id: "transfers",
    title: "International transfers",
    body: (
      <p>
        Our service providers may store or process your data in countries other than yours, including the United States, and
        DeepSeek processes what the AI features send it in China. Where
        the law requires it, we rely on safeguards such as the European Commission&apos;s standard contractual clauses.
      </p>
    ),
  },
  {
    id: "children",
    title: "Children",
    body: (
      <p>
        {product} is not for anyone under {minimumAge}. We don&apos;t knowingly collect data from children; if we learn we have, we
        delete it.
      </p>
    ),
  },
  {
    id: "changes",
    title: "Changes to this policy",
    body: (
      <p>
        If we change this policy, we will update the date at the top. For important changes, we will tell you by email or in{" "}
        {product} before they take effect.
      </p>
    ),
  },
  {
    id: "contact",
    title: "Contact",
    body: (
      <p>
        For questions or requests about your data, write to {operator} at {contactEmail}.
      </p>
    ),
  },
];

export default function PrivacyPage() {
  return (
    <LegalPage
      eyebrow="Legal"
      title="Privacy Policy"
      intro={
        <p>
          {product} helps you find jobs and apply to them. To do that it needs personal details, some of them sensitive. This
          page explains what we collect, why, who sees it, and the choices you have.
        </p>
      }
      sections={EXTENSION ? sections : sections.filter((s) => s.id !== "extension")}
      other={{ href: "/terms", label: "Terms of Service" }}
    />
  );
}
