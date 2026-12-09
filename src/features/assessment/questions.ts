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
export const BUILT_QUESTIONS = ['main_goal', 'tried_before'] as const satisfies QuestionKey[];
export type BuiltQuestionKey = (typeof BUILT_QUESTIONS)[number];

/** Browser tab titles. */
export const QUESTION_TITLES: Record<BuiltQuestionKey, string> = {
  main_goal: 'Your main goal',
  tried_before: "What you've tried before",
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
const ROUND_TO_SECONDS = 5;
// From here up the time reads in minutes ("Under 2 min left", P2·02).
const MINUTES_FROM_SECONDS = 90;

/**
 * "Under 2 min left" / "About 80 sec left": the estimate shared evenly between the questions,
 * counting the one on screen.
 */
export function timeLeftLabel(position: number, total: number, estimatedSeconds: number) {
  const remaining = (estimatedSeconds * (total - position + 1)) / total;
  if (remaining >= MINUTES_FROM_SECONDS) {
    return `Under ${Math.ceil(remaining / SECONDS_PER_MINUTE)} min left`;
  }
  const seconds = Math.max(
    ROUND_TO_SECONDS,
    Math.round(remaining / ROUND_TO_SECONDS) * ROUND_TO_SECONDS,
  );
  return `About ${seconds} sec left`;
}
