import { act, screen, waitFor, within } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { useSyncExternalStore } from 'react';

import { getProducts } from '@/features/checkout/api';
import { ApiError } from '@/lib/api-client';
import { getCurrentAccount } from '@/lib/auth';
import { TEST_ACCOUNT } from '@/test/account';
import { renderWithClient } from '@/test/render';

import { getCohorts, getScreening, submitScreening } from '../api';
import { getPendingAnswers, setPendingAnswers } from '../pending-answers';
import { makeScreening, makeScreeningAnswer, TEST_COHORTS } from '../test-data';
import { SafetyCheckScreen } from './SafetyCheckScreen';

const mockReplace = jest.fn();

/** The URL's `?step=`, so Continue really moves from question to question. */
const mockUrl = {
  query: '',
  listeners: new Set<() => void>(),
  go(href: string) {
    this.query = href.split('?')[1] ?? '';
    this.listeners.forEach((listener) => listener());
  },
};

jest.mock('next/navigation', () => {
  const router = {
    push: (href: string) => mockUrl.go(href),
    replace: (href: string) => mockReplace(href),
  };
  return {
    useRouter: () => router,
    useSearchParams: () => {
      const query = useSyncExternalStore(
        (listener) => {
          mockUrl.listeners.add(listener);
          return () => mockUrl.listeners.delete(listener);
        },
        () => mockUrl.query,
      );
      return new URLSearchParams(query);
    },
  };
});
jest.mock('@/lib/auth', () => ({
  ...jest.requireActual('@/lib/auth'),
  getCurrentAccount: jest.fn(),
}));
jest.mock('@/features/checkout/api', () => ({ getProducts: jest.fn() }));
jest.mock('../api', () => ({
  getScreening: jest.fn(),
  submitScreening: jest.fn(),
  getCohorts: jest.fn(),
}));

const ANSWERED_YES = makeScreeningAnswer({
  answers: { under18: false, eatingDisorder: false, recentSurgery: true },
  flags: ['recentSurgery'],
});
const ALL_NO = { under18: false, eatingDisorder: false, recentSurgery: false };
const UNDER_18 = 'Are you under 18?';
const EATING = 'Have you ever had an eating disorder?';
const SURGERY = 'Have you had surgery in the last 3 months?';

const user = userEvent.setup();
const heading = (name: string | RegExp) => screen.findByRole('heading', { level: 1, name });
/** The intro, once loaded (its skeleton has the same heading). */
const intro = () => screen.findByRole('link', { name: 'Answer the questions' });
const continueButton = () => screen.getByRole('button', { name: 'Continue' });
/** Follows a link on the page (links aren't navigated in these tests). */
const follow = (name: string) =>
  act(() => mockUrl.go(screen.getByRole('link', { name }).getAttribute('href') ?? ''));

async function answer(title: string, option: string) {
  const group = await screen.findByRole('radiogroup', { name: title });
  await user.click(within(group).getByRole('radio', { name: option }));
  await user.click(continueButton());
}

async function start(sex: 'Male' | 'Female') {
  await intro();
  follow('Answer the questions');
  await answer('What is your sex?', sex);
}

