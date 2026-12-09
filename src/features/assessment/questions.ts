// The six online questions in API order (references/api-reference.md), with their URL slugs.
export const QUESTION_SLUGS = {
  main_goal: 'main-goal',
  body: 'body',
  tried_before: 'tried-before',
  high_blood_pressure: 'blood-pressure',
  late_eating: 'late-eating',
  emotional_eating: 'emotional-eating',
} as const;

export type QuestionKey = keyof typeof QUESTION_SLUGS;

const QUESTION_ORDER = Object.keys(QUESTION_SLUGS) as QuestionKey[];

/** Questions with a screen so far; the others arrive in later slices (plan.md). */
export const BUILT_QUESTIONS = [
  'main_goal',
  'body',
  'tried_before',
  'high_blood_pressure',
] as const satisfies QuestionKey[];
export type BuiltQuestionKey = (typeof BUILT_QUESTIONS)[number];

/** Browser tab titles. */
export const QUESTION_TITLES: Record<BuiltQuestionKey, string> = {
  main_goal: 'Your main goal',
  body: 'Your height and weight',
  tried_before: "What you've tried before",
  high_blood_pressure: 'Blood pressure',
};

/** Questions with a "Skip" link; the rest offer "Skip to booking" there (P2·02, P2·04). */
const SKIPPABLE: readonly QuestionKey[] = ['tried_before'];

export const ASSESSMENT_HREF = '/assessment';
export const REVIEW_HREF = '/assessment/review';
export const DONE_HREF = '/assessment/done';
export const RETURN_PARAM = 'return';
export const RETURN_TO_REVIEW = 'review';

/** The built question at `/assessment/<slug>`, or undefined (the page 404s). */
export function builtQuestionFromSlug(slug: string): BuiltQuestionKey | undefined {
  return BUILT_QUESTIONS.find((key) => QUESTION_SLUGS[key] === slug);
}

function isQuestionKey(key: string): key is QuestionKey {
  return key in QUESTION_SLUGS;
}

export function questionHref(key: QuestionKey) {
  return `${ASSESSMENT_HREF}/${QUESTION_SLUGS[key]}`;
}

/** Where Start goes: the API's next question, or the first one. */
export function startHref(nextQuestion: string | null) {
  return questionHref(nextQuestion && isQuestionKey(nextQuestion) ? nextQuestion : 'main_goal');
}

export function previousHref(key: QuestionKey) {
  const previous = QUESTION_ORDER[QUESTION_ORDER.indexOf(key) - 1];
  return previous ? questionHref(previous) : ASSESSMENT_HREF;
}

export function nextHref(key: QuestionKey) {
  const next = QUESTION_ORDER[QUESTION_ORDER.indexOf(key) + 1];
  return next ? questionHref(next) : DONE_HREF;
}

export function isSkippable(key: QuestionKey) {
  return SKIPPABLE.includes(key);
}

const SECONDS_PER_MINUTE = 60;
// The frames count down 15 seconds per question from the 2-minute estimate (P2·02–05).
const SECONDS_PER_QUESTION = 15;
const MIN_SECONDS_LEFT = 15;
// Above 90 seconds it reads "Under 2 min left" (P2·02).
const SECONDS_SHOWN_UP_TO = 90;

/**
 * "Under 2 min left" / "About 90 sec left" / "About 1 min left": the estimate less 15 seconds
 * for each question up to and including this one.
 */
export function timeLeftLabel(position: number, estimatedSeconds: number) {
  const remaining = Math.max(MIN_SECONDS_LEFT, estimatedSeconds - position * SECONDS_PER_QUESTION);
  if (remaining > SECONDS_SHOWN_UP_TO) {
    return `Under ${Math.ceil(remaining / SECONDS_PER_MINUTE)} min left`;
  }
  if (remaining % SECONDS_PER_MINUTE === 0) {
    return `About ${remaining / SECONDS_PER_MINUTE} min left`;
  }
  return `About ${remaining} sec left`;
}
