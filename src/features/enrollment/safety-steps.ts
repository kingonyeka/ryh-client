import type { Screening } from './schemas';

// The health questions' screens (SC2·02–05). The API takes three yes/no answers at once. Sex is
// asked first, as designed, but never sent: the API wouldn't keep it (ryh-api, 2026-12-18), and
// the pregnancy question it once left out for men is retired.

export type Sex = 'male' | 'female';
/** By question key, as the API takes them. */
export type SafetyAnswers = Record<string, boolean>;

export const SEX_STEP = 'sex';
export const RESULT_STEP = 'result';

export type SafetyStep = {
  /** In the URL (`?step=`). Names the question, never the answer. */
  id: string;
  /** The API's key; none for sex. */
  key?: string;
  /** The short name, as on "You're good to go". */
  section: string;
  title: string;
  help?: string;
  timeLeft: string;
};

const SEX: SafetyStep = {
  id: SEX_STEP,
  section: 'Sex',
  title: 'What is your sex?',
  timeLeft: 'About 1 min left',
};

const QUESTIONS: readonly (SafetyStep & { key: string })[] = [
  {
    id: 'age',
    key: 'under18',
    section: 'Age',
    title: 'Are you under 18?',
    help: 'The 12-week program is built for adults.',
    timeLeft: 'About 45 sec left',
  },
  {
    id: 'eating-history',
    key: 'eatingDisorder',
    section: 'Eating history',
    title: 'Have you ever had an eating disorder?',
    help: 'For example anorexia, bulimia or binge eating disorder, now or in the past.',
    timeLeft: 'About 30 sec left',
  },
  {
    id: 'surgery',
    key: 'recentSurgery',
    section: 'Recent surgery',
    title: 'Have you had surgery in the last 3 months?',
    help: 'Any operation, including weight-loss surgery.',
    timeLeft: 'Last one',
  },
];

type ApiQuestions = Screening['questions'];

/** The API's questions with our wording; one we don't know yet is asked in the API's own words. */
function askedQuestions(apiQuestions: ApiQuestions | undefined) {
  if (!apiQuestions) return QUESTIONS;
  return apiQuestions.map(
    ({ key, text }) =>
      QUESTIONS.find((question) => question.key === key) ?? {
        id: key,
        key,
        section: 'Your health',
        title: text,
        timeLeft: 'Nearly done',
      },
  );
}

/** The screens. Guests can't load the API's list, so they get the three we know. */
export function safetySteps(apiQuestions?: ApiQuestions): SafetyStep[] {
  return [SEX, ...askedQuestions(apiQuestions)];
}

export const isAnswered = (step: SafetyStep, sex: Sex | undefined, answers: SafetyAnswers) =>
  step.key === undefined ? sex !== undefined : answers[step.key] !== undefined;

/** A question can be opened once every one before it is answered (a refresh forgets them all). */
export function canOpen(
  steps: readonly SafetyStep[],
  index: number,
  sex: Sex | undefined,
  answers: SafetyAnswers,
) {
  return index >= 0 && steps.slice(0, index).every((step) => isAnswered(step, sex, answers));
}

/** What the API gets: an answer to each of its questions. */
export function answersToSend(answers: SafetyAnswers, apiQuestions?: ApiQuestions): SafetyAnswers {
  return Object.fromEntries(
    askedQuestions(apiQuestions).map(({ key }) => [key, answers[key] === true]),
  );
}
