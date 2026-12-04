import type { Cohort } from '../types';

// TODO(catalogue): load the next cohort from the catalogue API once it exists. Values from the
// A1 and 03 frames ("Mon, 11 January · 8 of 12 places taken", "$1,497 or 3 × $549").
export const NEXT_COHORT: Cohort = {
  startDate: '2027-01-11',
  placesTaken: 8,
  capacity: 12,
  priceCents: 149_700,
  instalments: 3,
  instalmentCents: 54_900,
  currency: 'USD',
};