describe('SafetyCheckScreen', () => {
  beforeEach(() => {
    jest.resetAllMocks();
    mockUrl.query = '';
    setPendingAnswers(null);
    jest.mocked(getCurrentAccount).mockResolvedValue(TEST_ACCOUNT);
    jest.mocked(getScreening).mockResolvedValue(makeScreening(null));
    jest.mocked(getCohorts).mockResolvedValue(TEST_COHORTS);
    jest.mocked(getProducts).mockResolvedValue([]);
    jest.mocked(submitScreening).mockResolvedValue({
      ...makeScreeningAnswer({ id: 'scr-2' }),
      next: 'choose_cohort',
    });
  });

  it('explains the questions first, without a HIPAA claim (user)', async () => {
    renderWithClient(<SafetyCheckScreen />);

    expect(screen.getByRole('status', { name: 'Loading the questions' })).toBeInTheDocument();
    expect(await intro()).toBeVisible();
    expect(screen.getByText('Private & secure')).toBeVisible();
    expect(screen.queryByText(/HIPAA/)).not.toBeInTheDocument();
    expect(screen.queryByText(/Already have an account/)).not.toBeInTheDocument();
    expect(screen.getByRole('link', { name: 'Back' })).toHaveAttribute(
      'href',
      '/book?option=reset',
    );
  });

  it('asks four questions, one at a time, and sends the three the API takes', async () => {
    renderWithClient(<SafetyCheckScreen />);
    await intro();
    follow('Answer the questions');

    expect(await screen.findByText('Question 1 · About 1 min left')).toBeVisible();
    expect(continueButton()).toBeDisabled();
    // Joining is the one way on: no consultation offered here (user, 2026-12-24).
    expect(screen.queryByRole('link', { name: /consultation/i })).not.toBeInTheDocument();
    await answer('What is your sex?', 'Female');
    expect(screen.getByText('Question 2 of 4 · About 45 sec left')).toBeVisible();
    await answer(UNDER_18, 'No');
    await answer(EATING, 'No');
    expect(screen.getByText('Question 4 of 4 · Last one')).toBeVisible();
    expect(submitScreening).not.toHaveBeenCalled();
    await answer(SURGERY, 'No');

    expect(await heading("You're all set")).toBeVisible();
    expect(submitScreening).toHaveBeenCalledWith(ALL_NO);
    expect(mockUrl.query).toBe('step=result');
    expect(
      within(screen.getByRole('list', { name: 'What you answered' })).getAllByRole('listitem'),
    ).toHaveLength(4);
    // Up next is the next cohort: its date is set, not picked (user, 2026-12-24).
    expect(await screen.findByText('4 places left')).toBeVisible();
    expect(screen.getByText('Starts Mon, Jan 11')).toBeVisible();
    expect(screen.queryByText(/start date/i)).not.toBeInTheDocument();
    expect(screen.getByRole('link', { name: 'Join the January cohort' })).toHaveAttribute(
      'href',
      '/enroll/cohort',
    );
    expect(mockReplace).not.toHaveBeenCalled();
  });

  it('asks the rest after a "yes", then goes on to the start dates (feedback round 5)', async () => {
    jest.mocked(submitScreening).mockResolvedValue({ ...ANSWERED_YES, next: 'choose_cohort' });
    renderWithClient(<SafetyCheckScreen />);
    await start('Male');

    const group = await screen.findByRole('radiogroup', { name: UNDER_18 });
    await user.click(within(group).getByRole('radio', { name: 'Yes' }));
    expect(screen.getByText('Thanks for telling us')).toBeVisible();
    expect(screen.getByText(/Dr. Dieter will take this into account/)).toBeVisible();
    await user.click(continueButton());
    await answer(EATING, 'No');
    await answer(SURGERY, 'No');

    // A "yes" no longer stops anyone: same result as everyone else.
    expect(await heading("You're all set")).toBeVisible();
    expect(submitScreening).toHaveBeenCalledWith({ ...ALL_NO, under18: true });
    expect(screen.queryByText("Let's talk first")).not.toBeInTheDocument();
  });

  it('sends a member who already answered "yes" straight on too', async () => {
    jest.mocked(getScreening).mockResolvedValue(makeScreening(ANSWERED_YES));
    renderWithClient(<SafetyCheckScreen />);

    await waitFor(() => expect(mockReplace).toHaveBeenCalledWith('/enroll/cohort'));
  });

  it('sends a member who already passed straight on', async () => {
    jest.mocked(getScreening).mockResolvedValue(makeScreening());
    renderWithClient(<SafetyCheckScreen />);

    await waitFor(() => expect(mockReplace).toHaveBeenCalledWith('/enroll/cohort'));
    expect(screen.queryByRole('link')).not.toBeInTheDocument();
  });

  it('keeps the page that opened the check, so every Back can return there', async () => {
    mockUrl.query = 'from=%2Fcoaching';
    renderWithClient(<SafetyCheckScreen />);
    await intro();
    expect(screen.getByRole('link', { name: 'Back' })).toHaveAttribute('href', '/coaching');

    await start('Female');
    expect(screen.getByRole('link', { name: 'Back' })).toHaveAttribute(
      'href',
      '/enroll/check?step=sex&from=%2Fcoaching',
    );
    await answer(UNDER_18, 'No');
    await answer(EATING, 'No');
    await answer(SURGERY, 'No');

    expect(await heading("You're all set")).toBeVisible();
    expect(screen.getByRole('link', { name: 'Back' })).toHaveAttribute(
      'href',
      '/enroll/check?step=surgery&from=%2Fcoaching',
    );
    expect(screen.getByRole('link', { name: 'Join the January cohort' })).toHaveAttribute(
      'href',
      '/enroll/cohort?from=%2Fcoaching',
    );
  });

  it('keeps it when a member who already passed goes straight on', async () => {
    mockUrl.query = 'from=%2Flearn%2Fcoaching';
    jest.mocked(getScreening).mockResolvedValue(makeScreening());
    renderWithClient(<SafetyCheckScreen />);

    await waitFor(() =>
      expect(mockReplace).toHaveBeenCalledWith('/enroll/cohort?from=%2Flearn%2Fcoaching'),
    );
  });

  it('goes back to the options when "from" would leave the site', async () => {
    mockUrl.query = 'from=%2F%2Fevil.example';
    renderWithClient(<SafetyCheckScreen />);
    await intro();
    expect(screen.getByRole('link', { name: 'Back' })).toHaveAttribute(
      'href',
      '/book?option=reset',
    );
  });

  it('starts again after a refresh, which forgets the answers', async () => {
    mockUrl.query = 'step=surgery';
    renderWithClient(<SafetyCheckScreen />);
    expect(await intro()).toBeVisible();
  });

  it('says when the answers were not sent, keeping them', async () => {
    jest.mocked(submitScreening).mockRejectedValue(new TypeError('Failed to fetch'));
    renderWithClient(<SafetyCheckScreen />);
    await start('Male');
    await answer(UNDER_18, 'No');
    await answer(EATING, 'No');
    await answer(SURGERY, 'No');

    expect(await screen.findByRole('alert')).toHaveTextContent("Your answers weren't sent");
    expect(screen.getByRole('radio', { name: 'No' })).toBeChecked();
    await user.click(screen.getByRole('radio', { name: 'Yes' }));
    expect(screen.queryByRole('alert')).not.toBeInTheDocument();
  });

  it('lets people try again when it fails to load', async () => {
    jest.mocked(getScreening).mockRejectedValueOnce(new ApiError(500, {}));
    renderWithClient(<SafetyCheckScreen />);

    expect(await screen.findByText("We couldn't load the questions")).toBeVisible();
    await user.click(screen.getByRole('button', { name: 'Try again' }));
    expect(await intro()).toBeVisible();
  });

  describe('for a guest', () => {
    beforeEach(() => jest.mocked(getCurrentAccount).mockResolvedValue(null));

    it('asks before they sign up, and keeps the answers in memory only', async () => {
      const { unmount } = renderWithClient(<SafetyCheckScreen />);
      await intro();
      expect(screen.getByRole('link', { name: /^Log in/ })).toHaveAttribute(
        'href',
        '/login?next=%2Fenroll%2Fcheck',
      );
      await start('Male');
      await answer(UNDER_18, 'No');
      await answer(EATING, 'No');
      await answer(SURGERY, 'No');

      expect(await heading("You're all set")).toBeVisible();
      expect(getScreening).not.toHaveBeenCalled();
      expect(screen.getByRole('link', { name: 'Join the January cohort' })).toHaveAttribute(
        'href',
        '/signup?next=%2Fenroll%2Fcohort',
      );
      expect(getPendingAnswers()).toEqual({ answers: ALL_NO });
      expect(JSON.stringify({ ...sessionStorage, ...localStorage })).not.toMatch(/under18/);

      // Back on the page in the same tab: how it went, not the questions again.
      unmount();
      mockUrl.query = '';
      renderWithClient(<SafetyCheckScreen />);
      expect(await heading("You're all set")).toBeVisible();
    });

    it('keeps the page that opened the check through logging in or signing up', async () => {
      mockUrl.query = 'from=%2Fcoaching';
      renderWithClient(<SafetyCheckScreen />);
      await intro();
      expect(screen.getByRole('link', { name: /^Log in/ })).toHaveAttribute(
        'href',
        '/login?next=%2Fenroll%2Fcheck%3Ffrom%3D%252Fcoaching',
      );
      await start('Male');
      await answer(UNDER_18, 'No');
      await answer(EATING, 'No');
      await answer(SURGERY, 'No');

      expect(await heading("You're all set")).toBeVisible();
      expect(screen.getByRole('link', { name: 'Join the January cohort' })).toHaveAttribute(
        'href',
        '/signup?next=%2Fenroll%2Fcohort%3Ffrom%3D%252Fcoaching',
      );
    });
  });

  describe('after a guest signs up', () => {
    beforeEach(() => setPendingAnswers({ answers: ALL_NO }));

    it('sends the answers again for their account, then goes on', async () => {
      renderWithClient(<SafetyCheckScreen />);

      await waitFor(() => expect(mockReplace).toHaveBeenCalledWith('/enroll/cohort'));
      expect(submitScreening).toHaveBeenCalledTimes(1);
      expect(submitScreening).toHaveBeenCalledWith(ALL_NO);
      expect(getPendingAnswers()).toBeNull();
    });

    it('can send them again when that fails', async () => {
      jest.mocked(submitScreening).mockRejectedValueOnce(new ApiError(500, {}));
      renderWithClient(<SafetyCheckScreen />);

      await user.click(await screen.findByRole('button', { name: 'Try again' }));
      await waitFor(() => expect(mockReplace).toHaveBeenCalledWith('/enroll/cohort'));
      expect(submitScreening).toHaveBeenCalledTimes(2);
    });
  });
});
