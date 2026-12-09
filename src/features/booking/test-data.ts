// Test-only data shaped like the booking and coaching APIs (references/api-reference.md).
import type { Program } from '@/features/enrollment';

import type { ConsultationType } from './schemas';

export const TEST_TYPES: ConsultationType[] = [
  {
    key: 'fit',
    name: 'Metabolic Reset Fit Consultation',
    shortName: 'Fit Consultation',
    minutes: 30,
    productSlug: 'fit-consultation',
    description: 'A short call to check whether the 12-week Reset fits you, and what to do first.',
  },
  {
    key: 'strategy',
    name: 'Weight & Metabolic Strategy Consultation',
    shortName: 'Strategy Consultation',
    minutes: 75,
    productSlug: 'strategy-consultation',
    description: 'A full one-to-one review of your history, habits and health markers.',
  },
];

export const TEST_PROGRAM: Program = {
  title: '12-Week Metabolic Reset',
  maxPeople: 15,
  nextCohort: { startsOn: '2027-01-11', capacity: 15, placesLeft: 4 },
};
