'use client';

import type { UseQueryResult } from '@tanstack/react-query';
import Link from 'next/link';
import { useState } from 'react';

import { Alert } from '@/components/ui/Alert';
import { Button } from '@/components/ui/Button';
import { Skeleton, SkeletonGroup } from '@/components/ui/Skeleton';

import type { Availability } from '../schemas';
import { addDays, DAYS_PER_WEEK, firstOpenDay, todayIn, weekdayName } from '../time';

import { SlotGrid } from './SlotGrid';
import { WeekCalendar } from './WeekCalendar';

const SKELETON_SLOTS = 8;
const DAYS_IN_WEEK = 7;

type TimeCardProps = {
  availability: UseQueryResult<Availability>;
  /** Today in the chosen zone (the earliest week). */
  today?: string;
  onWeekChange: (from: string) => void;
  heldAt?: string;
  /** Rescheduling (RS·01): the time they have now. */
  bookedAt?: string;
  pendingAt?: string;
  lostAt?: string;
  suggested: readonly string[];
  /** The day of the held time, shown first when it's this week. */
  focusDate?: string;
  onPick: (startsAt: string) => void;
};

/** 11: the week, the day and its times, or why there are none. */
export function TimeCard({
  availability,
  today,
  onWeekChange,
  focusDate,
  ...slots
}: TimeCardProps) {
  const [chosenDate, setChosenDate] = useState<string>();
  const data = availability.data;

  if (availability.isLoadingError) {
    return (
      <Alert tone="error" title="We couldn't load the times">
        Please check your connection and try again.{' '}
        <Button variant="tertiary" size="sm" onClick={() => void availability.refetch()}>
          Try again
        </Button>
      </Alert>
    );
  }

  if (!data || !today) {
    return (
      <SkeletonGroup label="Loading times" className="flex flex-col gap-6">
        <div>
          <div className="flex items-center justify-between gap-4">
            <Skeleton className="h-6 w-48" />
            <div className="flex gap-2">
              <Skeleton className="size-10" />
              <Skeleton className="size-10" />
            </div>
          </div>
          <div className="mt-6 grid grid-cols-7 gap-1 md:gap-2">
            {Array.from({ length: DAYS_IN_WEEK }, (_, index) => (
              <Skeleton key={index} className="h-16 md:h-20" />
            ))}
          </div>
        </div>
        <div>
          <Skeleton className="h-5 w-24 rounded-sm" />
          <div className="mt-3 grid grid-cols-2 gap-3 md:grid-cols-4">
            {Array.from({ length: SKELETON_SLOTS }, (_, index) => (
              <Skeleton key={index} className="h-12" />
            ))}
          </div>
        </div>
      </SkeletonGroup>
    );
  }

  if (data.acceptingBookings === false || data.bookable === false) {
    // Not designed: bookings switched off (all of them, or this consultation type).
    return (
      <div role="status" className="rounded-md bg-slate-100 px-5 py-4">
        <p className="text-body-md font-bold text-heading">
          We&apos;re not taking bookings right now
        </p>
        <p className="mt-1 text-body-compact text-muted">
          Please check back soon, or{' '}
          <Link href="/contact" className="font-bold text-heading underline">
            contact us
          </Link>
          .
        </p>
      </div>
    );
  }

  const hasDay = (date?: string) => data.days.some((day) => day.date === date && !day.closed);
  const shownDate = hasDay(chosenDate)
    ? chosenDate
    : hasDay(focusDate)
      ? focusDate
      : firstOpenDay(data.days);
  const shownDay = data.days.find((day) => day.date === shownDate);
  const isWeekEmpty = data.days.every((day) => day.open === 0);
  const nextDate = data.nextAvailable
    ? todayIn(data.timeZone, new Date(data.nextAvailable))
    : undefined;

  function changeWeek(from: string) {
    setChosenDate(undefined);
    onWeekChange(from);
  }

  return (
    <div className="flex flex-col gap-6">
      <WeekCalendar
        availability={data}
        selectedDate={shownDate}
        bookedDate={slots.bookedAt ? todayIn(data.timeZone, new Date(slots.bookedAt)) : undefined}
        canGoBack={data.from > today}
        // How far ahead is a booking rule staff change: the API has no next free time past it.
        canGoForward={!isWeekEmpty || data.nextAvailable !== null}
        onSelectDate={setChosenDate}
        onPreviousWeek={() => {
          const previous = addDays(data.from, -DAYS_PER_WEEK);
          changeWeek(previous < today ? today : previous);
        }}
        onNextWeek={() => changeWeek(addDays(data.from, DAYS_PER_WEEK))}
      />
      {isWeekEmpty ? (
        // Not designed: a week with nothing free.
        <div className="rounded-md bg-slate-100 px-5 py-4">
          <p className="text-body-md font-bold text-heading">No times this week</p>
          {nextDate && (
            <Button
              variant="secondary"
              size="sm"
              className="mt-3"
              onClick={() => changeWeek(nextDate)}
            >
              Next available: {weekdayName(nextDate)}
            </Button>
          )}
        </div>
      ) : (
        shownDay && <SlotGrid day={shownDay} {...slots} />
      )}
    </div>
  );
}
