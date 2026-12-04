import type { CoachingPhase } from '../types';

/** A1 "The 12-week metabolic reset" section. */
export const COACHING_TEASER = {
  eyebrow: 'The 12-week metabolic reset',
  title: 'A coaching, not a diet.',
  intro:
    'Twelve weeks with Dr. Dieter and a small group working on the same thing. You learn why your body does what it does, then change it one habit at a time.',
  cta: 'Explore the coaching',
  cohortEyebrow: 'Next cohort',
  cohortCaption: 'Weekly live coaching',
  imageAlt: 'Three women sitting together outdoors after a workout, laughing and talking',
} as const;

export const COACHING_FEATURES = [
  'Live group coaching with Dr. Dieter every week',
  'Cohorts capped at 12, so coaching stays useful',
  'The Complete Metabolic Course included: 55 lessons',
  'A weekly experiment, reflection prompts and check-ins',
  'Full-color Participant Workbook and a 90-day Reclaim Roadmap',
] as const;

export type CoachingFeature = (typeof COACHING_FEATURES)[number];

export const COACHING_PHASES: readonly CoachingPhase[] = [
  {
    weeks: 'Weeks 0–4',
    title: 'Understand',
    description: 'Onboarding, then the Metabolic Wheel, Bank, Engine and your gut garden.',
  },
  {
    weeks: 'Weeks 5–8',
    title: 'Reset',
    description: 'Meal timing, roadblocks, building better food, and sleep & stress.',
  },
  {
    weeks: 'Weeks 9–12',
    title: 'Sustain',
    description: 'Put EASING together, break through stalls, and leave with your Reclaim Roadmap.',
  },
];
