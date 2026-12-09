import { ChevronDownIcon } from '@/components/ui/icons';
import { cn } from '@/lib/utils';

import type { Availability } from '../schemas';
import { weekLabel } from '../time';

type WeekCalendarProps = {
  availability: Availability;
  selectedDate?: string;
  canGoBack: boolean;
  canGoForward: boolean;
  onSelectDate: (date: string) => void;
  onPreviousWeek: () => void;
  onNextWeek: () => void;
};

const ARROW_CLASSES =
  'flex size-10 items-center justify-center rounded-md border border-navy-500 text-heading hover:bg-action-hover focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-focus disabled:cursor-not-allowed disabled:border-slate-200 disabled:text-subtle disabled:hover:bg-transparent';

/** 11: the week, with arrows, and a tile per day showing how many times are free. */
export function WeekCalendar({
  availability,
  selectedDate,
  canGoBack,
  canGoForward,
  onSelectDate,
  onPreviousWeek,
  onNextWeek,
}: WeekCalendarProps) {
  return (
    <div>
      <div className="flex items-center justify-between gap-4">
        <h2 className="text-body-lg font-bold text-heading">
          {weekLabel(availability.from, availability.to)}
        </h2>
        <div className="flex gap-2">
          <button
            type="button"
            aria-label="Previous week"
            disabled={!canGoBack}
            onClick={onPreviousWeek}
            className={ARROW_CLASSES}
          >
            <ChevronDownIcon className="size-5 rotate-90" />
          </button>
          <button
            type="button"
            aria-label="Next week"
            disabled={!canGoForward}
            onClick={onNextWeek}
            className={ARROW_CLASSES}
          >
            <ChevronDownIcon className="size-5 -rotate-90" />
          </button>
        </div>
      </div>
      {/* On the narrowest phones the tiles show only the count; the label reads it in full. */}
      <ul className="@container mt-6 grid grid-cols-7 gap-1 md:gap-2">
        {availability.days.map((day) => {
          const isSelected = day.date === selectedDate;
          const dayOfMonth = Number(day.date.slice(-2));
          return (
            <li key={day.date}>
              <button
                type="button"
                disabled={day.closed}
                aria-pressed={isSelected}
                aria-label={`${day.weekday} ${dayOfMonth}, ${day.closed ? 'closed' : `${day.open} open`}`}
                onClick={() => onSelectDate(day.date)}
                className={cn(
                  'flex w-full flex-col items-center rounded-md border py-2 md:py-3',
                  'focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-focus',
                  day.closed && 'border-transparent bg-slate-100 text-muted',
                  isSelected && 'border-navy-900 bg-navy-900 text-on-brand',
                  !day.closed &&
                    !isSelected &&
                    'border-border bg-background text-heading hover:bg-action-hover',
                )}
              >
                <span className="text-caption">{day.weekday}</span>
                <span className="text-h3">{dayOfMonth}</span>
                <span
                  className={cn(
                    'text-eyebrow font-normal md:text-caption',
                    !day.closed && !isSelected && 'text-success-800',
                  )}
                >
                  {day.closed ? (
                    <>
                      <span aria-hidden className="@2xs:hidden">
                        –
                      </span>
                      <span className="hidden @2xs:inline">Closed</span>
                    </>
                  ) : (
                    <>
                      {day.open}
                      <span className="hidden @2xs:inline"> open</span>
                    </>
                  )}
                </span>
              </button>
            </li>
          );
        })}
      </ul>
    </div>
  );
}
