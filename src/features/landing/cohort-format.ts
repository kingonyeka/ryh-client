import { formatMoney } from '@/lib/format-money';

import type { Cohort } from './types';

const LOCALE = 'en-GB';

/**
 * "Mon, 11 January". The date is a calendar day, not an instant, so it is read and shown in UTC
 * and is the same day for every visitor.
 */
export function formatCohortDate(startDate: string) {
  const parts = new Intl.DateTimeFormat(LOCALE, {
    weekday: 'short',
    day: 'numeric',
    month: 'long',
    timeZone: 'UTC',
  }).formatToParts(new Date(`${startDate}T00:00:00Z`));
  const part = (type: Intl.DateTimeFormatPartTypes) =>
    parts.find((item) => item.type === type)?.value ?? '';
  return `${part('weekday')}, ${part('day')} ${part('month')}`;
}

/** "$1,497 or 3 × $549" */
export function formatCohortPrice(cohort: Cohort) {
  const full = formatMoney(cohort.priceCents, cohort.currency, { isTrimmingWholeAmounts: true });
  const instalment = formatMoney(cohort.instalmentCents, cohort.currency, {
    isTrimmingWholeAmounts: true,
  });
  return `${full} or ${cohort.instalments} × ${instalment}`;
}

/** "8 of 12 places taken" */
export function formatPlacesTaken(cohort: Cohort) {
  return `${cohort.placesTaken} of ${cohort.capacity} places taken`;
}
