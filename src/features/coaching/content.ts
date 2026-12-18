// Coaching copy that isn't from the API (references/Coaching).

/** CE·01's photo card: the coach's full name, as the About page has it. */
export const COACH_CARD = {
  name: 'Dr. Dieter Wefuan, MD',
  role: 'Your coach for all 12 weeks',
} as const;

/** "13 course modules included": the Complete Course comes with coaching (INCLUDED, S3). */
export const COURSE_MODULES = 13;

/** CE·01's quote (no reviews in the API yet). */
export const COACHING_QUOTE = {
  text: 'The weekly class kept me honest. By week 8 my fasting glucose was back under 100.',
  by: 'Grace M. · Cohort 2',
} as const;

/** CE·01: how many weeks are listed before "Show all 12 weeks". */
export const WEEKS_SHOWN = 6;

/** "How it works" under the empty tabs (MT·13, MT·15, MT·17). */
export const HOW_ASSIGNMENTS = [
  {
    title: 'Join the live class',
    detail: 'Every week with Dr. Dieter, or watch the replay.',
  },
  { title: 'Do a short task', detail: 'A 15-minute assignment opens after each class.' },
  { title: 'Get written feedback', detail: 'Dr. Dieter reviews it within 48 hours.' },
] as const;

export const HOW_QUIZZES = [
  { title: 'Watch the class', detail: 'Live, or the replay later that night.' },
  { title: 'Answer 5 questions', detail: 'About 4 minutes. Retake as often as you like.' },
  { title: 'See what to revisit', detail: 'Each answer is explained when you finish.' },
] as const;

export const HOW_REPLAYS = [
  {
    title: 'Recorded automatically',
    detail: 'No need to do anything. Just join or miss the class.',
  },
  {
    title: 'Slides and transcript',
    detail: 'Each replay comes with the slides and a searchable transcript.',
  },
  { title: 'Private to your cohort', detail: 'Available for 12 months after the program ends.' },
] as const;
