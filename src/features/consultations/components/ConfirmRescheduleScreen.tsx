'use client';

import { useRouter, useSearchParams } from 'next/navigation';

import { Alert } from '@/components/ui/Alert';
import { Button } from '@/components/ui/Button';
import { ButtonLink } from '@/components/ui/ButtonLink';
import {
  ArrowLeftIcon,
  ArrowRightIcon,
  BellIcon,
  ChevronDownIcon,
  VideoIcon,
  WalletIcon,
} from '@/components/ui/icons';
import { Skeleton, SkeletonGroup } from '@/components/ui/Skeleton';
import { SLOT_TAKEN, suggestionsFrom } from '@/features/booking';
import { getErrorCode } from '@/lib/api-client';

import {
  CLOSED_BY_ERROR,
  confirmHref,
  formatWhen,
  readTime,
  readZone,
  rescheduledHref,
  rescheduleHref,
  rescheduleState,
  STARTS_AT_PARAM,
} from '../change-visit';
import { useRescheduleBooking } from '../hooks/useChangeBooking';
import { useKeptWhile } from '../hooks/useKeptWhile';
import type { MemberBooking } from '../schemas';
import { ChangeClosed, closedTitle } from './ChangeClosed';
import { ChangePage, GoTo } from './ChangePage';
import { FreeChangeNote, QuietChip } from './ChangeParts';

const TITLE = 'Confirm your new time';

const TIME_ERRORS: Partial<Record<string, string>> = {
  slot_too_soon: 'That time is too soon to book. Go back and pick a later one.',
  slot_too_far: 'That time is too far ahead. Go back and pick an earlier one.',
  slot_unavailable: "Dr. Dieter isn't working then any more. Go back and pick another time.",
  visit_type_unavailable: "This consultation can't be moved right now. Please contact us.",
  bookings_paused: "Dr. Dieter isn't taking bookings right now. Please try again later.",
};

function ConfirmSkeleton() {
  return (
    <SkeletonGroup label="Loading your consultation">
      <Skeleton tone="page" className="h-4 w-44 rounded-sm" />
      <Skeleton tone="page" className="mt-2 h-10 w-80 max-w-full" />
      <Skeleton tone="page" className="mt-3 h-5 w-64 max-w-full rounded-sm" />
      <div className="mt-6 flex flex-col gap-5 rounded-lg border border-border bg-background p-5 md:p-8">
        <Skeleton className="h-20" />
        <Skeleton className="h-26" />
        <Skeleton className="h-13" />
        <Skeleton className="h-18" />
      </div>
    </SkeletonGroup>
  );
}

type ConfirmProps = { booking: MemberBooking; now: Date; startsAt: string; timeZone?: string };

