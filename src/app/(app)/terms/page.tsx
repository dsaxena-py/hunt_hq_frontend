import { LegalPage, List, Term, type LegalSection } from "@/components/LegalPage";
import { legal } from "@/lib/legal";
import { EXTENSION } from "@/lib/features";

export const metadata = { title: "Terms of Service · Hunt HQ" };

const { product, operator, contactEmail, governingLaw, venue, trialDays, minimumAge } = legal;

const sections: LegalSection[] = [
  {
    id: "agreement",
    title: "Agreement",
    body: (
      <>
        <p>
          These terms are an agreement between you and {operator} (&ldquo;we&rdquo;, &ldquo;us&rdquo;), which runs {product}.
          By creating an account or using {product}{EXTENSION ? ", including its browser extension," : ""} you agree to these terms and to our{" "}
          <a href="/privacy" className="underline underline-offset-4">
            Privacy Policy
          </a>
          . If you don&apos;t agree, please don&apos;t use {product}.
        </p>
      </>
    ),
  },
  {
    id: "service",
    title: "What Hunt HQ does",
    body: (
      <>
        <p>
          {product} is a tool for your own job search or university applications. When you create an account you choose Jobs or
          College hunt, and you can switch in your profile. For jobs, it:
        </p>
        <List>
          <li>finds job listings that match the searches you set up, and watches the job boards of companies you choose;</li>
          <li>uses AI to compare your resume with a job and suggest changes, and builds a tailored resume from the ones you pick;</li>
          <li>prepares application answers and cover letters from your profile and resume;</li>
          <li>writes interview prep (likely questions and practice stories from your resume) for jobs you choose, and runs mock interviews with AI feedback on your written answers;</li>
          <li>
            shows visa sponsorship signals and H-1B pay from job postings and from the US Department of Labor&apos;s public filing
            data, hints about employers that may be exempt from the H-1B cap, and an estimate of your OPT unemployment days from
            the dates you enter;
          </li>
          <li>
            estimates whether a job is still open (from the company&apos;s public careers page and the posting itself) and how
            often employers reply (from what users record), and drafts an offer negotiation plan from the offer details you
            enter;
          </li>
          {EXTENSION ? (
            <li>
              with the browser extension, fills in and sends applications you approve on supported hiring systems (currently
              Greenhouse, Lever and Ashby). Other jobs are applied to by you, on the employer&apos;s site.
            </li>
          ) : (
            <li>
              prepares answers and cover letters for applications on supported hiring systems (currently Greenhouse, Lever and
              Ashby) for you to review. You submit every application yourself, on the employer&apos;s site.
            </li>
          )}
        </List>
        <p>
          College hunt helps you shortlist university programs in the United States, the United Kingdom, Canada, Australia,
          Germany and India, keep their deadlines, statuses and notes in one place, write and review your essays, track recommendation letters and scholarships, follow student visa steps, and compare
          what your offers cost. Its university list comes from a public
          directory and can be incomplete or out of date, and program details you add are only as current as their source:
          always check requirements, fees and deadlines with the university. When you have a program&apos;s page read, an AI
          model reads the page and we keep only details it can quote from it, but it can still misread or miss something, and
          pages change: what it finds is a starting point for you to check, not a statement from the university. The same goes
          for university course lists and course details: they are read from each university&apos;s own website by an AI model
          and shared by everyone using {product}, they can be incomplete, out of date or wrong (for example a course the
          university no longer offers), and a value the page doesn&apos;t state is shown as not published, never estimated.
          Australian course lists and fees come from CRICOS, the Australian Government&apos;s register of courses for overseas
          students, and US admission, enrollment, cost and degree figures from the US Department of Education&apos;s College
          Scorecard; we show them as published (credited where they appear), and they can be a few years old. Deadline
          reminders follow the dates you saved and may arrive late or not at all, so don&apos;t rely on them alone. Essay
          reviews and drafts are suggestions: drafts use only the facts you give, but you are responsible for what you submit,
          for checking it is true and your own, and for following each university&apos;s rules on AI help.{" "}
          The visa steps are general steps from each government&apos;s own pages, to help you keep track: they aren&apos;t
          immigration or legal advice, may be out of date and may not fit your nationality or situation, so follow the official
          pages and ask a licensed adviser or your university if you&apos;re unsure. Cost comparisons use only the numbers you
          enter, in each program&apos;s own currency, and aren&apos;t financial advice.{" "}
          {product} doesn&apos;t apply to universities for you and can&apos;t promise an admission.
        </p>
        <p>
          We may change, add or remove features over time. If a change takes away something important you pay for, we will tell
          you in advance.
        </p>
      </>
    ),
  },
  {
    id: "accounts",
    title: "Your account",
    body: (
      <List>
        <li>You must be at least {minimumAge} years old and legally able to enter into this agreement.</li>
        <li>An account is for one person, applying for jobs or to universities for themselves. Don&apos;t share it or use it to apply on someone else&apos;s behalf.</li>
        <li>Give accurate information and keep it up to date. Employers rely on what is sent in your name.</li>
        <li>
          Keep your password{EXTENSION ? " and the browser extension's connection" : ""} safe. You are responsible for what happens in your
          account; tell us at {contactEmail} if you think someone else has used it.
        </li>
      </List>
    ),
  },
  {
    id: "trial",
    title: "Free trial, plans and payment",
    body: (
      <>
        <List>
          <li>
            <Term>Free trial.</Term> New accounts get a {trialDays}-day free trial, starting when you create your account. It
            includes Starter&apos;s features, with up to 10 prepared applications and 5 resume checks in total. You don&apos;t need to
            give payment details to start it. One free trial per person; it covers Jobs and College hunt, and in College hunt it
            includes College Starter&apos;s limits.
          </li>
          <li>
            <Term>After the trial</Term> you move to the Free plan unless you choose a paid one. The Free plan keeps one saved
            search and one watched company going, with a few resume checks, an interview prep, a mock interview and an offer negotiation plan each month. It doesn&apos;t prepare
            or send applications. In College hunt, the Free plan keeps up to 5 programs on your shortlist, reads 2 program pages and reviews or drafts 1 essay a month. Nothing you saved is
            deleted.
          </li>
          <li>
            <Term>Plans and limits.</Term> Paid plans (Starter and Pro) differ in how many searches, watched companies, prepared
            applications, resume checks, interview preps, mock interviews and offer negotiation plans they allow; the Plans page shows the current limits and prices before
            you pay. Monthly allowances count over the last 30 days. When you reach a limit, that feature waits until it frees up
            or you upgrade.
          </li>
          <li>
            <Term>College plans.</Term> College hunt has its own paid plans (College Starter and College Pro), which differ in how
            many programs your shortlist can hold and how many program pages can be read and essays reviewed or drafted a month. They can be bought from any country as one-time passes for 1, 3 or 6
            months: in rupees in India (with a card issued in India, as for India plans below) and in US dollars everywhere else.
            College passes don&apos;t renew: buy another when one ends (a pass bought early starts when the current one ends), and
            promo codes don&apos;t apply to them. An account holds one paid plan at a time, Jobs or College: to change product, let
            the current plan end or cancel it first.
          </li>
          <li>
            <Term>More time.</Term> In the last 3 days of your trial or after it ends, you can ask us for more time from inside{" "}
            {product}. Extensions are at our discretion, and an account can ask up to 3 times.
          </li>
          <li>
            <Term>Paying.</Term> Payments are handled by Stripe. We never see or store your full card number. Prices may not include
            taxes, which are added where required. We never charge you without your agreement.
          </li>
          <li>
            <Term>US Jobs plans</Term> are subscriptions billed in US dollars, in advance, every month or every 3 months. They renew
            automatically until you cancel. You can cancel any time from Manage billing on the Plans page and keep the plan until the
            end of the period you paid for. Changing plans charges or credits the difference straight away.
          </li>
          <li>
            <Term>Promo codes</Term> we hand out can start a US subscription with free days. Your card is saved at checkout and
            first charged when the free days end, then the subscription renews as above; cancel before they end and you pay nothing.
            Each person can use a code once, codes can have a limited number of uses or a last day, and we can switch a code off. They
            don&apos;t apply to India&apos;s one-time passes and have no cash value.
          </li>
          <li>
            <Term>Where {product} is open.</Term> {product} searches for jobs and sells plans in the United States and India. We
            show the prices and jobs for the country on your profile or, if that isn&apos;t one of them, the country your connection
            comes from. Elsewhere you can still create an account and ask us to open in your country, but searches and plans
            aren&apos;t available yet. College hunt and its plans are open in every country.
          </li>
          <li>
            <Term>India plans</Term> are one-time passes paid in rupees: Jobs plans for 1 or 3 months, College plans for 1, 3 or 6 months. They don&apos;t renew: buy another pass
            when one ends (a pass bought early starts when the current one ends). India prices need a card issued in India; a
            payment with any other card is refunded automatically and no plan is added.
          </li>
          <li>
            <Term>Refunds.</Term> Fees already paid are not refunded, except where the law requires it, for a payment with a card
            from outside India on India prices, or where we say otherwise.
          </li>
          <li>
            <Term>Price changes.</Term> We will tell you at least 30 days before a price change affects a subscription, so you can
            cancel first if you prefer. A pass you&apos;ve paid for keeps its price.
          </li>
          <li>
            <Term>Deleting your account</Term> cancels any subscription straight away. Unused time isn&apos;t refunded.
          </li>
        </List>
      </>
    ),
  },
  {
    id: "applying",
    title: "Applying with Hunt HQ",
    body: (
      <>
        <List>
          {EXTENSION ? (
            <>
              <li>
                <Term>You decide what is sent.</Term> An application is sent only after you approve it, by choosing Auto apply on
                a job or approving ready applications. You are the applicant, and you are responsible for each application sent
                from your account.
              </li>
              <li>
                <Term>Review before approving.</Term> Read the answers, cover letter and resume before you approve. The extension
                shows a countdown before it submits a form, and you can stop it to check the form yourself.
              </li>
            </>
          ) : (
            <>
              <li>
                <Term>You send every application.</Term> {product} prepares drafts; it doesn&apos;t send anything to employers.
                You are the applicant, and you are responsible for what you submit.
              </li>
              <li>
                <Term>Review before you submit.</Term> Read the answers, cover letter and resume before you copy them into a
                form.
              </li>
            </>
          )}
          <li>
            <Term>Some questions are yours to answer.</Term> {product} doesn&apos;t accept consent or legal statements for you,
            doesn&apos;t solve CAPTCHAs, and answers voluntary self-identification questions only with what you saved in your
            profile.
          </li>
          <li>
            <Term>Other sites&apos; rules.</Term> Job boards, employers and hiring systems have their own terms. You are responsible
            for following them when you apply, including any limits they place on automated tools.
          </li>
          <li>
            <Term>No guarantee of results.</Term> We don&apos;t promise interviews, offers or any outcome. Hiring decisions are
            made by employers, and we are not an employer, recruiter or employment agency.
          </li>
          <li>
            <Term>Not immigration advice.</Term> Visa signals, H-1B pay, cap-exempt hints and the OPT day counter are estimates
            from public data, postings and what you enter. They are not legal advice and may be wrong or out of date. Check
            your status with your school&apos;s designated school official (DSO) or an immigration attorney before relying on it.
          </li>
        </List>
      </>
    ),
  },
  {
    id: "ai",
    title: "AI-generated content",
    body: (
      <>
        <p>
          {product} uses AI to read resumes, suggest changes and draft answers, cover letters, interview prep and offer negotiation plans, and to give feedback in mock interviews. It is told to use only facts from
          your resume and profile, but AI can make mistakes: it may misread something, misjudge a job, or write something that
          isn&apos;t right for you.
        </p>
        <p>
          &ldquo;Possible ghost job&rdquo; labels, closing forecasts and reply rates are estimates from incomplete data, not
          statements of fact about any employer. Offer plans are suggestions for your own negotiation, not financial, tax or
          legal advice: check anything important with a qualified advisor.
        </p>
        <p>
          Treat AI output as a draft. Only add skills you really have, and make sure everything sent in your name is true. You are
          responsible for the content of your applications and resumes.
        </p>
        <p>
          Visa sponsorship signals are a guide, not a promise. A posting can be out of date, and an employer&apos;s past filings
          don&apos;t mean it will sponsor you. Confirm with the employer.
        </p>
      </>
    ),
  },
  {
    id: "content",
    title: "Your content",
    body: (
      <>
        <p>
          You keep ownership of everything you add to {product}, such as your resume, profile and answers (&ldquo;your
          content&rdquo;). You give us permission to store, process and send your content only as needed to provide {product}{" "}
          to you, including sending it to the AI provider and service providers described in our Privacy Policy
          {EXTENSION ? ", and to employers when you approve an application" : ""}.
        </p>
        <p>You confirm you have the right to use your content this way, and that it is accurate.</p>
      </>
    ),
  },
  {
    id: "use",
    title: "Acceptable use",
    body: (
      <>
        <p>Don&apos;t use {product} to:</p>
        <List>
          <li>send false, misleading or someone else&apos;s information to employers;</li>
          <li>apply for jobs on behalf of other people, or run more than one account for yourself;</li>
          <li>harass, spam or overwhelm employers or hiring systems;</li>
          <li>break the law or anyone else&apos;s rights;</li>
          <li>
            get around limits or security, access other users&apos; data, scrape or copy the service, or reverse-engineer it except
            where the law allows;
          </li>
          <li>upload malware or anything that could harm {product} or its users.</li>
        </List>
      </>
    ),
  },
  {
    id: "third-parties",
    title: "Other services",
    body: (
      <p>
        {product} shows job listings from other sources and works with sites we don&apos;t control, such as job boards, employer
        career pages and hiring systems. Listings may be inaccurate, out of date or removed, and those sites may change in ways
        that stop {product} from working with them. We aren&apos;t responsible for other sites or what they do with information
        you send them.
      </p>
    ),
  },
  {
    id: "extension",
    title: "The browser extension",
    body: (
      <p>
        We give you a personal, non-transferable licence to use the {product} extension with your account. It acts only for
        applications you approve, and you can disconnect or uninstall it at any time. We may update it to keep it working with
        hiring systems.
      </p>
    ),
  },
  {
    id: "ours",
    title: "Our property",
    body: (
      <p>
        {product}, including its software, design and branding, belongs to us or our licensors. These terms don&apos;t give you any
        rights to it beyond using the service as described here. If you send us feedback, we may use it freely.
      </p>
    ),
  },
  {
    id: "ending",
    title: "Ending your account",
    body: (
      <>
        <p>
          You can stop using {product} at any time. You can delete your account yourself on your Profile page, or ask us to by writing to {contactEmail}.
        </p>
        <p>
          We may suspend or close your account if you break these terms, misuse {product}, or if we must for legal reasons. Where
          reasonable, we will tell you first and give you a chance to fix the problem. If we stop offering {product} altogether,
          we will give you notice and refund any fees paid for time you can&apos;t use.
        </p>
      </>
    ),
  },
  {
    id: "disclaimers",
    title: "Disclaimers",
    body: (
      <p>
        {product} is provided &ldquo;as is&rdquo; and &ldquo;as available&rdquo;. To the extent the law allows, we make no
        promises that it will be uninterrupted, error-free, or that job listings, AI suggestions or form filling will be complete
        or correct, and we disclaim implied warranties such as merchantability, fitness for a particular purpose and
        non-infringement.
      </p>
    ),
  },
  {
    id: "liability",
    title: "Limits on liability",
    body: (
      <>
        <p>
          To the extent the law allows, we are not liable for indirect, incidental, special or consequential losses, or for lost
          job opportunities, income or data, arising from your use of {product}. Our total liability for any claim relating to{" "}
          {product} is limited to the greater of the amount you paid us in the 12 months before the claim and 50 US dollars.
        </p>
        <p>
          Nothing in these terms limits liability that can&apos;t be limited by law, or your rights as a consumer under the laws of
          the country you live in.
        </p>
      </>
    ),
  },
  {
    id: "indemnity",
    title: "Your responsibility to us",
    body: (
      <p>
        If someone makes a claim against us because of content you sent through {product} or because you broke these terms or
        another site&apos;s rules, you agree to cover our reasonable costs of dealing with it, to the extent the law allows.
      </p>
    ),
  },
  {
    id: "changes",
    title: "Changes to these terms",
    body: (
      <p>
        We may update these terms. We will change the date at the top, and for important changes we will tell you by email or in{" "}
        {product} at least 30 days before they take effect. If you keep using {product} after that, the new terms apply; if you
        don&apos;t agree, you can cancel before then.
      </p>
    ),
  },
  {
    id: "law",
    title: "Governing law",
    body: (
      <p>
        These terms are governed by the laws of {governingLaw}. Disputes will be heard by the courts of {venue}, unless the law of
        the country you live in gives you the right to bring a claim where you live.
      </p>
    ),
  },
  {
    id: "general",
    title: "General",
    body: (
      <p>
        These terms and the Privacy Policy are the whole agreement between you and us about {product}. If part of them can&apos;t
        be enforced, the rest still applies. If we don&apos;t enforce a right straight away, we haven&apos;t given it up. You may
        not transfer your account or these terms to anyone else; we may transfer them if {product} is sold or reorganised.
      </p>
    ),
  },
  {
    id: "contact",
    title: "Contact",
    body: <p>Questions about these terms? Write to {operator} at {contactEmail}.</p>,
  },
];

export default function TermsPage() {
  return (
    <LegalPage
      eyebrow="Legal"
      title="Terms of Service"
      intro={
        <p>
          The rules for using {product}: what it does, your {trialDays}-day free trial, plans and payments, and what you and we are
          each responsible for when applications are sent in your name.
        </p>
      }
      sections={EXTENSION ? sections : sections.filter((s) => s.id !== "extension")}
      other={{ href: "/privacy", label: "Privacy Policy" }}
    />
  );
}
