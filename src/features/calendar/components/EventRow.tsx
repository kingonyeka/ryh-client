import Link from 'next/link';

import { formatTime, formatTimeRange } from '@/lib/dates';
import { cn } from '@/lib/utils';

import { EVENT_STYLES } from '../event-style';
import type { CalendarEvent } from '../events';

/** "7:00–8:00 PM ET", or a deadline's "11:59 PM ET". */
export function eventTime({ startsAt, endsAt }: CalendarEvent) {
  return endsAt ? formatTimeRange(startsAt, endsAt) : formatTime(startsAt);
}

const LINK_CLASSES =
  'rounded-sm hover:underline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-focus';

type EventRowProps = {
  event: CalendarEvent;
  /** Written above the title, when the list isn't already grouped by day. */
  dateLabel?: string;
};

/** One event in a list: its icon, title and time. */
export function EventRow({ event, dateLabel }: EventRowProps) {
  const { icon: Icon, box } = EVENT_STYLES[event.kind];

  return (
    <li className="flex items-start gap-3 py-3.5">
      <span
        aria-hidden="true"
        className={cn('flex size-10 shrink-0 items-center justify-center rounded-lg', box)}
      >
        <Icon className="size-5" />
      </span>
      <div className="min-w-0">
        {dateLabel && <p className="text-eyebrow text-muted">{dateLabel}</p>}
        <p className="text-label font-semibold text-heading">
          {event.href ? (
            <Link href={event.href} className={LINK_CLASSES}>
              {event.title}
            </Link>
          ) : (
            event.title
          )}
        </p>
        <p className="text-caption text-muted">
          {eventTime(event)} · {event.detail}
        </p>
      </div>
    </li>
  );
}
