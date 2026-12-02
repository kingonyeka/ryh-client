const CENTS_PER_UNIT = 100;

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

/** "$149" (whole amounts without decimals, as D·00 shows them). */
export function formatPrice(cents: number, currency: string, locale = 'en-US') {
  const amount = cents / CENTS_PER_UNIT;
  return new Intl.NumberFormat(locale, {
    style: 'currency',
    currency,
    minimumFractionDigits: Number.isInteger(amount) ? 0 : 2,
  }).format(amount);
}
