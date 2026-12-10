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

/** "15 places per cohort" (places taken are hidden until the catalogue API gives real numbers). */
export function formatCapacity(cohort: Cohort) {
  return `${cohort.capacity} places per cohort`;
}

const START_DATE_US = new Intl.DateTimeFormat('en-US', {
  weekday: 'long',
  month: 'long',
  day: 'numeric',
  timeZone: 'UTC',
});

const MONTH = new Intl.DateTimeFormat('en-US', { month: 'long', timeZone: 'UTC' });

const startDate = (cohort: Cohort) => new Date(`${cohort.startDate}T00:00:00Z`);

/** "Monday, January 11": the coaching page's style (the landing page writes "Mon, 11 January"). */
export function formatCohortStartLong(cohort: Cohort) {
  return START_DATE_US.format(startDate(cohort));
}

/** "January", for "Join the January cohort". */
export function formatCohortMonth(cohort: Cohort) {
  return MONTH.format(startDate(cohort));
}

/** "3 monthly payments of $549" */
export function formatInstalments(cohort: Cohort) {
  const instalment = formatMoney(cohort.instalmentCents, cohort.currency, {
    isTrimmingWholeAmounts: true,
  });
  return `${cohort.instalments} monthly payments of ${instalment}`;
}

/** "$1,497" */
export function formatCohortFullPrice(cohort: Cohort) {
  return formatMoney(cohort.priceCents, cohort.currency, { isTrimmingWholeAmounts: true });
}
