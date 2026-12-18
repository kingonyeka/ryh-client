'use client';

import Image from 'next/image';
import { useRouter } from 'next/navigation';
import { useEffect, useState } from 'react';

import brandMark from '@/assets/portal/brand-mark.png';
import { Alert } from '@/components/ui/Alert';
import { Button } from '@/components/ui/Button';
import { ButtonLink } from '@/components/ui/ButtonLink';
import { Skeleton, SkeletonGroup } from '@/components/ui/Skeleton';
import type { QuizAttempt } from '@/features/enrollment';
import { ApiError, getErrorCode } from '@/lib/api-client';

import { useCoaching } from '../../hooks/useCoaching';
import { useQuiz } from '../../hooks/useQuiz';
import { COACHING_HREFS, quizHref } from '../../links';
import { QuizQuestion } from './QuizQuestion';
import { QuizResults } from './QuizResults';

const NOT_OPEN = 'quiz_not_open';
const PAUSED = 'enrolment_paused';
const ANSWERS_MISSING = 'answers_missing';

type QuizHeaderProps = { week: number; program: string; action: { label: string; href: string } };

function QuizHeader({ week, program, action }: QuizHeaderProps) {
  return (
    <header className="flex min-h-19 items-center gap-4 bg-brand px-4 py-3 md:px-8">
      <Image src={brandMark} alt="" className="hidden size-9 md:block" />
      <div className="min-w-0 flex-1 md:border-l md:border-on-brand/20 md:pl-4">
        <p className="truncate text-body font-bold text-on-brand">Week {week} check-in quiz</p>
        <p className="truncate text-caption text-on-brand-muted">{program}</p>
      </div>
      <ButtonLink href={action.href} variant="tertiary" size="sm" className="text-on-brand">
        {action.label}
      </ButtonLink>
    </header>
  );
}

/** Where to start: the first question without an answer. */
function firstOpen(attempt: QuizAttempt) {
  const index = attempt.questions.findIndex((question) => !attempt.answers[question.key]);
  return index === -1 ? attempt.questions.length - 1 : index;
}

function Problem({ error, onRetry }: { error: unknown; onRetry: () => void }) {
  const code = getErrorCode(error);
  if (code === NOT_OPEN || code === PAUSED) {
    return (
      <div className="mx-auto max-w-190 px-6 py-12">
        <Alert
          tone="info"
          title={code === NOT_OPEN ? 'This quiz isn’t open yet' : 'Your place is paused'}
        >
          {code === NOT_OPEN
            ? 'It opens right after this week’s live class.'
            : 'A monthly payment didn’t go through. Pay it to open your quizzes again.'}
          <ButtonLink
            href={code === NOT_OPEN ? COACHING_HREFS.quizzes : COACHING_HREFS.payments}
            variant="secondary"
            size="sm"
            className="mt-3"
          >
            {code === NOT_OPEN ? 'Back to quizzes' : 'Pay now'}
          </ButtonLink>
        </Alert>
      </div>
    );
  }
  return (
    <div className="mx-auto max-w-190 px-6 py-12">
      <Alert tone="error" title="We couldn't load the quiz">
        Please check your connection and try again.
        <Button variant="secondary" size="md" className="mt-3 flex" onClick={onRetry}>
          Try again
        </Button>
      </Alert>
    </div>
  );
}

/** A week's quiz (MT·10), then its results (MT·11). `attemptId` reviews a finished attempt. */
export function QuizScreen({ week, attemptId }: { week: number; attemptId?: string }) {
  const router = useRouter();
  const coaching = useCoaching();
  const { attempt, answer, submit, retake } = useQuiz(coaching.enrolmentId, week, attemptId);
  const [index, setIndex] = useState<number>();
  const data = attempt.data;
  const isOutsider = !coaching.isLoading && !coaching.hasFailed && !coaching.enrolmentId;

  useEffect(() => {
    if (isOutsider) router.replace(COACHING_HREFS.overview);
  }, [isOutsider, router]);

  const result = data?.result;
  const firstName = coaching.account.data?.firstName ?? 'there';
  const coach = coaching.enrolment.data?.program.coach.name ?? 'Dr. Dieter';
  const weekTitle = coaching.enrolment.data?.weeks.find((item) => item.week === week)?.title;

  function finishError() {
    if (!submit.isError) return undefined;
    return getErrorCode(submit.error) === ANSWERS_MISSING && submit.error instanceof ApiError
      ? 'Answer every question first.'
      : 'Please try again.';
  }

  function content() {
    if (attempt.isLoadingError)
      return <Problem error={attempt.error} onRetry={() => void attempt.refetch()} />;
    if (!data) {
      return (
        <SkeletonGroup label="Loading the quiz" className="mx-auto w-full max-w-190 px-6 py-12">
          <Skeleton tone="page" className="h-5 w-40" />
          <Skeleton tone="page" className="mt-4 h-1 w-full" />
          <Skeleton className="mt-6 h-96 w-full" />
        </SkeletonGroup>
      );
    }
    if (result) {
      return (
        <QuizResults
          result={result}
          firstName={firstName}
          coach={coach}
          actions={
            <>
              {attemptId ? (
                <ButtonLink href={quizHref(week)} variant="secondary" size="md">
                  Retake quiz
                </ButtonLink>
              ) : (
                <Button
                  variant="secondary"
                  size="md"
                  isLoading={retake.isPending}
                  onClick={() => retake.mutate(undefined, { onSuccess: () => setIndex(0) })}
                >
                  Retake quiz
                </Button>
              )}
              <ButtonLink href={COACHING_HREFS.overview} variant="primary" size="md">
                Back to Week {week}
              </ButtonLink>
            </>
          }
        />
      );
    }
    // Where they are: chosen once, so answering doesn't move them on by itself.
    const current = index ?? firstOpen(data);
    return (
      <QuizQuestion
        attempt={data}
        index={current}
        source={`From Week ${week}${weekTitle ? ` · ${weekTitle}` : ''}`}
        onPick={(option) => {
          const question = data.questions[current];
          setIndex(current);
          if (question) answer.mutate({ question: question.key, option });
        }}
        onMove={setIndex}
        onFinish={() => submit.mutate()}
        isFinishing={submit.isPending}
        hasSaveError={answer.isError}
        finishError={finishError()}
      />
    );
  }

  return (
    <>
      <QuizHeader
        week={week}
        program={coaching.enrolment.data?.program.title ?? 'Coaching'}
        action={
          result
            ? { label: 'Close', href: COACHING_HREFS.quizzes }
            : { label: 'Save & exit', href: COACHING_HREFS.quizzes }
        }
      />
      <main className="flex flex-1 flex-col">{content()}</main>
    </>
  );
}
