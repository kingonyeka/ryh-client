import type { Screening } from './schemas';

// The safety check's screens (SC2·02–06). The API takes four yes/no answers at once; sex is only
// asked here, to leave out the pregnancy question, and is never sent.

export type Sex = 'male' | 'female';
/** By question key, as the API takes them. */
export type SafetyAnswers = Record<string, boolean>;

export const SEX_STEP = 'sex';
export const RESULT_STEP = 'result';
const PREGNANCY = 'pregnantOrBreastfeeding';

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
  help: 'We use this to ask only the safety questions that apply to you.',
  timeLeft: 'About 1 min left',
};

const QUESTIONS: readonly (SafetyStep & { key: string })[] = [
  {
    id: 'pregnancy',
    key: PREGNANCY,
    section: 'Pregnancy',
    title: 'Are you pregnant or breastfeeding?',
    help: 'The program changes what and when you eat, so we check this first.',
    timeLeft: 'Under a minute left',
  },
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

/** The screens for this person. Guests can't load the API's list, so they get the four we know. */
export function safetySteps(sex: Sex | undefined, apiQuestions?: ApiQuestions): SafetyStep[] {
  const questions = askedQuestions(apiQuestions);
  return [SEX, ...questions.filter(({ key }) => sex !== 'male' || key !== PREGNANCY)];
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

/** What the API gets: an answer to each of its questions. Pregnancy is "no" for men. */
export function answersToSend(
  sex: Sex | undefined,
  answers: SafetyAnswers,
  apiQuestions?: ApiQuestions,
): SafetyAnswers {
  return Object.fromEntries(
    askedQuestions(apiQuestions).map(({ key }) => [
      key,
      sex === 'male' && key === PREGNANCY ? false : answers[key] === true,
    ]),
  );
}
