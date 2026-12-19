import { AddAnswer, AnswerRow } from "@/components/AnswerBank";
import { DeskIllustration } from "@/components/illustrations";
import { Card, EmptyState, ErrorBox, PageHero, PageTransition, Reveal, SectionTitle, SkeletonList } from "@/components/ui";
import { apiErrorMessage, listAnswers } from "@/lib/api";

export const metadata = { title: "Answer bank · Hunt HQ" };

export default function AnswersPage() {
  return (
    <PageTransition>
      <div className="space-y-8">
        <PageHero
          eyebrow="Answer bank"
          title={
            <>
              Write it once, <em className="text-neutral-500">reuse it everywhere.</em>
            </>
          }
          illustration={<DeskIllustration />}
        >
          <p>
            Answers you save here fill the same question on later applications. A question worded a little differently
            gets your answer too, marked for you to check. Self-identification questions, files and consent boxes are
            never filled from here.
          </p>
        </PageHero>
        <Reveal fallback={<SkeletonList rows={3} />}>
          <Answers />
        </Reveal>
      </div>
    </PageTransition>
  );
}

async function Answers() {
  let data;
  try {
    data = await listAnswers();
  } catch (err) {
    return <ErrorBox title="Couldn't load your answers" message={apiErrorMessage(err)} />;
  }
  const { answers, max } = data;
  return (
    <div className="space-y-8">
      <section className="space-y-3">
        <SectionTitle hint="Or tap Save to answer bank under an answer when you review an application.">
          Add an answer
        </SectionTitle>
        <Card>
          <AddAnswer full={answers.length >= max} />
        </Card>
      </section>
      <section className="space-y-3">
        <SectionTitle count={answers.length}>Saved answers</SectionTitle>
        {answers.length === 0 ? (
          <EmptyState title="No saved answers yet">
            Save the answers you give most often, like why you want the role or when you can start.
          </EmptyState>
        ) : (
          <div className="space-y-3">
            {answers.map((a) => (
              <Card key={a.id}>
                <AnswerRow answer={a} />
              </Card>
            ))}
          </div>
        )}
      </section>
    </div>
  );
}
