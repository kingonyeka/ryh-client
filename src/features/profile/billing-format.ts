import { zoneName } from './quiet-hours';
import type { PaymentMethod } from './types';

const LOCALE = 'en-GB';
const TIME_LOCALE = 'en-US';

/** "17 Dec 2026", in the member's time zone. */
export function formatBillingDate(iso: string, timeZone: string | null) {
  return new Intl.DateTimeFormat(LOCALE, {
    day: 'numeric',
    month: 'short',
    year: 'numeric',
    timeZone: timeZone ?? undefined,
  }).format(new Date(iso));
}

/** "Tue 1 Dec 2026, 9:41 AM ET", in the member's time zone, with the zone shown. */
export function formatChargedAt(iso: string, timeZone: string | null) {
  const date = new Date(iso);
  const zone = timeZone ?? undefined;
  const weekday = new Intl.DateTimeFormat(LOCALE, { weekday: 'short', timeZone: zone }).format(
    date,
  );
  const time = new Intl.DateTimeFormat(TIME_LOCALE, {
    hour: 'numeric',
    minute: '2-digit',
    timeZone: zone,
  }).format(date);
  const zoneLabel = zoneName(timeZone);
  return `${weekday} ${formatBillingDate(iso, timeZone)}, ${time}${zoneLabel ? ` ${zoneLabel}` : ''}`;
}

/** "Visa •4242" in the table. */
export function formatMethod({ brand, last4 }: PaymentMethod) {
  return `${brand} •${last4}`;
}

/** "Visa ending 4242" on the receipt. */
export function formatMethodLong({ brand, last4 }: PaymentMethod) {
  return `${brand} ending ${last4}`;
}
