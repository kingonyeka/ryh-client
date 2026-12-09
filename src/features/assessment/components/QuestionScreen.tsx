'use client';

import { useRouter } from 'next/navigation';
import { useEffect, type ReactNode } from 'react';

import { Alert, type AlertTone } from '@/components/ui/Alert';
import { Button } from '@/components/ui/Button';
import { ButtonLink } from '@/components/ui/ButtonLink';

import { ASSESSMENT_ERROR_MESSAGES, getAssessmentErrorKind } from '../assessment-errors';
import { useAssessment, useAssessmentQuestions } from '../hooks/useAssessmentData';
import { useAssessmentSession } from '../hooks/useAssessmentSession';
import { ASSESSMENT_HREF, type BuiltQuestionKey } from '../questions';

import { QuestionForm } from './QuestionForm';
import { QuestionSkeleton } from './QuestionSkeleton';

// Dr. Dieter has reviewed it: answers are locked (references/api-reference.md).
const COMPLETED = 'completed';

type ScreenMessageProps = { tone: AlertTone; title: string; body: string; action?: ReactNode };

/** A message in place of the question (not designed). */
function ScreenMessage({ tone, title, body, action }: ScreenMessageProps) {
  return (
    <div className="px-6 pt-7 pb-8 md:px-8 md:pt-10">
      <div className="mx-auto max-w-180">
        <h1 className="sr-only">Health assessment</h1>
        <Alert tone={tone} title={title}>
          {body}
        </Alert>
        {action && <div className="mt-4">{action}</div>}
      </div>
    </div>
  );
}

const START_AGAIN = (
  <ButtonLink href={ASSESSMENT_HREF} variant="secondary" size="md">
    Start again
  </ButtonLink>
);

/** P2·02–07: loads the question and the saved answers, then shows the question. */
export function QuestionScreen({ questionKey }: { questionKey: BuiltQuestionKey }) {
  const router = useRouter();
  const session = useAssessmentSession();
  const questions = useAssessmentQuestions();
  const assessment = useAssessment(session.assessmentId, session.isReady);
  const hasNoAssessment = session.isReady && !session.assessmentId;

  // Opened without starting (a bookmark, a new tab): the intro starts one.
  useEffect(() => {
    if (hasNoAssessment) router.replace(ASSESSMENT_HREF);
  }, [hasNoAssessment, router]);

  if (assessment.isError && getAssessmentErrorKind(assessment.error) === 'expired') {
    return (
      <ScreenMessage tone="error" {...ASSESSMENT_ERROR_MESSAGES.expired} action={START_AGAIN} />
    );
  }

  if (questions.isError || assessment.isError) {
    return (
      <ScreenMessage
        tone="error"
        title="We couldn't load this question"
        body="Please check your connection and try again."
        action={
          <Button
            variant="secondary"
            size="md"
            onClick={() => {
              if (questions.isError) void questions.refetch();
              if (assessment.isError) void assessment.refetch();
            }}
          >
            Try again
          </Button>
        }
      />
    );
  }

  if (!questions.data || !assessment.data) return <QuestionSkeleton />;

  if (assessment.data.status === COMPLETED) {
    return <ScreenMessage tone="info" {...ASSESSMENT_ERROR_MESSAGES.locked} />;
  }

  const question = questions.data.questions.find((q) => q.key === questionKey);
  if (!question) {
    return (
      <ScreenMessage
        tone="error"
        title="This question isn't available"
        body="Please start the assessment again."
        action={START_AGAIN}
      />
    );
  }

  return (
    <QuestionForm
      key={questionKey}
      questionKey={questionKey}
      question={question}
      questionList={questions.data}
      assessment={assessment.data}
    />
  );
}
