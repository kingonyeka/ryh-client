'use client';

import { useRouter } from 'next/navigation';
import { useEffect, type ReactNode } from 'react';

import { Alert, type AlertTone } from '@/components/ui/Alert';
import { Button } from '@/components/ui/Button';
import { ButtonLink } from '@/components/ui/ButtonLink';

import { ASSESSMENT_ERROR_MESSAGES, getAssessmentErrorKind } from '../assessment-errors';
import { useAssessment, useAssessmentQuestions } from '../hooks/useAssessmentData';
import { useAssessmentSession } from '../hooks/useAssessmentSession';
import { ASSESSMENT_HREF } from '../questions';
import type { Assessment, QuestionList } from '../schemas';

// Dr. Dieter has reviewed it: answers are locked (references/api-reference.md).
const COMPLETED = 'completed';

type ScreenMessageProps = { tone: AlertTone; title: string; body: string; action?: ReactNode };

/** A message in place of the screen (not designed). */
export function ScreenMessage({ tone, title, body, action }: ScreenMessageProps) {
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

export const START_AGAIN = (
  <ButtonLink href={ASSESSMENT_HREF} variant="secondary" size="md">
    Start again
  </ButtonLink>
);

export type LoadedAssessment = { questionList: QuestionList; assessment: Assessment };

type AssessmentLoaderProps = {
  /** What shows while the questions and answers load. */
  skeleton: ReactNode;
  children: (loaded: LoadedAssessment) => ReactNode;
};

/**
 * Loads the question list and this tab's assessment for the screens of P2·02–08, and handles
 * what can stop them: no assessment yet (to the intro), gone, locked, or failed to load.
 */
export function AssessmentLoader({ skeleton, children }: AssessmentLoaderProps) {
  const router = useRouter();
  const session = useAssessmentSession();
  const questions = useAssessmentQuestions();
  const assessment = useAssessment(session.assessmentId, session.isReady);
  const hasNoAssessment = session.isReady && !session.assessmentId;

  // Opened without starting (a bookmark, a new tab): the intro starts one.
  useEffect(() => {
    if (hasNoAssessment) router.replace(ASSESSMENT_HREF);
  }, [hasNoAssessment, router]);

  if (assessment.isLoadingError && getAssessmentErrorKind(assessment.error) === 'expired') {
    return (
      <ScreenMessage tone="error" {...ASSESSMENT_ERROR_MESSAGES.expired} action={START_AGAIN} />
    );
  }

  if (questions.isLoadingError || assessment.isLoadingError) {
    return (
      <ScreenMessage
        tone="error"
        title="We couldn't load this page"
        body="Please check your connection and try again."
        action={
          <Button
            variant="secondary"
            size="md"
            onClick={() => {
              if (questions.isLoadingError) void questions.refetch();
              if (assessment.isLoadingError) void assessment.refetch();
            }}
          >
            Try again
          </Button>
        }
      />
    );
  }

  if (!questions.data || !assessment.data) return skeleton;

  if (assessment.data.status === COMPLETED) {
    return <ScreenMessage tone="info" {...ASSESSMENT_ERROR_MESSAGES.locked} />;
  }

  return children({ questionList: questions.data, assessment: assessment.data });
}
