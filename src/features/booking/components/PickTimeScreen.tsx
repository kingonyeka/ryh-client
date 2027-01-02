'use client';

import { useQueryClient } from '@tanstack/react-query';
import { useRouter, useSearchParams } from 'next/navigation';
import { useState } from 'react';

import { Alert } from '@/components/ui/Alert';
import { Button } from '@/components/ui/Button';
import { ButtonLink } from '@/components/ui/ButtonLink';
import { ArrowLeftIcon, ArrowRightIcon, CalendarIcon } from '@/components/ui/icons';
import { SelectField } from '@/components/ui/SelectField';
import { ORIGIN_PARAM, PROFILE_ORIGIN } from '@/features/checkout';
import { getErrorCode } from '@/lib/api-client';

import { releaseHold } from '../api';
import { useConsultationTypes } from '../hooks/useConsultationTypes';
import { useHoldSeconds } from '@/hooks/useHoldSeconds';
import { useViewerTimeZone } from '@/hooks/useViewerTimeZone';
import { SLOT_TAKEN, suggestionsFrom, useHoldTime } from '../hooks/useHoldTime';
import { useAvailability, useBooking } from '../hooks/useBookingData';
import { BOOKING_PARAM, BOOKING_ROUTES, TYPE_PARAM, bookingStepHref } from '../links';
import { VISIT_TYPES, type SuggestedTime, type VisitType } from '../schemas';
import { DEFAULT_TIME_ZONE, timeZoneOptions, todayIn, zoneHint } from '../time';

import { HoldBanner, HoldExpiredBanner, SlotTakenBanner } from './HoldBanners';
import { TimeCard } from './TimeCard';

const SLOT_ERRORS: Record<string, string> = {
  slot_too_soon: 'That time is too soon to book. Please pick a later one.',
  slot_too_far: 'That time is too far ahead. Please pick an earlier one.',
  slot_unavailable: "Dr. Dieter isn't working then.",
  visit_type_unavailable: "This consultation can't be booked right now.",
  bookings_paused: 'Bookings are paused right now. Please try again later.',
};

function isVisitType(value: string | null): value is VisitType {
  return (VISIT_TYPES as readonly (string | null)[]).includes(value);
}

