export const INTRO = {
  badge: 'Free · under 2 minutes',
  title: "Before we start, here's what to expect",
  lead: 'Six short questions, one at a time. Skip anything — or skip them all and book now.',
  start: 'Start assessment',
  skipPrompt: 'Rather not answer now?',
  skipLink: 'Skip to booking',
} as const;

export type IntroPointId = 'questions' | 'privacy' | 'doctor';

export const INTRO_POINTS: readonly { id: IntroPointId; title: string; description: string }[] = [
  {
    id: 'questions',
    title: '6 quick questions',
    description: 'Goals, history, habits and a few health basics.',
  },
  {
    id: 'privacy',
    title: 'Private & secure',
    description: 'Only you and your care team can see your answers.',
  },
  {
    id: 'doctor',
    title: 'Dr. Dieter reads it first',
    description: 'So your consultation starts with you, not paperwork.',
  },
];

/** P2·08 "All 6 done". */
export const DONE = {
  title: (total: number) => `All ${total} done — nice work!`,
  lead: 'That took under 2 minutes. Last step: check your answers, then pick a time.',
  done: 'Done',
  upNext: 'Up next · Last step',
  upNextTitle: 'Review your answers & book',
  upNextChip: (answered: number) =>
    `${answered} ${answered === 1 ? 'answer' : 'answers'} · ~20 sec`,
  review: 'Review answers',
  skipReview: 'Skip review — go straight to booking',
} as const;

/** P2·09 "Review your answers". */
export const REVIEW = {
  title: 'Review your answers',
  lead: 'Everything look right? Tap a section to check or edit it.',
  answered: (answered: number, total: number) => `${answered} of ${total} answered`,
  sectionAnswers: (count: number) => `${count} ${count === 1 ? 'answer' : 'answers'}`,
  edit: 'Edit',
  drDieter: 'Dr. Dieter reads this before your call',
  submit: 'Submit answers',
  // Not designed: shown instead of submitting when nothing has been answered.
  nothingAnswered: 'Answer at least one question to see your profile.',
} as const;

/** Read after a BMI from 18.5 to 25, which shows in green (user): colour alone can't say it. */
export const HEALTHY_BMI_LABEL = 'in the healthy range';
