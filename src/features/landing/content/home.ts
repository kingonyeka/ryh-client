import type { MemberReview } from '../types';

/** A1 hero copy. */
export const HERO = {
  badge: 'Physician-led metabolic health',
  title: 'Feel lighter. Live fuller.',
  intro:
    'Reclaim finds what is really holding your weight in place, from blood sugar to sleep and stress, then helps you change it with a doctor, a small group and lessons that fit real life.',
  assessmentCta: 'Take the free 2-min assessment',
  signupCta: 'Create an Account',
  imageAlt:
    'Four smiling women of different ages walking together outdoors, carrying yoga mats and water bottles',
} as const;

export const TRUST_ITEMS = [
  'Dual board-certified MD',
  'Physician-reviewed',
  'Private & secure',
] as const;

export type TrustItem = (typeof TRUST_ITEMS)[number];

// TODO(content): reviewer photos. None were supplied (the frame draws one for Maria L.), so all
// three show their initial.
export const MEMBER_REVIEWS: readonly MemberReview[] = [
  {
    quote: 'One call with Dr. Dieter and I finally understood why nothing stuck.',
    name: 'Maria L.',
    rating: 5,
  },
  {
    quote: 'Dr. Dieter built a plan around my hours, not the other way round.',
    name: 'James O.',
    rating: 5,
  },
  {
    quote: 'Bite-size lessons and weekly check-ins made it stick.',
    name: 'Aisha K.',
    rating: 5,
  },
];

/** How long each hero review stays before the next one. */
export const REVIEW_INTERVAL_MS = 6000;