/** 11 / 49: pick a day and time; picking holds it for 10 minutes. */
export function PickTimeScreen() {
  const router = useRouter();
  const searchParams = useSearchParams();
  const queryClient = useQueryClient();
  const requestedType = searchParams.get(TYPE_PARAM);
  const visitType: VisitType = isVisitType(requestedType) ? requestedType : 'fit';
  const isFromProfile = searchParams.get(ORIGIN_PARAM) === PROFILE_ORIGIN;

  const viewerZone = useViewerTimeZone();
  const [chosenZone, setChosenZone] = useState<string>();
  const timeZone = chosenZone ?? viewerZone;
  const [weekFrom, setWeekFrom] = useState<string>();
  const from = weekFrom ?? (timeZone ? todayIn(timeZone) : undefined);
  const [bookingId, setBookingId] = useState(searchParams.get(BOOKING_PARAM) ?? undefined);
  const [clash, setClash] = useState<{ lostAt: string; suggestions: SuggestedTime[] }>();

  const types = useConsultationTypes();
  const availability = useAvailability(visitType, from, timeZone);
  const booking = useBooking(bookingId);
  const held = booking.data?.status === 'held' ? booking.data : undefined;
  const { secondsLeft, isExpired } = useHoldSeconds(held?.hold?.expiresAt);
  const isHeld = Boolean(held) && !isExpired;

  const hold = useHoldTime({
    visitType,
    timeZone,
    bookingId,
    onHeld: (next) => {
      setBookingId(next.id);
      // A suggested time can be in a later week: show that week.
      const heldDate = timeZone ? todayIn(timeZone, new Date(next.startsAt)) : undefined;
      const isThisWeek = availability.data?.days.some((day) => day.date === heldDate);
      if (heldDate && !isThisWeek) setWeekFrom(heldDate);
      const params = new URLSearchParams(searchParams.toString());
      params.set(BOOKING_PARAM, next.id);
      router.replace(`?${params.toString()}`, { scroll: false });
    },
  });

  function pick(startsAt: string) {
    setClash(undefined);
    hold.mutate(startsAt, {
      onError: (error) => {
        if (getErrorCode(error) !== SLOT_TAKEN) {
          void queryClient.invalidateQueries({ queryKey: ['availability'] });
          return;
        }
        const suggestions = suggestionsFrom(error);
        setClash({ lostAt: startsAt, suggestions });
        void queryClient.invalidateQueries({ queryKey: ['availability'] });
        // As drawn (49): the next free time is held for them straight away.
        const next = suggestions[0];
        if (next) hold.mutate(next.startsAt);
      },
    });
  }

  async function goBack() {
    if (held && !isExpired) await releaseHold(held.id).catch(() => undefined);
    router.push(isFromProfile ? '/assessment/profile' : `/book?option=${visitType}`);
  }

  const type = types.data?.find((t) => t.key === visitType);
  const holdError = hold.isError && getErrorCode(hold.error) !== SLOT_TAKEN ? hold.error : null;
  const continueHref = bookingStepHref(
    BOOKING_ROUTES.details,
    { [BOOKING_PARAM]: held?.id },
    isFromProfile,
  );

  return (
    <div className="px-6 pt-8 pb-16 md:px-8 md:pt-12">
      <div className="mx-auto max-w-220">
        {clash && (
          <div className="mb-6">
            <SlotTakenBanner onDismiss={() => setClash(undefined)} />
          </div>
        )}
        <div className="flex flex-col gap-4 md:flex-row md:items-end md:justify-between">
          <div>
            <h1 className="text-h2 text-heading md:text-tagline">Pick a time</h1>
            {type && (
              <p className="mt-2 text-body-lg text-muted">
                {type.shortName} · {type.minutes} min · video with Dr. Dieter
              </p>
            )}
          </div>
          <SelectField
            label="Time zone"
            labelClassName="sr-only"
            className="md:w-80"
            hint={zoneHint(timeZone ?? DEFAULT_TIME_ZONE)}
            options={timeZoneOptions(viewerZone)}
            value={timeZone ?? DEFAULT_TIME_ZONE}
            onChange={(event) => {
              setChosenZone(event.target.value);
              setWeekFrom(undefined);
            }}
          />
        </div>

        <div className="mt-6 rounded-lg border border-border bg-background p-5 md:p-10">
          <TimeCard
            availability={availability}
            today={timeZone ? todayIn(timeZone) : undefined}
            onWeekChange={setWeekFrom}
            heldAt={isHeld ? held?.startsAt : undefined}
            pendingAt={hold.isPending ? hold.variables : undefined}
            lostAt={clash?.lostAt}
            suggested={clash?.suggestions.map((s) => s.startsAt) ?? []}
            focusDate={
              held?.startsAt && timeZone ? todayIn(timeZone, new Date(held.startsAt)) : undefined
            }
            onPick={pick}
          />

          {holdError && (
            <Alert tone="error" title="That time can't be booked" className="mt-6">
              {SLOT_ERRORS[getErrorCode(holdError) ?? ''] ??
                'Please check your connection and try again.'}
            </Alert>
          )}
          {held && isExpired && <HoldExpiredBanner className="mt-6" />}
          {held && isHeld && (
            <div className="mt-6">
              <HoldBanner
                booking={held}
                secondsLeft={secondsLeft}
                isNextAvailable={Boolean(clash)}
              />
            </div>
          )}

          <div className="mt-8 flex flex-col gap-4 border-t border-border pt-6 md:flex-row md:items-center md:justify-between">
            <Button
              variant="secondary"
              size="md"
              className="self-start px-8"
              onClick={() => void goBack()}
            >
              <ArrowLeftIcon className="size-5" />
              Back
            </Button>
            <p className="flex items-center gap-2 text-body-md text-muted">
              <CalendarIcon className="size-4" />
              Free reschedule up to 24h before
            </p>
            {isHeld ? (
              <ButtonLink href={continueHref} size="md" className="self-start px-8">
                Continue
                <ArrowRightIcon className="size-5" />
              </ButtonLink>
            ) : (
              <Button size="md" disabled className="self-start px-8">
                Continue
                <ArrowRightIcon className="size-5" />
              </Button>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}
