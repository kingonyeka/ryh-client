'use client';

import { useMutation, useQuery } from '@tanstack/react-query';
import Link from 'next/link';
import { useSearchParams } from 'next/navigation';

import { Alert } from '@/components/ui/Alert';
import { Button } from '@/components/ui/Button';
import { ButtonLink } from '@/components/ui/ButtonLink';
import { CheckCircleIcon } from '@/components/ui/icons';
import { Skeleton, SkeletonGroup } from '@/components/ui/Skeleton';
import { createFeed, useCalendarSync } from '@/features/calendar-sync';
import { formatPrice, getOrder, PaymentFrame } from '@/features/checkout';
import { useAccount } from '@/hooks/useAccount';
import { retryTemporary } from '@/lib/retry';
import { cn } from '@/lib/utils';

import { DASHBOARD_HREF } from '../content';
import { formatStartDate } from '../format';
import { useCohorts } from '../hooks/useEnrollment';
import { NextSteps } from './NextSteps';

// The summary rows (program, start, sessions, paid) while the order loads.
const ENROLLED_ROWS = ['w-40', 'w-32', 'w-44', 'w-36'] as const;

const CALENDARS = [
  { label: 'Google Calendar', key: 'googleUrl' },
  { label: 'Outlook', key: 'outlookUrl' },
  { label: 'Apple Calendar', key: 'webcalUrl' },
] as const;

/** S6 `/enroll/confirmed?order=`: the place is confirmed; what happens next. */
export function EnrolledScreen() {
  const orderId = useSearchParams().get('order') ?? undefined;
  const account = useAccount();
  const order = useQuery({
    queryKey: ['order', orderId],
    queryFn: () => getOrder(orderId ?? ''),
    enabled: Boolean(orderId),
    retry: retryTemporary,
  });
  const cohortId = order.data?.lines
    .map((line) => line.metadata?.cohortId)
    .find((id): id is string => typeof id === 'string');
  const cohorts = useCohorts(Boolean(cohortId));
  const cohort = cohorts.data?.find((item) => item.id === cohortId);
  const calendar = useMutation({ mutationFn: createFeed });
  // Watched once the links are out, so it says "synced" as soon as their calendar reads it.
  const sync = useCalendarSync('program', { isWatching: Boolean(calendar.data) });
  const isSynced = sync.status === 'synced';

  if (!orderId || order.isLoadingError) {
    return (
      <PaymentFrame>
        <h1 className="text-h2 text-heading">You&apos;re in</h1>
        <Alert tone="info" title="Your confirmation is on its way">
          We email your receipt and start date as soon as your place is confirmed. Your{' '}
          <Link href={DASHBOARD_HREF} className="font-bold underline">
            dashboard
          </Link>{' '}
          has everything too.
        </Alert>
      </PaymentFrame>
    );
  }
  if (order.isPending || account.isPending) {
    return (
      <PaymentFrame>
        <SkeletonGroup label="Loading your place" className="flex flex-col gap-6">
          <Skeleton className="size-16 rounded-lg" />
          <div>
            <Skeleton className="h-8 w-56 md:h-10" />
            <Skeleton className="mt-3 h-5 w-4/5 rounded-sm" />
          </div>
          <div className="flex flex-col gap-4 rounded-md bg-slate-100 px-5 py-5">
            {ENROLLED_ROWS.map((width) => (
              <div key={width} className="flex justify-between gap-4">
                <Skeleton className="h-4 w-24 rounded-sm bg-background" />
                <Skeleton className={cn('h-4 rounded-sm bg-background', width)} />
              </div>
            ))}
          </div>
          <div className="flex flex-col gap-3 md:flex-row">
            <Skeleton className="h-12 md:flex-1" />
            <Skeleton className="h-12 md:flex-1" />
          </div>
        </SkeletonGroup>
      </PaymentFrame>
    );
  }

  const paid = order.data;
  const count = paid.installmentCount ?? 1;
  const programName = paid.lines[0]?.name ?? '12-Week Metabolic Reset';
  const firstPayment = formatPrice(paid.amountPaid ?? paid.total, paid.currency);
  const rows = [
    ['Program', programName],
    ...(cohort
      ? [
          ['Starts', formatStartDate(cohort.startsOn)],
          ['Live sessions', cohort.schedule ?? `${cohort.classCount} weekly sessions`],
        ]
      : []),
    [
      'Paid',
      count > 1
        ? `${firstPayment} · payment 1 of ${count}`
        : `${formatPrice(paid.total, paid.currency)} paid in full`,
    ],
  ];
  const firstName = account.data?.firstName;

  return (
    <PaymentFrame>
      <span className="flex size-16 items-center justify-center rounded-lg bg-success-50 text-success-800">
        <CheckCircleIcon className="size-7" />
      </span>
      <div>
        <h1 className="text-h2 text-heading md:text-tagline">
          You&apos;re in{firstName ? `, ${firstName}` : ''}!
        </h1>
        <p className="mt-2 text-body-md text-muted">
          Your place{cohort ? ` in the ${cohort.name.split(' ')[0]} cohort` : ''} is confirmed.
          {account.data && ` We've emailed your receipt to ${account.data.email}.`}
        </p>
      </div>
      <dl className="rounded-md bg-slate-100 px-5 py-3 text-body-compact">
        {rows.map(([label, value]) => (
          <div key={label} className="flex justify-between gap-4 py-2">
            <dt className="text-muted">{label}</dt>
            <dd className="text-right font-semibold text-heading">{value}</dd>
          </div>
        ))}
      </dl>
      <NextSteps cohort={cohort} isCalendarSynced={isSynced} />
      {calendar.isError && (
        <Alert tone="error" title="We couldn't make your calendar link">
          Please try again in a moment.
        </Alert>
      )}
      <div className="flex flex-col gap-3 md:flex-row">
        <ButtonLink href={DASHBOARD_HREF} size="md" className="md:flex-1">
          Go to my dashboard
        </ButtonLink>
        {sync.status === 'checking' && (
          <SkeletonGroup label="Checking your calendar" className="flex md:flex-1">
            <Skeleton className="h-12 w-full" />
          </SkeletonGroup>
        )}
        {sync.status === 'not-synced' && !calendar.data && (
          <Button
            variant="secondary"
            size="md"
            className="md:flex-1"
            isLoading={calendar.isPending}
            loadingLabel="Making your calendar link…"
            onClick={() => calendar.mutate()}
          >
            Add to calendar
          </Button>
        )}
      </div>
      {calendar.data && isSynced && (
        <Alert tone="success" title="Your calendar is synced">
          Every session is in it, and it updates by itself.
        </Alert>
      )}
      {calendar.data && !isSynced && (
        <section aria-label="Add to calendar" className="flex flex-col gap-3">
          <p className="text-body-compact font-semibold text-heading">
            Add every session to your calendar:
          </p>
          <div className="flex flex-col gap-3 md:flex-row">
            {CALENDARS.map(({ label, key }) => (
              <ButtonLink
                key={key}
                href={calendar.data[key]}
                target="_blank"
                rel="noopener noreferrer"
                variant="secondary"
                size="sm"
                className="md:flex-1"
              >
                {label}
                <span className="sr-only"> (opens in a new tab)</span>
              </ButtonLink>
            ))}
          </div>
          <p className="text-caption text-muted">
            Added it? This says so once your calendar first reads it, usually within a few minutes.
          </p>
        </section>
      )}{' '}
    </PaymentFrame>
  );
}
