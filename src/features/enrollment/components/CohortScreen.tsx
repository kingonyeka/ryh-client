'use client';

import { useMutation, useQueryClient } from '@tanstack/react-query';
import Link from 'next/link';
import { useRouter } from 'next/navigation';
import { useEffect, useState } from 'react';

import { Alert } from '@/components/ui/Alert';
import { Button } from '@/components/ui/Button';
import { ArrowLeftIcon, CheckCircleIcon } from '@/components/ui/icons';
import { Skeleton, SkeletonGroup } from '@/components/ui/Skeleton';
import { useAccount } from '@/hooks/useAccount';

import { holdPlace } from '../api';
import { BACK_TO_OPTIONS, ENROLL_ROUTES, INCLUDED, SIGN_UP_FIRST } from '../content';
import { holdErrorMessage } from '../hold-errors';
import { useProgram } from '../hooks/useProgram';
import {
  COACHING_ME_QUERY_KEY,
  COHORTS_QUERY_KEY,
  useCoachingMe,
  useCohorts,
  useProgramQuote,
} from '../hooks/useEnrollment';
import { CohortChoice, isPickable } from './CohortChoice';
import { PLANS, PlanChoice, savingOf, type Plan } from './PlanChoice';
import { ProgramSelection } from './ProgramSelection';
import { WaitlistCard } from './WaitlistCard';

// Start dates shown while the list loads (usually two or three are open).
const COHORT_SKELETONS = 2;

/** S3 `/enroll/cohort`: pick a start date and how to pay, then hold the place. Members only. */
export function CohortScreen() {
  const router = useRouter();
  const queryClient = useQueryClient();
  const account = useAccount();
  const isMember = Boolean(account.data);
  const program = useProgram();
  const cohorts = useCohorts(isMember);
  const me = useCoachingMe({ isEnabled: isMember });
  const full = useProgramQuote(PLANS.full);
  const monthly = useProgramQuote(PLANS.monthly);
  const [chosenId, setChosenId] = useState<string>();
  const [plan, setPlan] = useState<Plan>(PLANS.full);

  // The program needs an account: sign up (or log in) first, then come back here.
  useEffect(() => {
    if (account.isSuccess && !account.data) router.replace(SIGN_UP_FIRST);
  }, [account.isSuccess, account.data, router]);

  const pickable = cohorts.data?.filter(isPickable) ?? [];
  const selectedId = chosenId ?? pickable[0]?.id;
  const selected = cohorts.data?.find((cohort) => cohort.id === selectedId);
  const quote = plan === PLANS.full ? full.quote.data : monthly.quote.data;

  const hold = useMutation({
    mutationFn: holdPlace,
    onSuccess: (held) => {
      void queryClient.invalidateQueries({ queryKey: COACHING_ME_QUERY_KEY });
      router.push(`${ENROLL_ROUTES.payment}?hold=${held.holdId}&plan=${plan}`);
    },
    // A full or closed date changes the list: show the latest places.
    onError: () => void queryClient.invalidateQueries({ queryKey: COHORTS_QUERY_KEY }),
  });

  function renderDates() {
    if (cohorts.isPending || !isMember) {
      return (
        <SkeletonGroup label="Loading start dates" className="flex flex-col gap-3">
          {Array.from({ length: COHORT_SKELETONS }, (_, index) => (
            <div
              key={index}
              className="flex items-center gap-4 rounded-lg border border-border bg-background p-5"
            >
              <Skeleton className="size-6 shrink-0 rounded-full" />
              <div className="flex-1">
                <Skeleton className="h-5 w-48 max-w-full rounded-sm" />
                <Skeleton className="mt-2 h-4 w-64 max-w-full rounded-sm" />
              </div>
              <Skeleton className="hidden h-6 w-24 rounded-full sm:block" />
            </div>
          ))}
        </SkeletonGroup>
      );
    }
    if (cohorts.isError) {
      return (
        <Alert tone="error" title="We couldn't load the start dates">
          <p>Please check your connection and try again.</p>
          <Button
            variant="secondary"
            size="sm"
            className="mt-3"
            onClick={() => void cohorts.refetch()}
          >
            Try again
          </Button>
        </Alert>
      );
    }
    if (pickable.length === 0) {
      return (
        <WaitlistCard
          signupsOpenAt={program.data?.nextSignupsOpenAt}
          isOnWaitlist={me.data?.onWaitlist ?? false}
        />
      );
    }
    return <CohortChoice cohorts={cohorts.data} selectedId={selectedId} onSelect={setChosenId} />;
  }

  return (
    <div className="px-6 pt-6 pb-16 md:px-8 md:pt-10">
      <div className="mx-auto max-w-280">
        <Link
          href={BACK_TO_OPTIONS}
          className="inline-flex items-center gap-2 rounded-md text-body-md font-semibold text-heading hover:underline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-focus"
        >
          <ArrowLeftIcon className="size-5" />
          Back to options
        </Link>
        <h1 className="mt-4 text-h2 text-heading md:text-tagline">
          Join the {program.data?.title ?? '12-Week Metabolic Reset'}
        </h1>
        <p className="mt-2 text-body-lg text-muted">
          Pick a start date and how you&apos;d like to pay.
          {selected && ` Each cohort has ${selected.capacity} places.`}
        </p>

        <div className="mt-8 grid items-start gap-6 lg:grid-cols-[1fr_23.5rem]">
          <div className="flex min-w-0 flex-col gap-8">
            {renderDates()}
            {hold.isError && (
              <Alert tone="error" title="Your place wasn't held">
                {holdErrorMessage(hold.error)}
              </Alert>
            )}
            <PlanChoice
              plan={plan}
              onSelect={setPlan}
              full={full.quote.data}
              monthly={monthly.quote.data}
            />
            <section className="rounded-lg border border-border bg-background p-6">
              <h2 className="text-eyebrow tracking-wide text-muted uppercase">
                What&apos;s included
              </h2>
              <ul className="mt-4 flex flex-col gap-3">
                {INCLUDED.map((item) => (
                  <li key={item} className="flex items-center gap-3 text-body-md text-heading">
                    <CheckCircleIcon className="size-5 shrink-0 text-success-500" />
                    {item}
                  </li>
                ))}
              </ul>
            </section>
          </div>
          <ProgramSelection
            title={full.product?.name ?? '12-Week Metabolic Reset'}
            cohort={selected && isPickable(selected) ? selected : undefined}
            plan={plan}
            quote={quote}
            saving={savingOf(full.quote.data, monthly.quote.data)}
            canContinue={Boolean(selected && isPickable(selected) && quote)}
            isHolding={hold.isPending || hold.isSuccess}
            onContinue={() => selectedId && hold.mutate(selectedId)}
          />
        </div>
      </div>
    </div>
  );
}
