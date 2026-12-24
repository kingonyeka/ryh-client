'use client';

import { useRouter, useSearchParams } from 'next/navigation';
import { useEffect, useRef, useState } from 'react';

import { Alert } from '@/components/ui/Alert';
import { Button } from '@/components/ui/Button';
import { Skeleton, SkeletonGroup } from '@/components/ui/Skeleton';
import { useAccount } from '@/hooks/useAccount';
import { FROM_PARAM, withFrom } from '@/lib/next-path';

import {
  BACK_TO_OPTIONS,
  enrollOrigin,
  ENROLL_ROUTES,
  SAFETY_CHECK,
  SAFETY_STEP_PARAM,
  safetyStepHref,
} from '../content';
import { useScreening, useSubmitScreening } from '../hooks/useScreening';
import { getPendingAnswers, setPendingAnswers } from '../pending-answers';
import {
  answersToSend,
  canOpen,
  RESULT_STEP,
  safetySteps,
  SEX_STEP,
  type SafetyAnswers,
  type Sex,
} from '../safety-steps';
import { SafetyIntro } from './SafetyIntro';
import { SafetyQuestion } from './SafetyQuestion';
import { SafetyPassed } from './SafetyResult';

const POINT_SKELETONS = 3;

function SafetySkeleton() {
  return (
    <div className="px-6 pt-6 pb-12 md:px-8 md:pt-16">
      <h1 className="sr-only">{SAFETY_CHECK.title}</h1>
      <SkeletonGroup
        label={SAFETY_CHECK.loading}
        className="mx-auto max-w-180 rounded-lg border border-border bg-background p-5 md:p-12"
      >
        <Skeleton className="h-8 w-32" />
        <Skeleton className="mt-4 h-20 w-full max-w-120" />
        <Skeleton className="mt-4 h-6 w-full max-w-100 rounded-sm" />
        {Array.from({ length: POINT_SKELETONS }, (_, index) => (
          <div key={index} className="mt-10 flex items-center gap-5">
            <Skeleton className="size-12" />
            <Skeleton className="h-10 flex-1" />
          </div>
        ))}
      </SkeletonGroup>
    </div>
  );
}

type FailedProps = { title: string; isRetrying: boolean; onRetry: () => void };

function Failed({ title, isRetrying, onRetry }: FailedProps) {
  return (
    <div className="mx-auto max-w-180 px-6 pt-6 pb-12 md:px-8 md:pt-16">
      <h1 className="sr-only">{SAFETY_CHECK.title}</h1>
      <Alert tone="error" title={title}>
        {SAFETY_CHECK.tryAgainHint}
        <Button
          variant="secondary"
          size="sm"
          className="mt-3 flex"
          isLoading={isRetrying}
          loadingLabel="Trying again…"
          onClick={onRetry}
        >
          Try again
        </Button>
      </Alert>
    </div>
  );
}

const forgetPending = { onSuccess: () => setPendingAnswers(null) };

/**
 * `/enroll/check` (SC2·01–08): one safety question at a time, before a place in the program can be
 * held. The question is in the URL, so the browser's Back works; the answers never are. Guests
 * answer first and sign up after (user, 2026-12-17); their answers are then sent for the member.
 * `?from=` is the page that opened the check: every step keeps it, so Back can return there.
 */
