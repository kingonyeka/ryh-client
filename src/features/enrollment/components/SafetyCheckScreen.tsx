'use client';

import Link from 'next/link';
import { useRouter } from 'next/navigation';
import { useEffect, useState, type FormEvent } from 'react';

import { Alert } from '@/components/ui/Alert';
import { Button } from '@/components/ui/Button';
import { ArrowLeftIcon, ArrowRightIcon } from '@/components/ui/icons';
import { Skeleton, SkeletonGroup } from '@/components/ui/Skeleton';
import { useAccount } from '@/hooks/useAccount';

import { BACK_TO_OPTIONS, ENROLL_ROUTES, SAFETY_CHECK, SIGN_UP_FIRST } from '../content';
import { useScreening, useSubmitScreening } from '../hooks/useScreening';
import { NotEligibleCard } from './NotEligibleCard';
import { SafetyQuestion } from './SafetyQuestion';

// The API asks four questions; the skeleton draws as many rows.
const QUESTION_SKELETONS = 4;

const CARD_CLASSES = 'rounded-lg border border-border bg-background p-6 md:p-8';

function QuestionsSkeleton() {
  return (
    <SkeletonGroup
      label={SAFETY_CHECK.loading}
      className={`${CARD_CLASSES} divide-y divide-border`}
    >
      {Array.from({ length: QUESTION_SKELETONS }, (_, index) => (
        <div
          key={index}
          className="flex flex-col gap-3 py-5 first:pt-0 last:pb-0 md:flex-row md:items-center md:justify-between"
        >
          <Skeleton className="h-6 w-72 max-w-full rounded-sm" />
          <Skeleton className="h-6 w-32 rounded-sm" />
        </div>
      ))}
    </SkeletonGroup>
  );
}

/**
 * `/enroll/check` "Before you start" (not designed): four yes/no safety questions the API asks
 * before a place can be held. A pass goes on to the start dates; any "yes" offers a consultation
 * first. Members only, like the rest of the sign-up.
 */
export function SafetyCheckScreen() {
  const router = useRouter();
  const account = useAccount();
  const isMember = Boolean(account.data);
  const screening = useScreening(isMember);
  const submit = useSubmitScreening();
  const [answers, setAnswers] = useState<Record<string, boolean>>({});
  const [isChanging, setIsChanging] = useState(false);
  const status = screening.data?.status;
  const questions = screening.data?.questions ?? [];
  const isComplete = questions.length > 0 && questions.every((q) => q.key in answers);

  useEffect(() => {
    if (account.isSuccess && !account.data) router.replace(SIGN_UP_FIRST);
  }, [account.isSuccess, account.data, router]);

  // A pass, just now or within the last 90 days, goes straight on to the start dates.
  useEffect(() => {
    if (status === 'passed') router.replace(ENROLL_ROUTES.cohort);
  }, [status, router]);

  function handleSubmit(event: FormEvent) {
    event.preventDefault();
    if (!isComplete) return;
    submit.mutate(answers, {
      onSuccess: () => {
        setIsChanging(false);
        setAnswers({});
      },
    });
  }

  function renderBody() {
    if (!isMember || screening.isPending || status === 'passed') return <QuestionsSkeleton />;
    if (screening.isError) {
      return (
        <Alert tone="error" title={SAFETY_CHECK.loadError}>
          <p>{SAFETY_CHECK.tryAgainHint}</p>
          <Button
            variant="secondary"
            size="sm"
            className="mt-3"
            onClick={() => void screening.refetch()}
          >
            Try again
          </Button>
        </Alert>
      );
    }
    if (status === 'not_eligible' && !isChanging) {
      return <NotEligibleCard onChangeAnswers={() => setIsChanging(true)} />;
    }
    return (
      <form onSubmit={handleSubmit} noValidate className="flex flex-col gap-6">
        <div className={`${CARD_CLASSES} divide-y divide-border`}>
          {questions.map((question) => (
            <SafetyQuestion
              key={question.key}
              questionKey={question.key}
              text={question.text}
              value={answers[question.key]}
              onChange={(value) => setAnswers((current) => ({ ...current, [question.key]: value }))}
            />
          ))}
        </div>
        {submit.isError && (
          <Alert tone="error" title={SAFETY_CHECK.submitError}>
            {SAFETY_CHECK.tryAgainHint}
          </Alert>
        )}
        <div className="flex justify-end">
          <Button
            type="submit"
            size="md"
            className="w-full gap-2 md:w-auto md:px-8"
            disabled={!isComplete}
            isLoading={submit.isPending}
            loadingLabel={SAFETY_CHECK.submitting}
          >
            {SAFETY_CHECK.submit}
            <ArrowRightIcon className="size-5" />
          </Button>
        </div>
      </form>
    );
  }

  return (
    <div className="px-6 pt-6 pb-16 md:px-8 md:pt-10">
      <div className="mx-auto max-w-180">
        <Link
          href={BACK_TO_OPTIONS}
          className="inline-flex items-center gap-2 rounded-md text-body-md font-semibold text-heading hover:underline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-focus"
        >
          <ArrowLeftIcon className="size-5" />
          Back to options
        </Link>
        <h1 className="mt-4 text-h2 text-heading md:text-tagline">{SAFETY_CHECK.title}</h1>
        <p className="mt-2 text-body-lg text-muted">{SAFETY_CHECK.intro}</p>
        <div className="mt-8">{renderBody()}</div>
      </div>
    </div>
  );
}
