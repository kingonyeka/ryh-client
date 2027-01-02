'use client';

import { useRouter, useSearchParams } from 'next/navigation';
import { useState } from 'react';

import { Button } from '@/components/ui/Button';
import { ButtonLink } from '@/components/ui/ButtonLink';
import {
  ArrowLeftIcon,
  ArrowRightIcon,
  CalendarIcon,
  ShieldIcon,
  XCircleIcon,
} from '@/components/ui/icons';
import { SelectField } from '@/components/ui/SelectField';
import { Skeleton, SkeletonGroup } from '@/components/ui/Skeleton';
import {
  addDays,
  DEFAULT_TIME_ZONE,
  SlotTakenBanner,
  TimeCard,
  timeZoneOptions,
  zoneHint,
  todayIn,
  useAvailability,
} from '@/features/booking';
import { useViewerTimeZone } from '@/hooks/useViewerTimeZone';

import {
  confirmHref,
  formatWhen,
  readTime,
  readZone,
  rescheduleHref,
  rescheduleState,
  slotTypeOf,
  STARTS_AT_PARAM,
  TAKEN_PARAM,
} from '../change-visit';
import type { MemberBooking } from '../schemas';
import { consultationHref } from '../visit-state';
import { CancelAction } from './ChangeActions';
import { ChangeClosed, closedTitle } from './ChangeClosed';
import { ChangePage } from './ChangePage';
import { CurrentBooking, FreeChangeNote, MoveRules, QuietChip } from './ChangeParts';

const TITLE = 'Pick a new time';
const DAYS_PER_WEEK = 7;

/** The Monday of a day's week (both YYYY-MM-DD). */
function mondayOf(day: string) {
  const sinceMonday =
    (new Date(`${day}T00:00:00Z`).getUTCDay() + DAYS_PER_WEEK - 1) % DAYS_PER_WEEK;
  return addDays(day, -sinceMonday);
}

function PickSkeleton() {
  return (
    <SkeletonGroup label="Loading your consultation">
      <Skeleton tone="page" className="h-4 w-44 rounded-sm" />
      <Skeleton tone="page" className="mt-2 h-10 w-72 max-w-full" />
      <Skeleton tone="page" className="mt-3 h-5 w-64 max-w-full rounded-sm" />
      <div className="mt-6 rounded-lg border border-border bg-background p-5 md:p-8">
        <Skeleton className="h-17" />
        <Skeleton className="mt-6 h-9 w-48" />
        <Skeleton className="mt-3 h-20" />
        <div className="mt-6 grid grid-cols-2 gap-3 md:grid-cols-4">
          {Array.from({ length: 8 }, (_, index) => (
            <Skeleton key={index} className="h-12" />
          ))}
        </div>
      </div>
    </SkeletonGroup>
  );
}

