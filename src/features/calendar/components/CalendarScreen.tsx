'use client';

import { usePathname, useRouter, useSearchParams } from 'next/navigation';
import { useId, useMemo } from 'react';

import { Alert } from '@/components/ui/Alert';
import { Button } from '@/components/ui/Button';
import { ButtonLink } from '@/components/ui/ButtonLink';
import { HistoryBackButton } from '@/components/ui/HistoryBackButton';
import { ArrowLeftIcon, ArrowRightIcon } from '@/components/ui/icons';
import { SegmentedControl } from '@/components/ui/SegmentedControl';
import { BOOK_HREF } from '@/features/checkout';
import { AddToCalendarButton } from '@/features/consultations';
import { useNow } from '@/hooks/useNow';
import { useRequireAccount } from '@/hooks/useRequireAccount';
import { zoneName } from '@/lib/time-zone';
import { cn } from '@/lib/utils';

import {
  dayOf,
  groupByDay,
  parseDay,
  parseView,
  periodLabel,
  step,
  type CalendarView,
} from '../days';
import { EVENT_KINDS, EVENT_STYLES } from '../event-style';
import { useCalendar } from '../hooks/useCalendar';
import { CalendarAside } from './CalendarAside';
import { CALENDAR_GRID_CLASSES, CalendarSkeleton } from './CalendarSkeleton';
import { MonthAgenda } from './MonthAgenda';
import { MonthGrid } from './MonthGrid';
import { WeekView } from './WeekView';

const CALENDAR_HREF = '/calendar';
const HOME_HREF = '/home';
const VIEW_PARAM = 'view';
const DATE_PARAM = 'date';

const VIEW_OPTIONS: { value: CalendarView; label: string }[] = [
  { value: 'month', label: 'Month' },
  { value: 'week', label: 'Week' },
  { value: 'list', label: 'List' },
];

const ARROW_CLASSES =
  'flex size-9 press items-center justify-center rounded-md border border-border-field text-heading hover:bg-action-hover focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-focus';

function Legend() {
  return (
    <ul aria-label="What the colours mean" className="mt-4 flex flex-wrap gap-x-5 gap-y-2">
      {EVENT_KINDS.map((kind) => (
        <li key={kind} className="flex items-center gap-1.5 text-caption text-muted">
          <span
            aria-hidden="true"
            className={cn('size-2.5 rounded-full', EVENT_STYLES[kind].dot)}
          />
          {EVENT_STYLES[kind].label}
        </li>
      ))}
    </ul>
  );
}

