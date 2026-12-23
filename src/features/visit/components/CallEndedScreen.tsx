'use client';

import Link from 'next/link';
import { useSearchParams } from 'next/navigation';

import { ButtonLink } from '@/components/ui/ButtonLink';
import { ArrowRightIcon, MessageIcon, PhoneIcon, VideoIcon } from '@/components/ui/icons';
import { Skeleton, SkeletonGroup } from '@/components/ui/Skeleton';
import {
  BOOKING_NOT_FOUND,
  consultationHref,
  GoTo,
  NotFoundAlert,
  RateStarsCard,
  RetryAlert,
  useMemberBooking,
  visitHref,
} from '@/features/consultations';
import { newMessageHref } from '@/features/messages';
import { useRequireAccount } from '@/hooks/useRequireAccount';
import { getErrorCode } from '@/lib/api-client';
import { cn } from '@/lib/utils';

import { useVisitRoom } from '../hooks/useVisitRoom';
import { endedHref, MINUTES_PARAM } from '../links';
import { VisitFrame } from './VisitFrame';

const HOME_HREF = '/home';
const WHOLE_MINUTES = /^[1-9]\d{0,2}$/;

const NEXT_STEPS = [
  {
    title: 'Dr. Dieter writes your report',
    detail: 'AI drafts are checked and edited by your physician',
  },
  { title: 'Your report is ready', detail: 'A plain-language summary and your next steps' },
  { title: "We'll let you know", detail: 'By email, and on your dashboard' },
];

function EndedSkeleton() {
  return (
    <SkeletonGroup label="Loading your call" className="flex flex-col items-center">
      <Skeleton tone="page" className="size-18" />
      <Skeleton tone="page" className="mt-6 h-12 w-96 max-w-full" />
      <Skeleton tone="page" className="mt-4 h-5 w-72 max-w-full rounded-sm" />
      <Skeleton tone="page" className="mt-8 h-64 w-full rounded-lg" />
    </SkeletonGroup>
  );
}

/** P2·31 `/consultations/:id/ended`: what happens next; or the way back in, while it's still on. */
export function CallEndedScreen({ bookingId }: { bookingId: string }) {
  const searchParams = useSearchParams();
  const account = useRequireAccount(endedHref(bookingId));
  const isMember = Boolean(account.data);
  const booking = useMemberBooking(bookingId, isMember);
  const visit = useVisitRoom(bookingId, isMember);
  const param = searchParams.get(MINUTES_PARAM) ?? '';
  const minutes = WHOLE_MINUTES.test(param) ? param : undefined;

  function renderBody() {
    const failed = [account, booking, visit].find((query) => query.isLoadingError);
    if (failed) {
      const code = getErrorCode(failed.error);
      if (code === 'visit_not_booked') return <GoTo href={consultationHref(bookingId)} />;
      return (
        <>
          <h1 className="sr-only">Your call</h1>
          {code === BOOKING_NOT_FOUND ? (
            <NotFoundAlert />
          ) : (
            <RetryAlert
              title="We couldn't load your call"
              isRetrying={failed.isFetching}
              onRetry={() => void failed.refetch()}
            />
          )}
        </>
      );
    }
    if (!account.data || !visit.data) {
      return (
        <>
          <h1 className="sr-only">Your call</h1>
          <EndedSkeleton />
        </>
      );
    }

    const { state, clinician } = visit.data;
    const isStillOn = state === 'in_progress' || state === 'admitted';
    // Never joined, or waiting: this page isn't for them.
    if (!isStillOn && state !== 'completed') return <GoTo href={consultationHref(bookingId)} />;

    return (
      <div className="text-center">
        <span className="mx-auto flex size-18 items-center justify-center rounded-md bg-navy-100 text-heading">
          <PhoneIcon className="size-8" />
        </span>
        <h1 className="mt-6 text-h1-mobile text-heading md:text-tagline">
          {isStillOn ? 'You left the call' : `Call ended${minutes ? ` · ${minutes} min` : ''}`}
        </h1>
        <p className="mt-2 text-body-lg text-muted">
          {isStillOn
            ? `${clinician.name} hasn't ended the visit yet, so you can still go back in.`
            : `Thanks, ${account.data.firstName}. That was a great step.`}
        </p>
        {isStillOn && (
          <ButtonLink href={visitHref(bookingId)} className="mt-6 px-8">
            <VideoIcon className="size-5" />
            Rejoin the call
          </ButtonLink>
        )}

        <section
          aria-labelledby="what-next"
          className="mt-8 rounded-lg border border-border bg-background p-5 text-left md:p-7"
        >
          <h2 id="what-next" className="text-caption font-bold text-muted">
            What happens next
          </h2>
          <ol className="mt-5 flex flex-col gap-5">
            {NEXT_STEPS.map(({ title, detail }, index) => (
              <li key={title} className="flex gap-4">
                <span
                  aria-hidden="true"
                  className={cn(
                    'flex size-8 shrink-0 items-center justify-center rounded-full text-body-sm font-bold',
                    index === 0 ? 'bg-navy-900 text-on-brand' : 'bg-navy-100 text-heading',
                  )}
                >
                  {index + 1}
                </span>
                <div>
                  <h3 className="text-body-lg font-bold text-heading">{title}</h3>
                  <p className="text-body text-muted">{detail}</p>
                </div>
              </li>
            ))}
          </ol>
        </section>

        {!isStillOn && (
          <RateStarsCard
            bookingId={bookingId}
            title="How was your call?"
            detail="One tap. It helps us improve."
            className="mt-6"
          />
        )}
        <ButtonLink
          href={HOME_HREF}
          variant={isStillOn ? 'secondary' : 'primary'}
          className="mt-8 px-8"
        >
          Go to my dashboard
          <ArrowRightIcon className="size-5" />
        </ButtonLink>
        <p className="mt-5">
          <Link
            href={newMessageHref('consultation')}
            className="inline-flex items-center gap-2 rounded-sm text-body font-semibold text-heading hover:underline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-focus"
          >
            <MessageIcon className="size-5" />
            Questions you didn&apos;t get to ask?
          </Link>
        </p>
      </div>
    );
  }

  return (
    <VisitFrame title={booking.data?.visitType.name} className="max-w-180">
      {renderBody()}
    </VisitFrame>
  );
}
