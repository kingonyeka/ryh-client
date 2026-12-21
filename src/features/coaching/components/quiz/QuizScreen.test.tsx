import { screen, waitFor, within } from '@testing-library/react';
import userEvent from '@testing-library/user-event';

import { makeEnrolment, makeMe } from '@/features/enrollment/test-data';
import { api, ApiError } from '@/lib/api-client';
import { getCurrentAccount } from '@/lib/auth';
import { TEST_ACCOUNT } from '@/test/account';
import { renderWithClient } from '@/test/render';

import { makeQuizAttempt, makeQuizResult } from '../../test-data';
import { QuizScreen } from './QuizScreen';

const mockReplace = jest.fn();

jest.mock('next/navigation', () => ({
  useRouter: () => ({ push: jest.fn(), replace: mockReplace }),
}));
jest.mock('@/lib/auth', () => ({
  ...jest.requireActual('@/lib/auth'),
  getCurrentAccount: jest.fn(),
}));
jest.mock('@/lib/api-client', () => ({
  ...jest.requireActual('@/lib/api-client'),
  api: jest.fn(),
}));

const mockApi = jest.mocked(api);
const ENROLMENT = makeEnrolment();
const START = `/coaching/enrolments/${ENROLMENT.id}/quizzes/3/attempts`;
const ATTEMPT = '/coaching/quiz-attempts/att-3';

type Answers = Record<string, unknown>;

const MEMBER: Answers = {
  'GET /coaching/me': makeMe({ hold: null, currentEnrolmentId: ENROLMENT.id }),
  [`GET /coaching/enrolments/${ENROLMENT.id}`]: ENROLMENT,
};

function answerWith(answers: Answers) {
  mockApi.mockImplementation(async (path, options) => {
    const key = `${options?.method ?? 'GET'} ${path}`;
    if (!(key in answers)) throw new ApiError(404, { title: 'Not found', status: 404 });
    const answer = answers[key];
    if (answer instanceof ApiError) throw answer;
    return typeof answer === 'function'
      ? (answer as (body: unknown) => unknown)(options?.body)
      : answer;
  });
}

async function renderQuiz(answers: Answers, attemptId?: string) {
  answerWith({ ...MEMBER, ...answers });
  renderWithClient(<QuizScreen week={3} attemptId={attemptId} />);
  await waitFor(() => expect(screen.queryByRole('status', { name: /Loading/ })).toBeNull());
}

