import Link from 'next/link';

import { formatClock } from '@/lib/dates';
import { cn } from '@/lib/utils';

import { dayNumber, longDay, weekdayLabel, weekOf, type EventsByDay } from '../days';
import { EVENT_STYLES } from '../event-style';
import type { CalendarEvent } from '../events';

/** "7:00 PM – 8:00 PM". The zone is written once, under the calendar. */
function clockRange({ startsAt, endsAt }: CalendarEvent) {
  return [startsAt, endsAt]
    .filter((iso) => iso !== undefined)
    .map((iso) => formatClock(iso))
    .join(' – ');
}

function WeekEvent({ event }: { event: CalendarEvent }) {
  return (
    <li className={cn('rounded-md px-2 py-2 text-caption', EVENT_STYLES[event.kind].box)}>
      <p className="font-semibold">{clockRange(event)}</p>
      <p className="mt-0.5 break-words">
        {event.href ? (
          <Link
            href={event.href}
            className="rounded-sm underline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-focus"
          >
            {event.title}
          </Link>
        ) : (
          event.title
        )}
      </p>
    </li>
  );
}

type WeekViewProps = { day: string; today: string; byDay: EventsByDay };

/** Not designed: seven columns, or a row per day on narrow cards. */
export function WeekView({ day, today, byDay }: WeekViewProps) {
  return (
    <ul className="overflow-hidden rounded-lg border border-border @2xl:grid @2xl:min-h-100 @2xl:grid-cols-7">
      {weekOf(day).map((date) => {
        const events = byDay.get(date) ?? [];
        const isToday = date === today;
        return (
          <li
            key={date}
            aria-current={isToday ? 'date' : undefined}
            className="flex min-w-0 gap-3 border-t border-border p-3 first:border-t-0 @2xl:flex-col @2xl:border-t-0 @2xl:border-l @2xl:p-2 @2xl:first:border-l-0"
          >
            <span className="sr-only">
              {longDay(date)}
              {isToday && ', today'}
            </span>
            <span
              aria-hidden="true"
              className="flex w-10 shrink-0 flex-col items-center gap-1 text-caption text-muted @2xl:w-full"
            >
              {weekdayLabel(date)}
              <span
                className={cn(
                  'flex size-7 items-center justify-center rounded-full text-label font-semibold',
                  isToday ? 'bg-primary text-on-primary' : 'text-heading',
                )}
              >
                {dayNumber(date)}
              </span>
            </span>
            {events.length > 0 && (
              <ul className="flex min-w-0 flex-1 flex-col gap-1.5">
                {events.map((event) => (
                  <WeekEvent key={event.id} event={event} />
                ))}
              </ul>
            )}
          </li>
        );
      })}
    </ul>
  );
}
