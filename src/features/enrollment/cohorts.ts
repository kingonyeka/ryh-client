import { formatStartMonth } from './format';
import type { Cohort } from './schemas';

/** A cohort can be joined when it takes sign-ups and still has a place. */
export function isPickable(cohort: Cohort) {
  return cohort.signupsOpen && cohort.placesLeft > 0;
}

/**
 * The cohort people join: the earliest one that can be joined. The start date is set, not a
 * choice (user, 2026-12-24).
 */
export function nextOpenCohort(cohorts: readonly Cohort[] | undefined) {
  return [...(cohorts ?? [])]
    .filter(isPickable)
    .sort((a, b) => a.startsOn.localeCompare(b.startsOn))[0];
}

/** "Join the January cohort", or "Join the next cohort" until the dates load. */
export function joinCohortLabel(cohort: Cohort | undefined) {
  return cohort ? `Join the ${formatStartMonth(cohort.startsOn)} cohort` : 'Join the next cohort';
}

/** "4 places left" / "1 place left" */
export function placesLeftLabel(cohort: Cohort) {
  return `${cohort.placesLeft} ${cohort.placesLeft === 1 ? 'place' : 'places'} left`;
}
