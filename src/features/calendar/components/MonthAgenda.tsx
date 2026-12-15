import { isSameMonth, longDay, periodLabel, type EventsByDay } from '../days';
import { EventRow } from './EventRow';

type MonthAgendaProps = { day: string; byDay: EventsByDay; className?: string };

/** Not designed: a month's dates as a list, by day. */
export function MonthAgenda({ day, byDay, className }: MonthAgendaProps) {
  const days = [...byDay].filter(([date]) => isSameMonth(date, day));

  if (days.length === 0) {
    return (
      <div className={className}>
        <p className="rounded-lg bg-surface px-4 py-6 text-center text-body text-muted">
          Nothing in {periodLabel('month', day)}.
        </p>
      </div>
    );
  }
  return (
    <div className={className}>
      {days.map(([date, events]) => (
        <section key={date} aria-label={longDay(date)} className="mt-6 first:mt-0">
          <h3 className="border-b border-border pb-2 text-label font-bold text-heading">
            {longDay(date)}
          </h3>
          <ul className="divide-y divide-border">
            {events.map((event) => (
              <EventRow key={event.id} event={event} />
            ))}
          </ul>
        </section>
      ))}
    </div>
  );
}
