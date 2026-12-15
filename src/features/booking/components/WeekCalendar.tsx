import { ChevronDownIcon } from '@/components/ui/icons';
import { cn } from '@/lib/utils';

import type { Availability } from '../schemas';
import { weekLabel } from '../time';

type WeekCalendarProps = {
  availability: Availability;
  selectedDate?: string;
  /**
   * Rescheduling (RS·01): the day already booked. It's marked, and the days show dots with a
   * legend instead of a count.
   */
  bookedDate?: string;
  canGoBack: boolean;
  canGoForward: boolean;
  onSelectDate: (date: string) => void;
  onPreviousWeek: () => void;
  onNextWeek: () => void;
};

const ARROW_CLASSES =
  'flex size-10 items-center justify-center rounded-md border border-navy-500 text-heading hover:bg-action-hover focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-focus disabled:cursor-not-allowed disabled:border-slate-200 disabled:text-subtle disabled:hover:bg-transparent';

/** How many dots a day gets: one is "Few left". */
const FEW_LEFT = 2;
const MANY_LEFT = 7;
const dotCount = (open: number) => (open <= FEW_LEFT ? 1 : open < MANY_LEFT ? 2 : 3);

function OpenDots({ open, isSelected }: { open: number; isSelected: boolean }) {
  const color = isSelected ? 'bg-navy-300' : open <= FEW_LEFT ? 'bg-primary' : 'bg-success-500';
  return (
    <span className="flex h-4 items-center justify-center gap-0.5 md:h-4.5 md:gap-1">
      {open > 0 &&
        Array.from({ length: dotCount(open) }, (_, index) => (
          <span key={index} className={cn('size-1.5 rounded-full', color)} />
        ))}
    </span>
  );
}

function DotLegend() {
  return (
    <ul aria-hidden="true" className="hidden gap-4 text-caption text-muted md:flex">
      <li className="flex items-center gap-1.5">
        <span className="size-1.5 rounded-full bg-success-500" />
        Open
      </li>
      <li className="flex items-center gap-1.5">
        <span className="size-1.5 rounded-full bg-primary" />
        Few left
      </li>
    </ul>
  );
}

/** 11: the week, with arrows, and a tile per day showing how many times are free. */
export function WeekCalendar({
  availability,
  selectedDate,
  bookedDate,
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
        <div className="flex items-center gap-2">
          {bookedDate && (
            <div className="mr-2">
              <DotLegend />
            </div>
          )}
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
          const isBooked = day.date === bookedDate;
          const dayOfMonth = Number(day.date.slice(-2));
          return (
            <li key={day.date}>
              <button
                type="button"
                disabled={day.closed}
                aria-pressed={isSelected}
                aria-label={`${day.weekday} ${dayOfMonth}, ${day.closed ? 'closed' : `${day.open} open`}${isBooked ? ', your current day' : ''}`}
                onClick={() => onSelectDate(day.date)}
                className={cn(
                  'flex w-full flex-col items-center rounded-md border py-2 md:py-3',
                  'focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-focus',
                  day.closed && 'border-transparent bg-slate-100 text-muted',
                  isSelected && 'border-navy-900 bg-navy-900 text-on-brand',
                  !day.closed &&
                    !isSelected &&
                    'border-border bg-background text-heading hover:bg-action-hover',
                  isBooked && !isSelected && 'border-dashed border-slate-500',
                )}
              >
                <span className="text-caption">{day.weekday}</span>
                <span className="text-h3">{dayOfMonth}</span>
                <span
                  className={cn(
                    'text-eyebrow font-normal md:text-caption',
                    !day.closed && !isSelected && !isBooked && 'text-success-800',
                  )}
                >
                  {isBooked ? (
                    <>
                      <span aria-hidden className="@md:hidden">
                        •
                      </span>
                      <span className="hidden @md:inline">Booked</span>
                    </>
                  ) : day.closed ? (
                    <>
                      <span aria-hidden className="@2xs:hidden">
                        –
                      </span>
                      <span className="hidden @2xs:inline">Closed</span>
                    </>
                  ) : bookedDate ? (
                    <OpenDots open={day.open} isSelected={isSelected} />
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