export function SafetyCheckScreen() {
  const router = useRouter();
  const searchParams = useSearchParams();
  const stepId = searchParams.get(SAFETY_STEP_PARAM);
  const from = enrollOrigin(searchParams.get(FROM_PARAM));
  const account = useAccount();
  const isMember = Boolean(account.data);
  const screening = useScreening(isMember);
  const submit = useSubmitScreening();
  const resend = useSubmitScreening();

  const [pending, setPending] = useState(getPendingAnswers);
  const [sex, setSex] = useState<Sex>();
  const [answers, setAnswers] = useState<SafetyAnswers>({});
  const [isAnswered, setIsAnswered] = useState(pending !== null);

  const status = screening.data?.status;
  const apiQuestions = screening.data?.questions;
  const steps = safetySteps(apiQuestions);

  // Back from signing up: what they answered as a guest now counts for their account.
  const toResend = isMember && status === 'missing' && submit.isIdle ? pending : null;
  const hasResent = useRef(false);
  const { mutate: sendAgain } = resend;
  useEffect(() => {
    if (!toResend || hasResent.current) return;
    hasResent.current = true;
    sendAgain(toResend.answers, forgetPending);
  }, [toResend, sendAgain]);

  // A pass from before goes straight on to the start dates; one just now gets its own screen.
  const hasPassedBefore = status === 'passed' && submit.isIdle;
  useEffect(() => {
    if (hasPassedBefore) router.replace(withFrom(ENROLL_ROUTES.cohort, from));
  }, [hasPassedBefore, router, from]);

  if (account.isLoadingError || screening.isLoadingError) {
    const failed = account.isLoadingError ? account : screening;
    return (
      <Failed
        title={SAFETY_CHECK.loadError}
        isRetrying={failed.isFetching}
        onRetry={() => void failed.refetch()}
      />
    );
  }
  if (toResend && resend.isError) {
    return (
      <Failed
        title={SAFETY_CHECK.submitError}
        isRetrying={false}
        onRetry={() => sendAgain(toResend.answers, forgetPending)}
      />
    );
  }
  if (account.isPending || (isMember && screening.isPending) || toResend || hasPassedBefore) {
    return <SafetySkeleton />;
  }

  const isGuest = !isMember;
  const lastStep = steps.at(-1);
  // Their answers are gone after a refresh: Back then leaves the check.
  const canReview = canOpen(steps, steps.length, sex, answers);
  const resultBack =
    canReview && lastStep ? safetyStepHref(lastStep.id, from) : (from ?? BACK_TO_OPTIONS);

  // Guests who come back to the check in the same tab see how it went.
  const showsResult = stepId === RESULT_STEP || (!stepId && isGuest && pending !== null);
  // Every answer goes on to the start dates: a "yes" is for Dr. Dieter to know (feedback round 5).
  if (showsResult && isAnswered) {
    return (
      <SafetyPassed
        sections={canReview ? steps.map(({ section }) => section) : []}
        isGuest={isGuest}
        backHref={resultBack}
        from={from}
      />
    );
  }

  const index = steps.findIndex(({ id }) => id === stepId);
  const step = steps[index];
  if (!step || !canOpen(steps, index, sex, answers))
    return <SafetyIntro isGuest={isGuest} from={from} />;

  const { key } = step;
  const answer = key === undefined ? undefined : answers[key];
  const yesNo = answer === undefined ? undefined : answer ? 'yes' : 'no';
  const previous = steps[index - 1];

  function handleChange(next: string) {
    if (submit.isError) submit.reset();
    if (key === undefined) setSex(next === 'male' ? 'male' : 'female');
    else setAnswers((current) => ({ ...current, [key]: next === 'yes' }));
  }

  function handleContinue() {
    const next = steps[index + 1];
    if (next) {
      router.push(safetyStepHref(next.id, from));
      return;
    }
    const sent = answersToSend(answers, apiQuestions);
    submit.mutate(sent, {
      onSuccess: () => {
        setIsAnswered(true);
        if (isGuest) {
          const kept = { answers: sent };
          setPendingAnswers(kept);
          setPending(kept);
        }
        router.push(safetyStepHref(RESULT_STEP, from));
      },
    });
  }

  return (
    <SafetyQuestion
      key={step.id}
      step={step}
      position={index + 1}
      total={steps.length}
      value={step.id === SEX_STEP ? sex : yesNo}
      onChange={handleChange}
      backHref={previous ? safetyStepHref(previous.id, from) : withFrom(ENROLL_ROUTES.check, from)}
      isSending={submit.isPending}
      hasFailed={submit.isError}
      onContinue={handleContinue}
    />
  );
}
