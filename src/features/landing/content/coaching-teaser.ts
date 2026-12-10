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
  'Cohorts capped at 15, so coaching stays useful',
  'The Complete Metabolic Course included: 55 lessons',
  'A weekly experiment, reflection prompts and check-ins',
  'Full-color Participant Workbook and a 90-day Reclaim Roadmap',
] as const;

export type CoachingFeature = (typeof COACHING_FEATURES)[number];
