const DATE_FORMAT = new Intl.DateTimeFormat('en-US', {
  weekday: 'short',
  month: 'short',
  day: 'numeric',
  year: 'numeric',
  timeZone: 'UTC',
});
const SHORT_DATE_FORMAT = new Intl.DateTimeFormat('en-US', {
  weekday: 'short',
  month: 'short',
  day: 'numeric',
  timeZone: 'UTC',
});

const MONTH_FORMAT = new Intl.DateTimeFormat('en-US', { month: 'long', timeZone: 'UTC' });

const asUtcDay = (day: string) => new Date(`${day}T00:00:00Z`);

/** "2027-01-11" → "January" */
export function formatStartMonth(day: string) {
  return MONTH_FORMAT.format(asUtcDay(day));
}

/** "2027-01-11" → "Mon, Jan 11, 2027" (a calendar day, so no time zone shift). */
export function formatStartDate(day: string) {
  return DATE_FORMAT.format(asUtcDay(day));
}

/** "2027-01-11" → "Mon, Jan 11" */
export function formatShortStartDate(day: string) {
  return SHORT_DATE_FORMAT.format(asUtcDay(day));
}

/** An instant in the viewer's own zone, with the zone: "Tue, Jan 5 · 7:00 PM EST". */
export function formatMoment(iso: string) {
  return new Intl.DateTimeFormat('en-US', {
    weekday: 'short',
    month: 'short',
    day: 'numeric',
    hour: 'numeric',
    minute: '2-digit',
    timeZoneName: 'short',
  })
    .format(new Date(iso))
    .replace(/, (\d)/, ' · $1');
}
