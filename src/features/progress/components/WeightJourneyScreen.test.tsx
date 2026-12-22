import { screen, waitFor, within } from '@testing-library/react';
import userEvent from '@testing-library/user-event';

import { makeEnrolment, makeMe } from '@/features/enrollment/test-data';
import { api, ApiError } from '@/lib/api-client';
import { getCurrentAccount } from '@/lib/auth';
import { TEST_ACCOUNT } from '@/test/account';
import { renderWithClient } from '@/test/render';

import { NO_WEIGHT, weightEntries, weightSummary } from '../test-data';
import { WeightJourneyScreen } from './WeightJourneyScreen';

const mockPush = jest.fn();

jest.mock('next/navigation', () => ({
  useRouter: () => ({ push: mockPush, replace: jest.fn(), back: jest.fn() }),
  usePathname: () => '/progress/weight',
  useSearchParams: () => new URLSearchParams(),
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
const NOW = new Date(2027, 0, 5, 9, 2);
const ENTRIES = weightEntries(NOW);
const SAVED = {
  entry: { ...ENTRIES[0], id: 'entry-new' },
  lostKg: 7.1,
  toGoalKg: 12.9,
  streakWeeks: 7,
};

/** Week 6, its quiz open: the check-in card shows. */
function programAnswers() {
  const enrolment = makeEnrolment();
  return {
    '/coaching/me': makeMe({ hold: null, currentEnrolmentId: enrolment.id }),
    [`/coaching/enrolments/${enrolment.id}`]: {
      ...enrolment,
      weeks: enrolment.weeks.map((week) =>
        week.week === enrolment.progress.week && week.quiz
          ? { ...week, quiz: { ...week.quiz, status: 'open' } }
          : week,
      ),
    },
  };
}

type Answers = Record<string, unknown>;

function answerWith(answers: Answers, post?: (body: unknown) => unknown) {
  mockApi.mockImplementation(async (path, options) => {
    if (options?.method === 'POST' && post) return post(options.body);
    if (!(path in answers)) throw new ApiError(404, { code: 'not_found' });
    return answers[path];
  });
}

const WEIGHT_ANSWERS: Answers = {
  '/weight': weightSummary(NOW),
  '/weight/entries': { entries: ENTRIES },
};

function postCalls() {
  return mockApi.mock.calls.filter(([, options]) => options?.method === 'POST');
}

describe('WeightJourneyScreen', () => {
  beforeEach(() => {
    jest.resetAllMocks();
    window.localStorage.clear();
    jest.useFakeTimers({
      now: NOW,
      doNotFake: ['setTimeout', 'clearTimeout', 'setInterval', 'clearInterval', 'queueMicrotask'],
    });
    jest.mocked(getCurrentAccount).mockResolvedValue(TEST_ACCOUNT);
    answerWith({ ...WEIGHT_ANSWERS, ...programAnswers() });
  });

  afterEach(() => jest.useRealTimers());

  it('shows the stats, trend, milestones, recent entries and the week check-in (WJ·01)', async () => {
    renderWithClient(<WeightJourneyScreen />);

    expect(screen.getByRole('heading', { level: 1, name: 'My weight journey' })).toBeVisible();
    expect(screen.getByRole('status', { name: 'Loading your weight journey' })).toBeInTheDocument();
    await screen.findByRole('heading', { name: 'Your trend' });

    expect(screen.getByText('Week 6 of 12')).toBeVisible();
    expect(screen.getByText('105.0')).toBeVisible();
    expect(screen.getByText('Lost so far')).toBeVisible();
    expect(screen.getByText('6.1%')).toBeVisible();
    expect(screen.getByText('To goal · 85 kg')).toBeVisible();
    expect(screen.getByRole('progressbar', { name: 'Progress to your goal' })).toHaveAttribute(
      'aria-valuenow',
      '32',
    );
    expect(screen.getByRole('figure')).toHaveTextContent(/From 105\.0 kg on .* to 98\.6 kg on/);

    const milestones = within(screen.getByRole('list', { name: 'Milestones' }));
    expect(milestones.getAllByText('Done')).toHaveLength(3);
    expect(milestones.getByText('Next')).toBeVisible();
    expect(milestones.getByText('4.1 kg to go')).toBeVisible();

    const recent = within(screen.getByRole('region', { name: 'Recent entries' }));
    expect(recent.getAllByRole('listitem')).toHaveLength(4);
    expect(recent.getByRole('link', { name: 'See all entries' })).toHaveAttribute(
      'href',
      '/progress/weight/entries',
    );

    const checkIn = within(screen.getByRole('region', { name: 'Week 6 check-in' }));
    expect(checkIn.getByRole('link', { name: 'Weekly check-in' })).toHaveAttribute(
      'href',
      '/learn/coaching/quizzes/6',
    );
  });

  it('logs a weight and opens "Logged" (WJ·02)', async () => {
    const user = userEvent.setup({ advanceTimers: jest.advanceTimersByTime });
    answerWith({ ...WEIGHT_ANSWERS, ...programAnswers() }, () => SAVED);
    renderWithClient(<WeightJourneyScreen />);
    await screen.findByRole('heading', { name: 'Your trend' });

    await user.click(screen.getByRole('button', { name: 'Log new weight' }));
    const drawer = within(await screen.findByRole('dialog', { name: 'Log your weight' }));
    await user.type(drawer.getByLabelText('Weight in kg'), '97.9');
    expect(drawer.getByText(/0\.7 kg less than .* · nice and steady/)).toBeVisible();
    expect(drawer.getByLabelText('Date')).toHaveDisplayValue('Today · Tue 5 Jan');
    expect(drawer.getByLabelText('Time')).toHaveDisplayValue('9:00 AM');
    await user.type(drawer.getByRole('textbox', { name: 'Waist in cm, optional' }), '105');
    await user.click(drawer.getByRole('button', { name: 'Good' }));
    await user.type(drawer.getByRole('textbox', { name: 'Note, optional' }), 'Slept well');
    await user.click(drawer.getByRole('button', { name: /Save entry/ }));

    await waitFor(() =>
      expect(mockPush).toHaveBeenCalledWith('/progress/weight/logged?entry=entry-new'),
    );
    const [[path, options]] = postCalls() as [[string, { body: unknown; idempotencyKey: string }]];
    expect(path).toBe('/weight/entries');
    expect(options.body).toEqual({
      weightKg: 97.9,
      takenAt: new Date(2027, 0, 5, 9, 0).toISOString(),
      waistCm: 105,
      feeling: 'good',
      note: 'Slept well',
    });
    expect(options.idempotencyKey).toEqual(expect.any(String));
  });

  it('asks before saving a big change, then saves it with the same key (WJ·03)', async () => {
    const user = userEvent.setup({ advanceTimers: jest.advanceTimersByTime });
    answerWith({ ...WEIGHT_ANSWERS, ...programAnswers() }, (body) => {
      if ((body as { confirmed?: boolean }).confirmed) return SAVED;
      throw new ApiError(422, { code: 'weight_check', changeKg: -4, lastWeightKg: 98.6 });
    });
    renderWithClient(<WeightJourneyScreen />);
    await screen.findByRole('heading', { name: 'Your trend' });

    await user.click(screen.getByRole('button', { name: 'Log new weight' }));
    const drawer = within(await screen.findByRole('dialog', { name: 'Log your weight' }));
    await user.type(drawer.getByLabelText('Weight in kg'), '94.6');
    await user.click(drawer.getByRole('button', { name: /Save entry/ }));

    const check = await drawer.findByRole('alert');
    expect(check).toHaveTextContent(
      "Quick checkThat's 4.0 kg less than your last entry (98.6 kg) — did you mean 98.6?",
    );
    expect(drawer.getByLabelText('Weight in kg')).toHaveAttribute('aria-invalid', 'true');
    expect(drawer.getByRole('button', { name: /Save entry/ })).toBeDisabled();

    await user.click(within(check).getByRole('button', { name: 'Fix it' }));
    expect(drawer.queryByRole('alert')).not.toBeInTheDocument();
    expect(drawer.getByLabelText('Weight in kg')).toHaveFocus();

    await user.click(drawer.getByRole('button', { name: /Save entry/ }));
    await user.click(await drawer.findByRole('button', { name: "Yes, it's correct" }));
    await waitFor(() => expect(mockPush).toHaveBeenCalled());

    const calls = postCalls() as [
      string,
      { body: { confirmed?: boolean }; idempotencyKey: string },
    ][];
    expect(calls).toHaveLength(3);
    expect(calls[2]?.[1].body.confirmed).toBe(true);
    expect(new Set(calls.map(([, options]) => options.idempotencyKey)).size).toBe(1);
  });

  it('checks the weight before sending, and says when saving fails', async () => {
    const user = userEvent.setup({ advanceTimers: jest.advanceTimersByTime });
    answerWith({ ...WEIGHT_ANSWERS, ...programAnswers() }, () => {
      throw new TypeError('Failed to fetch');
    });
    renderWithClient(<WeightJourneyScreen />);
    await screen.findByRole('heading', { name: 'Your trend' });

    await user.click(screen.getByRole('button', { name: 'Log new weight' }));
    const drawer = within(await screen.findByRole('dialog', { name: 'Log your weight' }));
    await user.click(drawer.getByRole('button', { name: /Save entry/ }));
    expect(drawer.getByText('Enter your weight')).toBeVisible();
    expect(postCalls()).toHaveLength(0);

    await user.type(drawer.getByLabelText('Weight in kg'), '97.9');
    await user.click(drawer.getByRole('button', { name: /Save entry/ }));
    expect(await drawer.findByText("We couldn't save your entry")).toBeVisible();

    await user.click(drawer.getByRole('button', { name: 'Cancel' }));
    expect(screen.queryByRole('dialog')).not.toBeInTheDocument();
  });

  it('switches to pounds, converting what was typed, and remembers it', async () => {
    const user = userEvent.setup({ advanceTimers: jest.advanceTimersByTime });
    renderWithClient(<WeightJourneyScreen />);
    await screen.findByRole('heading', { name: 'Your trend' });

    await user.click(screen.getByRole('button', { name: 'Log new weight' }));
    const drawer = within(await screen.findByRole('dialog', { name: 'Log your weight' }));
    await user.type(drawer.getByLabelText('Weight in kg'), '98.6');
    await user.click(drawer.getByRole('radio', { name: 'lb' }));

    expect(drawer.getByLabelText('Weight in lb')).toHaveValue('217.4');
    expect(window.localStorage.getItem('ryh.weightUnit')).toBe('lb');
    expect(screen.getByText('Lost so far').closest('div')?.parentElement).toHaveTextContent(
      '14.1lb',
    );
  });

  it('asks for a first weight when there is none (not designed)', async () => {
    const user = userEvent.setup({ advanceTimers: jest.advanceTimersByTime });
    answerWith({
      '/weight': NO_WEIGHT,
      '/weight/entries': { entries: [] },
      '/coaching/me': makeMe({ hold: null }),
    });
    renderWithClient(<WeightJourneyScreen />);

    expect(await screen.findByRole('heading', { name: 'Log your first weight' })).toBeVisible();
    expect(screen.queryByText(/Week \d+ of/)).not.toBeInTheDocument();
    expect(screen.getByText('Your progress')).toBeVisible();

    await user.click(screen.getByRole('button', { name: 'Log your weight' }));
    expect(await screen.findByRole('dialog', { name: 'Log your weight' })).toBeVisible();
  });

  it('hides the check-in outside the program and draws a short journey without a chart', async () => {
    answerWith({
      '/weight': { ...weightSummary(NOW), goal: null },
      '/weight/entries': { entries: ENTRIES.slice(0, 1) },
      '/coaching/me': makeMe({ hold: null }),
    });
    renderWithClient(<WeightJourneyScreen />);

    await screen.findByRole('heading', { name: 'Your trend' });
    expect(screen.queryByRole('region', { name: /check-in/ })).not.toBeInTheDocument();
    expect(screen.queryByText(/To goal/)).not.toBeInTheDocument();
  });

  it('offers to try again when the journey fails to load', async () => {
    const user = userEvent.setup({ advanceTimers: jest.advanceTimersByTime });
    answerWith(programAnswers());
    renderWithClient(<WeightJourneyScreen />);

    expect(
      await screen.findByRole('heading', { name: "We couldn't load your weight journey" }),
    ).toBeVisible();
    answerWith({ ...WEIGHT_ANSWERS, ...programAnswers() });
    await user.click(screen.getByRole('button', { name: 'Try again' }));
    expect(await screen.findByRole('heading', { name: 'Your trend' })).toBeVisible();
  });
});
