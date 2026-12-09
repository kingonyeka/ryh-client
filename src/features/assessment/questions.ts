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

/** Questions with a screen (all six since slice 4). */
export const BUILT_QUESTIONS = [
  'main_goal',
  'body',
  'tried_before',
  'high_blood_pressure',
  'late_eating',
  'emotional_eating',
] as const satisfies QuestionKey[];
export type BuiltQuestionKey = (typeof BUILT_QUESTIONS)[number];

/** Browser tab titles. */
export const QUESTION_TITLES: Record<BuiltQuestionKey, string> = {
  main_goal: 'Your main goal',
  body: 'Your height and weight',
  tried_before: "What you've tried before",
  high_blood_pressure: 'Blood pressure',
  late_eating: 'Late-night eating',
  emotional_eating: 'Eating to cope',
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

// The frames' own copy, question by question (P2·02–06); the last question reads "Last one"
// (P2·07). User: use the drawn labels rather than a formula.
const TIME_LEFT_LABELS = [
  'Under 2 min left',
  'About 90 sec left',
  'About 75 sec left',
  'About 1 min left',
  'About 30 sec left',
] as const;
const LAST_ONE = 'Last one';

/** "Under 2 min left" … "Last one", by the question's position. */
export function timeLeftLabel(position: number, total: number) {
  if (position >= total) return LAST_ONE;
  return TIME_LEFT_LABELS[position - 1] ?? TIME_LEFT_LABELS[0];
}
/** The profile (slice 6): it submits the answers if they haven't been, while "Analysing" shows. */
export const PROFILE_HREF = '/assessment/profile';
