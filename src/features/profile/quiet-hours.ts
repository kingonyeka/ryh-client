import type { QuietHours } from './schemas';

// Quiet hours are wall-clock times ("21:00"), so they're formatted without any zone shift.
const timeFormatter = new Intl.DateTimeFormat('en-US', {
  hour: 'numeric',
  minute: '2-digit',
  timeZone: 'UTC',
});

// Any day works: only the time of day is shown.
const ANY_DAY = { year: 2026, month: 0, day: 1 } as const;

function formatClock(time: string) {
  const [hours = 0, minutes = 0] = time.split(':').map(Number);
  const { year, month, day } = ANY_DAY;
  return timeFormatter.format(new Date(Date.UTC(year, month, day, hours, minutes)));
}

/** "ET" for America/New_York; empty when the account has no time zone or it isn't known. */
export function zoneName(timeZone: string | null) {
  if (!timeZone) return '';
  try {
    const parts = new Intl.DateTimeFormat('en-US', {
      timeZone,
      timeZoneName: 'shortGeneric',
    }).formatToParts(new Date(0));
    return parts.find((part) => part.type === 'timeZoneName')?.value ?? '';
  } catch {
    return '';
  }
}

/** "9:00 PM to 7:00 AM ET" */
export function formatQuietHours({ start, end }: QuietHours, timeZone: string | null) {
  const zone = zoneName(timeZone);
  return `${formatClock(start)} to ${formatClock(end)}${zone ? ` ${zone}` : ''}`;
}
