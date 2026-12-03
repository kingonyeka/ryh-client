const MS_PER_SECOND = 1000;
const MINUTE = 60;
const HOUR = 60 * MINUTE;
const DAY = 24 * HOUR;
const WEEK = 7 * DAY;
// Calendar months and years vary; these are close enough for "about how long ago".
const MONTH = 30 * DAY;
const YEAR = 365 * DAY;

// Largest first: the first unit that fits is used ("3 months ago", not "13 weeks ago").
const UNITS: readonly [Intl.RelativeTimeFormatUnit, number][] = [
  ['year', YEAR],
  ['month', MONTH],
  ['week', WEEK],
  ['day', DAY],
  ['hour', HOUR],
  ['minute', MINUTE],
];

const formatter = new Intl.RelativeTimeFormat('en', { numeric: 'always' });

/** "just now", "5 minutes ago", "3 months ago". A time in the future reads "just now". */
export function formatTimeAgo(date: Date, now: Date) {
  const seconds = (now.getTime() - date.getTime()) / MS_PER_SECOND;
  for (const [unit, unitSeconds] of UNITS) {
    if (seconds >= unitSeconds) return formatter.format(-Math.floor(seconds / unitSeconds), unit);
  }
  return 'just now';
}
