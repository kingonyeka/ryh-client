type FormatOptions = { locale?: string; timeZone?: string };

/** "Saturday, 28 November" (D·00), in the member's own time zone. */
export function formatToday(now: Date, { locale = 'en-GB', timeZone }: FormatOptions = {}) {
  const parts = new Intl.DateTimeFormat(locale, {
    weekday: 'long',
    day: 'numeric',
    month: 'long',
    timeZone,
  }).formatToParts(now);
  const part = (type: Intl.DateTimeFormatPartTypes) =>
    parts.find((item) => item.type === type)?.value ??
    /* istanbul ignore next -- formatToParts always has weekday, day and month parts */ '';
  // Built from parts so the comma sits after the weekday whatever the locale's own order.
  return `${part('weekday')}, ${part('day')} ${part('month')}`;
}