function Confirm({ booking: current, now, startsAt, timeZone }: ConfirmProps) {
  const router = useRouter();
  const { id } = current;
  const move = useRescheduleBooking(id, {
    onMoved: () => router.push(rescheduledHref(id, { was: booking.startsAt, zone: timeZone })),
    onRefused: (error, taken) => {
      if (getErrorCode(error) !== SLOT_TAKEN) return;
      // P2·49: back to the times, with the next free one picked.
      const next = suggestionsFrom(error)[0]?.startsAt;
      router.replace(rescheduleHref(id, { taken, startsAt: next, zone: timeZone }));
    },
  });

  // Moved: the cache already has the new time; this page keeps "From" as it was until it's gone.
  const booking = useKeptWhile(current, move.isPending || move.isSuccess);
  const { visitType, clinician, orderId } = booking;
  const errorCode = getErrorCode(move.error) ?? '';
  // Already at that time (an old link): back to the times. Not while it's being moved there.
  if (!move.isPending && !move.isSuccess && Date.parse(startsAt) === Date.parse(booking.startsAt)) {
    return <GoTo href={rescheduleHref(id)} />;
  }
  const refusedAs = CLOSED_BY_ERROR[errorCode];
  const state = refusedAs ?? rescheduleState(booking, now);
  // Busy until the next page shows, also when a lost time sends them back to pick another.
  const isLeaving = move.isSuccess || errorCode === SLOT_TAKEN;

  if (state !== 'open' && !move.isPending && !isLeaving) {
    return (
      <>
        <h1 className="text-h2 text-heading md:text-h1">{closedTitle(state, booking)}</h1>
        <div className="mt-6 flex flex-col gap-5 rounded-lg border border-border bg-background p-5 md:p-8">
          <ChangeClosed booking={booking} now={now} state={state} />
        </div>
      </>
    );
  }

  return (
    <>
      <p className="text-caption font-bold text-muted">{visitType.shortName} · Reschedule</p>
      <h1 className="mt-1 text-h2 text-heading md:text-h1">{TITLE}</h1>
      <p className="mt-1 text-body-lg text-muted">Check the change below, then confirm.</p>

      <div className="mt-6 flex flex-col gap-5 rounded-lg border border-border bg-background p-5 md:p-8">
        <div className="flex flex-col gap-3">
          <div className="flex flex-col gap-x-6 gap-y-1 rounded-md bg-slate-100 px-6 py-5 md:flex-row md:items-center">
            <p className="text-caption font-bold text-muted md:w-12">From</p>
            <div className="min-w-0 flex-1">
              <p className="text-body-lg font-bold text-muted">
                {formatWhen(booking.startsAt, timeZone)}
              </p>
              <p className="text-caption text-muted">Released when you confirm</p>
            </div>
            <QuietChip className="hidden bg-background md:block">Current</QuietChip>
          </div>
          <div className="relative flex flex-col gap-x-6 gap-y-1 rounded-md bg-navy-900 px-6 py-5 text-on-brand md:flex-row md:items-center">
            {/* Over the gap between the two; the narrowest phones have no room beside the text. */}
            <span
              aria-hidden="true"
              className="absolute -top-1.5 right-6 hidden size-10 -translate-y-1/2 items-center justify-center rounded-full bg-background text-heading shadow-low min-[24rem]:flex md:right-1/2 md:translate-x-1/2"
            >
              <ChevronDownIcon className="size-5" />
            </span>
            <p className="text-caption font-bold text-on-brand-muted md:w-12">To</p>
            <div className="min-w-0 flex-1">
              <p className="text-h3">{formatWhen(startsAt, timeZone)}</p>
              <p className="mt-2 flex items-center gap-2 text-body">
                <VideoIcon className="size-4 shrink-0" />
                Video · {visitType.minutes} min · {clinician.name}
              </p>
            </div>
            <span className="hidden rounded-md bg-primary px-2 py-1 text-caption font-semibold text-on-primary md:block">
              New
            </span>
          </div>
        </div>

        <p className="flex items-center gap-3 rounded-md bg-success-25 px-5 py-4 text-body text-heading">
          <WalletIcon className="size-5 shrink-0 text-success-500" />
          <span>
            <strong className="font-bold">No charge.</strong>{' '}
            {orderId ? 'What you paid covers the new time.' : 'Moving your visit is free.'}
          </span>
        </p>

        <div className="flex items-center gap-3 rounded-md bg-slate-100 px-5 py-4">
          <BellIcon className="size-5 shrink-0 text-heading" />
          <div>
            <p className="text-body font-bold text-heading">
              {clinician.name} and the care team are notified
            </p>
            <p className="text-caption text-muted">
              You&apos;ll also get the updated details by email.
            </p>
          </div>
        </div>

        {move.isError && !isLeaving && (
          <Alert tone="error" title="We couldn't move your visit">
            {TIME_ERRORS[errorCode] ??
              'Your current time is still booked. Please check your connection and try again.'}
          </Alert>
        )}

        <div className="flex flex-col-reverse gap-4 border-t border-border pt-6 md:flex-row md:justify-between">
          <ButtonLink
            href={rescheduleHref(id, { startsAt, zone: timeZone })}
            variant="secondary"
            className="px-8"
          >
            <ArrowLeftIcon className="size-5" />
            Back
          </ButtonLink>
          <Button
            className="px-8"
            isLoading={move.isPending || isLeaving}
            loadingLabel="Moving your visit…"
            onClick={() => move.mutate(startsAt)}
          >
            Confirm new time
            <ArrowRightIcon className="size-5" />
          </Button>
        </div>
      </div>
      <FreeChangeNote booking={booking} className="mt-6 justify-center" />
    </>
  );
}

/** RS·02 `/consultations/:id/reschedule/confirm?startsAt=`: the old time and the new one. */
export function ConfirmRescheduleScreen({ bookingId }: { bookingId: string }) {
  const searchParams = useSearchParams();
  const startsAt = readTime(searchParams, STARTS_AT_PARAM);
  const timeZone = readZone(searchParams);

  return (
    <ChangePage
      bookingId={bookingId}
      returnTo={confirmHref(bookingId, { startsAt, zone: timeZone })}
      title={TITLE}
      skeleton={<ConfirmSkeleton />}
      className="max-w-160 lg:pt-12"
    >
      {({ booking, now }) =>
        startsAt ? (
          <Confirm booking={booking} now={now} startsAt={startsAt} timeZone={timeZone} />
        ) : (
          <GoTo href={rescheduleHref(bookingId)} />
        )
      }
    </ChangePage>
  );
}
