import Link from 'next/link';

import { formatClock } from '@/lib/dates';
import { cn } from '@/lib/utils';

import {
  dayNumber,
  isSameMonth,
  longDay,
  weekdayLabel,
  weeksOfMonth,
  type EventsByDay,
} from '../days';
import { EVENT_STYLES } from '../event-style';
import type { CalendarEvent } from '../events';

/** More than this in a day, and the rest are counted ("+1 more"). */
const MAX_CHIPS = 2;

/** "7 PM", "10:30 AM" */
const shortClock = (iso: string) => formatClock(iso).replace(':00', '');

function EventChip({ event }: { event: CalendarEvent }) {
  const { box, dot } = EVENT_STYLES[event.kind];
  const classes = cn(
    'flex h-6 items-center gap-1.5 rounded-md px-1.5 text-eyebrow font-semibold',
    box,
  );
  const content = (
    <>
      <span aria-hidden="true" className={cn('size-1.5 shrink-0 rounded-full', dot)} />
      <span className="truncate">
        {event.endsAt && `${shortClock(event.startsAt)} · `}
        {event.shortTitle}
      </span>
    </>
  );
  return event.href ? (
    <Link
      href={event.href}
      title={event.title}
      className={cn(
        classes,
        'hover:underline focus-visible:outline-2 focus-visible:outline-offset-1 focus-visible:outline-focus',
      )}
    >
      {content}
    </Link>
  ) : (
    <span title={event.title} className={classes}>
      {content}
    </span>
  );
}

type MonthGridProps = { day: string; today: string; byDay: EventsByDay };

/**
 * MT·04's month. On narrow cards the chips don't fit: each day shows dots, and the list under the
 * grid (MonthAgenda in the screen) says what they are.
 */
export function MonthGrid({ day, today, byDay }: MonthGridProps) {
  const weeks = weeksOfMonth(day);

  return (
    <div className="overflow-hidden rounded-lg border border-border">
      <table className="w-full table-fixed border-collapse">
        <thead>
          <tr className="bg-surface">
            {weeks[0]?.map((weekday) => (
              <th
                key={weekday}
                scope="col"
                className="h-10 px-1 text-center text-caption font-semibold text-foreground @2xl:px-3 @2xl:text-left"
              >
                {weekdayLabel(weekday)}
              </th>
            ))}
          </tr>
        </thead>
        <tbody>
          {weeks.map((week) => (
            <tr key={week[0]}>
              {week.map((date) => {
                const events = byDay.get(date) ?? [];
                const isToday = date === today;
                const extra = events.length - MAX_CHIPS;
                return (
                  <td
                    key={date}
                    aria-current={isToday ? 'date' : undefined}
                    className={cn(
                      'h-14 border-t border-l border-border p-1 align-top first:border-l-0 @2xl:h-28 @2xl:p-2',
                      !isSameMonth(date, day) && 'bg-surface',
                    )}
                  >
                    <span className="sr-only">
                      {longDay(date)}
                      {isToday && ', today'}
                    </span>
                    <span
                      aria-hidden="true"
                      className={cn(
                        'mx-auto flex size-6 items-center justify-center rounded-full text-caption font-semibold @2xl:mx-0',
                        isToday
                          ? 'bg-primary text-on-primary'
                          : isSameMonth(date, day)
                            ? 'text-heading'
                            : 'text-muted',
                      )}
                    >
                      {dayNumber(date)}
                    </span>
                    {events.length > 0 && (
                      <>
                        <span
                          aria-hidden="true"
                          className="mt-1 flex justify-center gap-0.5 @2xl:hidden"
                        >
                          {events.slice(0, MAX_CHIPS + 1).map((event) => (
                            <span
                              key={event.id}
                              className={cn('size-1.5 rounded-full', EVENT_STYLES[event.kind].dot)}
                            />
                          ))}
                        </span>
                        <ul className="mt-1 hidden flex-col gap-1 @2xl:flex">
                          {events.slice(0, MAX_CHIPS).map((event) => (
                            <li key={event.id}>
                              <EventChip event={event} />
                            </li>
                          ))}
                          {extra > 0 && (
                            <li className="px-1.5 text-eyebrow text-muted">+{extra} more</li>
                          )}
                        </ul>
                      </>
                    )}
                  </td>
                );
              })}
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
}