describe('QuizScreen', () => {
  beforeEach(() => {
    mockApi.mockReset();
    mockReplace.mockReset();
    jest.mocked(getCurrentAccount).mockResolvedValue(TEST_ACCOUNT);
  });

  it('carries on at the first open question, saves each choice and shows the results (MT·10, MT·11)', async () => {
    const user = userEvent.setup();
    const answers: Record<string, string> = { q1: 'a', q2: 'b' };
    await renderQuiz({
      [`POST ${START}`]: makeQuizAttempt(),
      [`PUT ${ATTEMPT}/answers`]: (body: unknown) => {
        const { questionKey, option } = body as { questionKey: string; option: string };
        answers[questionKey] = option;
        return { answers: { ...answers }, answered: Object.keys(answers).length, total: 5 };
      },
      [`POST ${ATTEMPT}/submit`]: makeQuizAttempt({
        answers,
        submitted: true,
        result: makeQuizResult(),
      }),
    });

    expect(screen.getByText('Week 3 check-in quiz')).toBeVisible();
    expect(screen.getByRole('link', { name: 'Save & exit to Quizzes' })).toHaveAttribute(
      'href',
      '/learn/coaching/quizzes',
    );
    expect(screen.getByText('Question 3 of 5')).toBeVisible();
    expect(screen.getByText('From Week 3')).toBeVisible();
    const next = screen.getByRole('button', { name: 'Next question' });
    expect(next).toBeDisabled();

    await user.click(screen.getByRole('radio', { name: /Option B/ }));
    expect(screen.getByRole('radio', { name: /Option B/ })).toBeChecked();
    expect(mockApi).toHaveBeenCalledWith(`${ATTEMPT}/answers`, {
      method: 'PUT',
      body: { questionKey: 'q3', option: 'b' },
    });
    // Still on the question they answered.
    expect(screen.getByText('Question 3 of 5')).toBeVisible();

    await user.click(screen.getByRole('button', { name: 'Previous' }));
    expect(screen.getByText('Question 2 of 5')).toBeVisible();
    expect(screen.getByRole('radio', { name: /Option B/ })).toBeChecked();
    await user.click(screen.getByRole('button', { name: 'Next question' }));
    await user.click(screen.getByRole('button', { name: 'Next question' }));
    await user.click(screen.getByRole('radio', { name: /Option A/ }));
    await user.click(screen.getByRole('button', { name: 'Next question' }));
    await user.click(screen.getByRole('radio', { name: /Option C/ }));
    await user.click(screen.getByRole('button', { name: 'Finish quiz' }));

    expect(await screen.findByRole('heading', { level: 1, name: 'Nice work, Jane' })).toBeVisible();
    expect(screen.getByText('Passed · 80%')).toBeVisible();
    expect(screen.getByText(/Your quiz average is now 87%/)).toBeVisible();
    const review = screen.getByRole('region', { name: 'Review your answers' });
    expect(within(review).getAllByRole('listitem')).toHaveLength(5);
    expect(review).toHaveTextContent('Wrong. Your answer: Fruit juice');
    expect(review).toHaveTextContent('Correct answer: Water or herbal tea');
    expect(screen.getByRole('link', { name: 'Exit to Quizzes' })).toBeVisible();
    expect(screen.getByRole('link', { name: 'Back to Week 3' })).toHaveAttribute(
      'href',
      '/learn/coaching',
    );

    answerWith({
      ...MEMBER,
      [`POST ${START}`]: makeQuizAttempt({ attemptId: 'att-4', answers: {} }),
    });
    await user.click(screen.getByRole('button', { name: 'Retake quiz' }));
    expect(await screen.findByText('Question 1 of 5')).toBeVisible();
  });

  it('encourages a retake when the quiz is not passed, and reviews a past attempt', async () => {
    await renderQuiz(
      {
        [`GET ${ATTEMPT}`]: makeQuizAttempt({
          submitted: true,
          result: makeQuizResult({
            correct: 2,
            scorePercent: 40,
            passed: false,
            quizAveragePercent: null,
          }),
        }),
      },
      'att-3',
    );

    expect(screen.getByRole('heading', { level: 1, name: 'Almost there, Jane' })).toBeVisible();
    expect(screen.getByText('Not passed yet · 40%')).toBeVisible();
    expect(screen.getByRole('link', { name: 'Retake quiz' })).toHaveAttribute(
      'href',
      '/learn/coaching/quizzes/3',
    );
  });

  it('puts a choice back when it cannot be saved, and asks for every answer', async () => {
    const user = userEvent.setup();
    await renderQuiz({
      [`POST ${START}`]: makeQuizAttempt({
        answers: { q1: 'a', q2: 'b', q3: 'c', q4: 'd', q5: 'a' },
      }),
      [`PUT ${ATTEMPT}/answers`]: new ApiError(503, { title: 'Down', status: 503 }),
      [`POST ${ATTEMPT}/submit`]: new ApiError(400, {
        title: 'Answer every question first',
        status: 400,
        code: 'answers_missing',
      }),
    });

    expect(screen.getByText('Question 5 of 5')).toBeVisible();
    await user.click(screen.getByRole('radio', { name: /Option B/ }));
    expect(await screen.findByText("We couldn't save that answer")).toBeVisible();
    expect(screen.getByRole('radio', { name: /Option A/ })).toBeChecked();

    await user.click(screen.getByRole('button', { name: 'Finish quiz' }));
    expect(await screen.findByText('Answer every question first.')).toBeVisible();
  });

  it('saves a typed short answer before finishing, and shows it unmarked', async () => {
    const user = userEvent.setup();
    const base = makeQuizAttempt();
    const questions = base.questions.map((question, index) =>
      index === 4
        ? { ...question, type: 'short_answer', prompt: 'What will you try first?', options: [] }
        : question,
    );
    const saved: Record<string, string> = { q1: 'a', q2: 'b', q3: 'c', q4: 'd' };
    const finished = makeQuizResult();
    await renderQuiz({
      [`POST ${START}`]: makeQuizAttempt({ questions, answers: { ...saved } }),
      [`PUT ${ATTEMPT}/answers`]: (body: unknown) => {
        const { questionKey, text } = body as { questionKey: string; text: string };
        saved[questionKey] = text;
        return { answers: { ...saved }, answered: 5, total: 5 };
      },
      [`POST ${ATTEMPT}/submit`]: () =>
        // Finishing only works once the typed answer is in.
        saved.q5
          ? makeQuizAttempt({
              questions,
              answers: saved,
              submitted: true,
              result: {
                ...finished,
                total: 4,
                correct: 3,
                review: [
                  ...finished.review.slice(0, 4),
                  {
                    key: 'q5',
                    type: 'short_answer',
                    prompt: 'What will you try first?',
                    yourText: 'An earlier dinner',
                    correct: null,
                    correctAnswer: null,
                    explanation: null,
                  },
                ],
              },
            })
          : new ApiError(400, { status: 400, code: 'answers_missing' }),
    });

    expect(screen.getByText('Question 5 of 5')).toBeVisible();
    const finish = screen.getByRole('button', { name: 'Finish quiz' });
    expect(finish).toBeDisabled();
    await user.type(screen.getByLabelText('Your answer'), 'An earlier dinner');
    await user.click(finish);

    expect(await screen.findByText('Your answer: An earlier dinner')).toBeVisible();
    expect(mockApi).toHaveBeenCalledWith(`${ATTEMPT}/answers`, {
      method: 'PUT',
      body: { questionKey: 'q5', text: 'An earlier dinner' },
    });
  });

  it('counts down a time limit, and lets them finish once the time is up', async () => {
    const user = userEvent.setup();
    const inAnHour = new Date(Date.now() + 60 * 60 * 1000).toISOString();
    await renderQuiz({ [`POST ${START}`]: makeQuizAttempt({ endsAt: inAnHour }) });
    expect(screen.getByText(/^(59:\d\d|1:00:0\d) left/)).toBeVisible();
    expect(screen.queryByText('No time limit · answers save as you go')).not.toBeInTheDocument();

    answerWith({
      ...MEMBER,
      [`PUT ${ATTEMPT}/answers`]: new ApiError(409, { status: 409, code: 'time_up' }),
      [`POST ${ATTEMPT}/submit`]: makeQuizAttempt({
        submitted: true,
        result: makeQuizResult({ correct: 2, scorePercent: 40, passed: false }),
      }),
    });
    await user.click(screen.getByRole('radio', { name: /Option B/ }));

    expect(await screen.findByText(/the rest counts as wrong/)).toBeVisible();
    expect(screen.queryByText("We couldn't save that answer")).not.toBeInTheDocument();
    expect(screen.getByRole('radio', { name: /Option A/ })).toBeDisabled();
    await user.click(screen.getByRole('button', { name: 'Finish quiz' }));
    expect(await screen.findByRole('heading', { name: 'Almost there, Jane' })).toBeVisible();
  });

  it('keeps the right answers back until the quiz closes', async () => {
    const result = makeQuizResult();
    await renderQuiz(
      {
        [`GET ${ATTEMPT}`]: makeQuizAttempt({
          submitted: true,
          result: {
            ...result,
            answersShownAt: '2027-02-01T12:00:00.000Z',
            review: result.review.map((item) => ({
              ...item,
              correct: null,
              correctAnswer: null,
              explanation: null,
            })),
          },
        }),
      },
      'att-3',
    );

    expect(
      screen.getByText(/The right answers show here on .*, after the quiz closes/),
    ).toBeVisible();
    expect(screen.queryByText(/Correct answer:/)).not.toBeInTheDocument();
    expect(screen.queryByText(/^Right\./)).not.toBeInTheDocument();
  });

  it('says so when every attempt has been used', async () => {
    const user = userEvent.setup();
    await renderQuiz({
      [`POST ${START}`]: makeQuizAttempt({
        submitted: true,
        result: makeQuizResult({ correct: 2, scorePercent: 40, passed: false }),
      }),
    });
    answerWith({
      ...MEMBER,
      [`POST ${START}`]: new ApiError(409, { status: 409, code: 'no_attempts_left' }),
    });
    await user.click(screen.getByRole('button', { name: 'Retake quiz' }));

    expect(await screen.findByText("You've used every attempt")).toBeVisible();
    expect(screen.queryByRole('button', { name: 'Retake quiz' })).not.toBeInTheDocument();
  });

  it('says when the quiz is not open yet', async () => {
    await renderQuiz({
      [`POST ${START}`]: new ApiError(409, {
        title: 'Not open',
        status: 409,
        code: 'quiz_not_open',
      }),
    });

    expect(screen.getByText('This quiz isn’t open yet')).toBeVisible();
    expect(screen.getByRole('link', { name: 'Back to quizzes' })).toHaveAttribute(
      'href',
      '/learn/coaching/quizzes',
    );
  });

  it('offers to try again when the quiz fails to load', async () => {
    const user = userEvent.setup();
    await renderQuiz({ [`POST ${START}`]: new ApiError(503, { title: 'Down', status: 503 }) });

    expect(screen.getByText("We couldn't load the quiz")).toBeVisible();
    answerWith({ ...MEMBER, [`POST ${START}`]: makeQuizAttempt() });
    await user.click(screen.getByRole('button', { name: 'Try again' }));
    expect(await screen.findByText('Question 3 of 5')).toBeVisible();
  });

  it('sends someone outside the program to coaching', async () => {
    answerWith({ 'GET /coaching/me': makeMe({ hold: null }) });
    renderWithClient(<QuizScreen week={3} />);

    await waitFor(() => expect(mockReplace).toHaveBeenCalledWith('/learn/coaching'));
  });
});
