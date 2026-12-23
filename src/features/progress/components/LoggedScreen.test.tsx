import { screen, within } from '@testing-library/react';
import userEvent from '@testing-library/user-event';

import { makeEnrolment, makeMe } from '@/features/enrollment/test-data';
import { api, ApiError } from '@/lib/api-client';
import { getCurrentAccount } from '@/lib/auth';
import { TEST_ACCOUNT } from '@/test/account';
import { renderWithClient } from '@/test/render';

import { weightEntries, weightSummary } from '../test-data';
import { LoggedScreen } from './LoggedScreen';

jest.mock('next/navigation', () => ({
  useRouter: () => ({ push: jest.fn(), replace: jest.fn(), back: jest.fn() }),
  usePathname: () => '/progress/weight/logged',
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
const NEWEST = ENTRIES[0]?.id ?? '';

function answerWith(answers: Record<string, unknown>) {
  mockApi.mockImplementation(async (path) => {
    if (!(path in answers)) throw new ApiError(404, { code: 'not_found' });
    return answers[path];
  });
}

const WEIGHT = { '/weight': weightSummary(NOW), '/weight/entries': { entries: ENTRIES } };

function inProgram() {
  const enrolment = makeEnrolment();
  return {
    '/coaching/me': makeMe({ hold: null, currentEnrolmentId: enrolment.id }),
    [`/coaching/enrolments/${enrolment.id}`]: {
      ...enrolment,
      weeks: enrolment.weeks.map((week) =>
        week.quiz ? { ...week, quiz: { ...week.quiz, status: 'open' } } : week,
      ),
    },
  };
}

describe('LoggedScreen', () => {
  beforeEach(() => {
    jest.resetAllMocks();
    window.localStorage.clear();
    jest.useFakeTimers({
      now: NOW,
      doNotFake: ['setTimeout', 'clearTimeout', 'setInterval', 'clearInterval', 'queueMicrotask'],
    });
    jest.mocked(getCurrentAccount).mockResolvedValue(TEST_ACCOUNT);
    answerWith({ ...WEIGHT, ...inProgram() });
  });

  afterEach(() => jest.useRealTimers());

  it('celebrates the entry with its change, totals, streak and the check-in (WJ·04)', async () => {
    renderWithClient(<LoggedScreen entryId={NEWEST} />);

    expect(screen.getByRole('status', { name: 'Loading your entry' })).toBeInTheDocument();
    expect(
      await screen.findByRole('heading', { level: 1, name: /^Logged — 1\.0 kg down since \w{3}$/ }),
    ).toBeVisible();
    expect(screen.getByText('New lowest weight')).toBeVisible();
    expect(screen.getByText(/^Yesterday · .* · 7:35 AM$/)).toBeVisible();

    const totals = within(screen.getByRole('region', { name: 'Your new totals' }));
    expect(totals.getByText('6.4 kg')).toBeVisible();
    expect(totals.getByText(/lost · 6\.1%/)).toBeVisible();
    expect(screen.getByRole('region', { name: 'Logging streak' })).toHaveTextContent(
      '6 weeks of logging',
    );
    const next = within(await screen.findByRole('region', { name: 'Next up' }));
    expect(await next.findByRole('link', { name: 'Start check-in' })).toHaveAttribute(
      'href',
      '/learn/coaching/quizzes/6',
    );
    expect(screen.getByRole('link', { name: 'Back to my journey' })).toHaveAttribute(
      'href',
      '/progress/weight',
    );
  });

  it('points to the next weigh-in outside the program, and greets a first weigh-in', async () => {
    const first = ENTRIES.at(-1)?.id ?? '';
    answerWith({ ...WEIGHT, '/coaching/me': makeMe({ hold: null }) });
    renderWithClient(<LoggedScreen entryId={first} />);

    expect(
      await screen.findByRole('heading', { level: 1, name: 'Logged — your first weigh-in' }),
    ).toBeVisible();
    expect(screen.queryByText('New lowest weight')).not.toBeInTheDocument();
    const next = within(screen.getByRole('region', { name: 'Next up' }));
    expect(next.getByRole('heading', { name: 'Weigh in again next week' })).toBeVisible();
    expect(next.getByRole('link', { name: 'See your trend' })).toHaveAttribute(
      'href',
      '/progress/weight',
    );
  });

  it('says when the entry is gone, and offers to try again when loading fails', async () => {
    const user = userEvent.setup({ advanceTimers: jest.advanceTimersByTime });
    const { unmount } = renderWithClient(<LoggedScreen entryId="gone" />);
    expect(
      await screen.findByRole('heading', { name: "That entry isn't here any more" }),
    ).toBeVisible();
    unmount();

    answerWith(inProgram());
    renderWithClient(<LoggedScreen entryId={NEWEST} />);
    expect(
      await screen.findByRole('heading', { name: "We couldn't load your entry" }),
    ).toBeVisible();
    answerWith({ ...WEIGHT, ...inProgram() });
    await user.click(screen.getByRole('button', { name: 'Try again' }));
    expect(await screen.findByRole('heading', { level: 1, name: /^Logged/ })).toBeVisible();
  });
});