function PickTime({ booking, now }: { booking: MemberBooking; now: Date }) {
  const router = useRouter();
  const searchParams = useSearchParams();
  const viewerZone = useViewerTimeZone();
  const [chosenZone, setChosenZone] = useState(() => readZone(searchParams));
  const [picked, setPicked] = useState(() => readTime(searchParams, STARTS_AT_PARAM));
  const [takenAt, setTakenAt] = useState(() => readTime(searchParams, TAKEN_PARAM));
  const [weekFrom, setWeekFrom] = useState<string>();

  const timeZone = chosenZone ?? viewerZone ?? DEFAULT_TIME_ZONE;
  const today = todayIn(timeZone, now);
  // As drawn: the week of the visit (or of the time picked), never before today.
  const visitWeek = mondayOf(todayIn(timeZone, new Date(picked ?? booking.startsAt)));
  const from = weekFrom ?? (visitWeek > today ? visitWeek : today);
  const availability = useAvailability(slotTypeOf(booking), from, timeZone);

  const { id, visitType, clinician, startsAt, visit } = booking;
  const zone = chosenZone === viewerZone ? undefined : chosenZone;

  function keepInUrl(next: { startsAt?: string; zone?: string }) {
    router.replace(rescheduleHref(id, next), { scroll: false });
  }

  function pick(next: string) {
    // Stay on this week: without it, the week would follow the time picked.
    setWeekFrom(from);
    setPicked(next);
    setTakenAt(undefined);
    keepInUrl({ startsAt: next, zone });
  }

  function changeZone(next: string) {
    setChosenZone(next);
    setWeekFrom(undefined);
    keepInUrl({ startsAt: picked, zone: next === viewerZone ? undefined : next });
  }

  return (
    <>
      {takenAt && (
        <div className="mb-6">
          <SlotTakenBanner onDismiss={() => setTakenAt(undefined)} />
        </div>
      )}
      <div className="flex flex-col gap-4 md:flex-row md:items-end md:justify-between">
        <div>
          <p className="text-caption font-bold text-muted">{visitType.shortName} · Reschedule</p>
          <h1 className="mt-1 text-h2 text-heading md:text-h1">{TITLE}</h1>
          <p className="mt-1 text-body-lg text-muted">
            {visitType.minutes}-min video call with {clinician.name}
          </p>
          {booking.visit && (
            <MoveRules
              booking={booking}
              changeBy={booking.visit.changeBy}
              timeZone={timeZone}
              className="mt-3"
            />
          )}
        </div>
        <SelectField
          label="Time zone"
          labelClassName="sr-only"
          className="md:w-80"
          hint={zoneHint(timeZone)}
          options={timeZoneOptions(viewerZone)}
          value={timeZone}
          onChange={(event) => changeZone(event.target.value)}
        />
      </div>

      <div className="mt-6 rounded-lg border border-border bg-background p-5 md:p-8">
        <CurrentBooking startsAt={startsAt} timeZone={timeZone}>
          <QuietChip>Video · {visitType.minutes} min</QuietChip>
        </CurrentBooking>
        <div className="mt-6">
          <TimeCard
            availability={availability}
            today={today}
            onWeekChange={setWeekFrom}
            bookedAt={startsAt}
            heldAt={picked}
            lostAt={takenAt}
            // After a clash the next free time is picked for them (P2·49).
            suggested={takenAt && picked ? [picked] : []}
            focusDate={picked && todayIn(timeZone, new Date(picked))}
            onPick={pick}
          />
        </div>

        <div role="status">
          {picked && (
            <div className="mt-6 flex flex-col items-start gap-4 rounded-md bg-success-25 px-5 py-4 md:flex-row md:items-center">
              <span className="flex size-11 shrink-0 items-center justify-center rounded-md bg-background text-success-500">
                <CalendarIcon className="size-5" />
              </span>
              <div className="min-w-0 flex-1">
                <p className="text-body-lg font-bold text-heading">
                  {formatWhen(picked, timeZone)}
                </p>
                <p className="text-body text-muted">
                  {visit?.rebookRequested
                    ? 'Confirm it on the next step.'
                    : 'Your current time stays booked until you confirm.'}
                </p>
              </div>
              <p className="inline-flex h-8 shrink-0 items-center gap-2 rounded-md bg-background px-3 text-body-sm font-bold text-heading">
                <ShieldIcon className="size-4 text-success-500" />
                Free to change
              </p>
            </div>
          )}
        </div>

        <div className="mt-6 flex flex-col gap-4 border-t border-border pt-5 md:flex-row md:items-center md:justify-between">
          <ButtonLink
            href={consultationHref(id)}
            variant="secondary"
            className="order-last px-8 md:order-none"
          >
            <ArrowLeftIcon className="size-5" />
            Back
          </ButtonLink>
          <FreeChangeNote booking={booking} className="md:text-body" />
          {picked ? (
            <ButtonLink href={confirmHref(id, { startsAt: picked, zone })} className="px-8">
              Continue
              <ArrowRightIcon className="size-5" />
            </ButtonLink>
          ) : (
            <Button disabled className="px-8">
              Continue
              <ArrowRightIcon className="size-5" />
            </Button>
          )}
        </div>
      </div>
      <div className="mt-4 flex justify-center">
        <CancelAction booking={booking} now={now}>
          <XCircleIcon className="size-5" />
          Cancel this visit instead
        </CancelAction>
      </div>
    </>
  );
}

/** RS·01 `/consultations/:id/reschedule`: the API's emails link here too. */
export function RescheduleScreen({ bookingId }: { bookingId: string }) {
  return (
    <ChangePage
      bookingId={bookingId}
      returnTo={rescheduleHref(bookingId)}
      title={TITLE}
      skeleton={<PickSkeleton />}
      className="max-w-220"
    >
      {({ booking, now }) => {
        const state = rescheduleState(booking, now);
        if (state === 'open') return <PickTime booking={booking} now={now} />;
        return (
          <div className="mx-auto max-w-160">
            <p className="text-caption font-bold text-muted">
              {booking.visitType.shortName} · Reschedule
            </p>
            <h1 className="mt-1 text-h2 text-heading md:text-h1">{closedTitle(state, booking)}</h1>
            <div className="mt-6 flex flex-col gap-5 rounded-lg border border-border bg-background p-5 md:p-8">
              <ChangeClosed booking={booking} now={now} state={state} />
            </div>
          </div>
        );
      }}
    </ChangePage>
  );
}