/** MT·04 `/calendar`: consultations and the program's dates, by month, week or list. */
export function CalendarScreen() {
  const account = useRequireAccount(CALENDAR_HREF);
  const { events, isInProgram, isLoading, hasFailed, isRetrying, retry } = useCalendar(
    Boolean(account.data),
  );
  const now = useNow();
  const router = useRouter();
  const pathname = usePathname();
  const searchParams = useSearchParams();
  const viewLabelId = useId();
  const byDay = useMemo(() => groupByDay(events), [events]);

  const view = parseView(searchParams.get(VIEW_PARAM));
  const zone = now && zoneName(Intl.DateTimeFormat().resolvedOptions().timeZone);
  const today = now && dayOf(now.toISOString());
  const day = parseDay(searchParams.get(DATE_PARAM)) ?? today;

  /** The view and the day are in the URL, so Back, a refresh and a shared link keep them. */
  function show(next: { view?: CalendarView; day?: string }) {
    const params = new URLSearchParams(searchParams);
    if (next.view) params.set(VIEW_PARAM, next.view);
    if (next.day) params.set(DATE_PARAM, next.day);
    if (next.day === today) params.delete(DATE_PARAM);
    router.replace(`${pathname}?${params.toString()}`, { scroll: false });
  }

  function renderCalendar(current: Date, shownDay: string, currentDay: string) {
    const period = view === 'week' ? 'week' : 'month';
    return (
      <div className={CALENDAR_GRID_CLASSES}>
        <section
          aria-label="Calendar"
          className="@container min-w-0 rounded-lg border border-border bg-background p-4 md:p-6"
        >
          <div className="flex flex-wrap items-center gap-3">
            <button
              type="button"
              aria-label={`Previous ${period}`}
              onClick={() => show({ day: step(view, shownDay, -1) })}
              className={ARROW_CLASSES}
            >
              <ArrowLeftIcon className="size-4" />
            </button>
            <button
              type="button"
              aria-label={`Next ${period}`}
              onClick={() => show({ day: step(view, shownDay, 1) })}
              className={ARROW_CLASSES}
            >
              <ArrowRightIcon className="size-4" />
            </button>
            <h2 aria-live="polite" className="text-subheading font-semibold text-heading">
              {periodLabel(view, shownDay)}
            </h2>
            <Button
              variant="secondary"
              className="h-8 border-border px-3 text-caption"
              onClick={() => show({ day: currentDay })}
            >
              Today
            </Button>
            <span id={viewLabelId} className="sr-only">
              View
            </span>
            <SegmentedControl
              name="calendar-view"
              options={VIEW_OPTIONS}
              value={view}
              onChange={(next) => show({ view: next })}
              labelledBy={viewLabelId}
              className="@2xl:ml-auto"
            />
          </div>

          <div className="mt-5">
            {view === 'month' && (
              <>
                <MonthGrid day={shownDay} today={currentDay} byDay={byDay} />
                <MonthAgenda day={shownDay} byDay={byDay} className="mt-6 @2xl:hidden" />
              </>
            )}
            {view === 'week' && <WeekView day={shownDay} today={currentDay} byDay={byDay} />}
            {view === 'list' && <MonthAgenda day={shownDay} byDay={byDay} />}
          </div>
          {view !== 'list' && <Legend />}
          <p className="mt-3 text-caption text-muted">
            Times are in your time zone{zone && `: ${zone}`}.
          </p>
        </section>
        <CalendarAside events={events} byDay={byDay} today={currentDay} now={current} />
      </div>
    );
  }

  return (
    <main className="flex-1 px-6 pt-7 pb-10 md:px-8 lg:px-20">
      <div className="mx-auto w-full max-w-7xl">
        <HistoryBackButton
          fallbackHref={HOME_HREF}
          className="h-9 gap-2 border-border px-3 text-body font-semibold"
        />
        <div className="mt-6 flex flex-col gap-5 md:flex-row md:items-end md:justify-between md:gap-8">
          <div>
            <h1 className="text-h1-mobile text-heading md:text-tagline">My calendar</h1>
            <p className="mt-2 text-body-lg text-muted">
              Live classes, deadlines and consultations in one place.
            </p>
          </div>
          <div className="flex shrink-0 flex-col gap-3 md:flex-row">
            <AddToCalendarButton
              feeds={isInProgram ? ['consultations', 'program'] : ['consultations']}
              variant="secondary"
            >
              Sync to my calendar
            </AddToCalendarButton>
            <ButtonLink href={BOOK_HREF} size="md">
              Book a consultation
            </ButtonLink>
          </div>
        </div>

        {account.isLoadingError && (
          <Alert tone="error" title="We couldn't load your account" className="mt-6">
            Please check your connection and try again.
            <Button
              variant="secondary"
              size="sm"
              className="mt-3 flex"
              onClick={() => void account.refetch()}
            >
              Try again
            </Button>
          </Alert>
        )}
        {hasFailed && (
          <Alert tone="error" title="Some of your dates didn't load" className="mt-6">
            What you see may be incomplete. Please check your connection and try again.
            <Button
              variant="secondary"
              size="sm"
              className="mt-3 flex"
              isLoading={isRetrying}
              loadingLabel="Loading again…"
              onClick={retry}
            >
              Try again
            </Button>
          </Alert>
        )}
        {!isLoading && !hasFailed && events.length === 0 && (
          <Alert tone="info" title="Nothing booked yet" className="mt-6">
            Your consultations, live classes and deadlines show here once you have some.
          </Alert>
        )}

        {!account.isLoadingError &&
          (isLoading || !now || !day || !today ? (
            <CalendarSkeleton />
          ) : (
            renderCalendar(now, day, today)
          ))}
      </div>
    </main>
  );
}
