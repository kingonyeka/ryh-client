import type { Cohort } from '../types';

// Cohorts run each quarter: January–March, April–June, July–September, October–December (user).
// Each starts on the second Monday of its first month. Once that month arrives, the site moves
// on to the next cohort ("join the next one").
// TODO(catalogue): load cohorts, places left and prices from the catalogue API once it exists.
const COHORT_START_MONTHS = [0, 3, 6, 9] as const;
const MONDAY = 1;
const DAYS_IN_WEEK = 7;

const COHORT_TERMS = {
  capacity: 15,
  priceCents: 149_700,
  instalments: 3,
  instalmentCents: 54_900,
  currency: 'USD',
} as const;

/** The second Monday of a month, as YYYY-MM-DD (calendar day, UTC). */
function secondMonday(year: number, month: number) {
  const firstWeekday = new Date(Date.UTC(year, month, 1)).getUTCDay();
  const firstMonday = 1 + ((MONDAY - firstWeekday + DAYS_IN_WEEK) % DAYS_IN_WEEK);
  return new Date(Date.UTC(year, month, firstMonday + DAYS_IN_WEEK)).toISOString().slice(0, 10);
}

/** The cohort people can join on `today`: the next quarter whose first month hasn't started. */
export function getNextCohort(today: Date): Cohort {
  const year = today.getUTCFullYear();
  const month = today.getUTCMonth();
  const nextMonth = COHORT_START_MONTHS.find((start) => start > month);

  const startDate =
    nextMonth === undefined
      ? secondMonday(year + 1, COHORT_START_MONTHS[0])
      : secondMonday(year, nextMonth);
  return { startDate, ...COHORT_TERMS };
}
