import { ButtonLink } from '@/components/ui/ButtonLink';
import { ComingSoonButton } from '@/components/ui/ComingSoonButton';
import { addDays } from '@/features/booking';
import { formatClock, formatDay } from '@/lib/dates';
import { cn } from '@/lib/utils';

import { longDay, type EventsByDay } from '../days';
import { EVENT_STYLES } from '../event-style';
import { isOver, type CalendarEvent } from '../events';
import { EventRow, eventTime } from './EventRow';

const CARD_CLASSES = 'rounded-lg border border-border bg-background p-5 md:p-6';
/** "Later this week" looks seven days ahead, as MT·04 does. */
const DAYS_AHEAD = 7;
const MAX_LATER = 4;

function TodayEvent({ event, now }: { event: CalendarEvent; now: Date }) {
  const { icon: Icon, box } = EVENT_STYLES[event.kind];
  const canStillJoin = event.joinOpensAt && !isOver(event, now);
  const isJoinOpen = event.joinOpensAt && Date.parse(event.joinOpensAt) <= now.getTime();

  return (
    <li>
      <div className={cn('rounded-lg p-4', box)}>
        <p className="flex items-center gap-2 text-caption font-semibold">
          <Icon className="size-4" />
          {eventTime(event)}
        </p>
        <h3 className="mt-2 text-body-lg font-semibold text-heading">{event.title}</h3>
        <p className="mt-1 text-caption text-foreground">{event.detail}</p>
        {(canStillJoin || event.href) && (
          <div className="mt-3 flex flex-wrap gap-2">
            {canStillJoin && (
              <ComingSoonButton className="h-10">
                {event.kind === 'welcome' ? 'Join the call' : 'Join live class'}
              </ComingSoonButton>
            )}
            {event.href && (
              <ButtonLink href={event.href} variant="secondary" size="sm">
                Details
                <span className="sr-only"> of {event.title}</span>
              </ButtonLink>
            )}
          </div>
        )}
      </div>
      {canStillJoin && !isJoinOpen && event.joinOpensAt && (
        <p className="mt-2 text-caption text-muted">
          Join opens at {formatClock(event.joinOpensAt)}.
        </p>
      )}
    </li>
  );
}

type CalendarAsideProps = {
  events: readonly CalendarEvent[];
  byDay: EventsByDay;
  today: string;
  now: Date;
};

/** MT·04's side: today, then what's coming in the next seven days. */
export function CalendarAside({ events, byDay, today, now }: CalendarAsideProps) {
  const todays = byDay.get(today) ?? [];
  const days = Array.from({ length: DAYS_AHEAD }, (_, index) => addDays(today, index + 1));
  const later = days.flatMap((day) => byDay.get(day) ?? []).slice(0, MAX_LATER);
  const next = events.find((event) => !isOver(event, now));

  return (
    // Above the calendar until they're side by side: on a phone the month's list is long.
    <div className="order-first flex flex-col gap-6 lg:order-none">
      <section aria-label="Today" className={CARD_CLASSES}>
        <p className="text-caption font-bold tracking-wide text-orange-700 uppercase">Today</p>
        <h2 className="mt-1 text-subheading font-semibold text-heading">{longDay(today)}</h2>
        {todays.length > 0 ? (
          <ul className="mt-4 flex flex-col gap-3">
            {todays.map((event) => (
              <TodayEvent key={event.id} event={event} now={now} />
            ))}
          </ul>
        ) : (
          <p className="mt-3 text-body text-muted">Nothing today.</p>
        )}
      </section>

      <section aria-label="Later this week" className={CARD_CLASSES}>
        <h2 className="border-b border-border pb-2 text-subheading font-semibold text-heading">
          Later this week
        </h2>
        {later.length > 0 ? (
          <ul className="divide-y divide-border">
            {later.map((event) => (
              <EventRow key={event.id} event={event} dateLabel={formatDay(event.startsAt)} />
            ))}
          </ul>
        ) : (
          <p className="mt-3 text-body text-muted">
            Nothing in the next seven days.
            {next && !todays.includes(next) && ` Next: ${next.title}, ${formatDay(next.startsAt)}.`}
          </p>
        )}
      </section>
    </div>
  );
}
