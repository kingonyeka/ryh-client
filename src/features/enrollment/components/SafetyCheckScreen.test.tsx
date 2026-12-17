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

const NOT_ELIGIBLE = makeScreeningAnswer({
  eligible: false,
  reasons: ['recentSurgery'],
  validUntil: null,
});
const ALL_NO = {
  pregnantOrBreastfeeding: false,
  under18: false,
  eatingDisorder: false,
  recentSurgery: false,
};
const PREGNANT = 'Are you pregnant or breastfeeding?';
const UNDER_18 = 'Are you under 18?';
const EATING = 'Have you ever had an eating disorder?';
const SURGERY = 'Have you had surgery in the last 3 months?';

const user = userEvent.setup();
const heading = (name: string | RegExp) => screen.findByRole('heading', { level: 1, name });
/** The intro, once loaded (its skeleton has the same heading). */
const intro = () => screen.findByRole('link', { name: 'Start safety check' });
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
  follow('Start safety check');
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

  it('explains the check first, without a HIPAA claim (user)', async () => {
    renderWithClient(<SafetyCheckScreen />);

    expect(screen.getByRole('status', { name: 'Loading the safety check' })).toBeInTheDocument();
    expect(await intro()).toBeVisible();
    expect(screen.getByText('Private & secure')).toBeVisible();
    expect(screen.queryByText(/HIPAA/)).not.toBeInTheDocument();
    expect(screen.queryByText(/Already have an account/)).not.toBeInTheDocument();
    expect(screen.getByRole('link', { name: 'Back' })).toHaveAttribute(
      'href',
      '/book?option=reset',
    );
  });

  it('asks a woman five questions, one at a time, and passes her', async () => {
    renderWithClient(<SafetyCheckScreen />);
    await intro();
    follow('Start safety check');

    expect(await screen.findByText('Question 1 · About 1 min left')).toBeVisible();
    expect(continueButton()).toBeDisabled();
    await answer('What is your sex?', 'Female');
    expect(screen.getByText('Question 2 of 5 · Under a minute left')).toBeVisible();
    await answer(PREGNANT, 'No');
    await answer(UNDER_18, 'No');
    await answer(EATING, 'No');
    expect(screen.getByText('Question 5 of 5 · Last one')).toBeVisible();
    expect(submitScreening).not.toHaveBeenCalled();
    await answer(SURGERY, 'No');

    expect(await heading("You're good to go")).toBeVisible();
    expect(submitScreening).toHaveBeenCalledWith(ALL_NO);
    expect(mockUrl.query).toBe('step=result');
    expect(
      within(screen.getByRole('list', { name: 'What you answered' })).getAllByRole('listitem'),
    ).toHaveLength(5);
    expect(screen.getByRole('link', { name: 'Pick your start date' })).toHaveAttribute(
      'href',
      '/enroll/cohort',
    );
    expect(await screen.findByText(/cohorts? open$/)).toBeVisible();
    expect(mockReplace).not.toHaveBeenCalled();
  });

  it('leaves pregnancy out for a man', async () => {
    renderWithClient(<SafetyCheckScreen />);
    await start('Male');
    expect(screen.getByText('Question 2 of 4 · About 45 sec left')).toBeVisible();
    await answer(UNDER_18, 'No');
    await answer(EATING, 'No');
    await answer(SURGERY, 'No');

    expect(await heading("You're good to go")).toBeVisible();
    expect(submitScreening).toHaveBeenCalledWith(ALL_NO);
  });

  it('asks the rest after a "yes", then offers a consultation', async () => {
    jest.mocked(submitScreening).mockResolvedValue({ ...NOT_ELIGIBLE, next: 'book_consultation' });
    renderWithClient(<SafetyCheckScreen />);
    await start('Male');

    const group = await screen.findByRole('radiogroup', { name: UNDER_18 });
    await user.click(within(group).getByRole('radio', { name: 'Yes' }));
    expect(screen.getByText('Thanks for telling us')).toBeVisible();
    expect(screen.getByText(/Please answer the other questions too/)).toBeVisible();
    await user.click(continueButton());
    await answer(EATING, 'No');
    await answer(SURGERY, 'No');

    expect(await heading("Let's talk first")).toBeVisible();
    expect(submitScreening).toHaveBeenCalledWith({ ...ALL_NO, under18: true });
    expect(screen.getByRole('link', { name: 'Book a consultation' })).toHaveAttribute(
      'href',
      '/book/time?type=fit',
    );

    // Their answers are still there to change.
    follow('Change my answers');
    expect(await screen.findByRole('radio', { name: 'Male' })).toBeChecked();
  });

  it('shows the consultation to a member who already answered "yes"', async () => {
    jest.mocked(getScreening).mockResolvedValue(makeScreening(NOT_ELIGIBLE));
    renderWithClient(<SafetyCheckScreen />);

    expect(await heading("Let's talk first")).toBeVisible();
    expect(screen.getByRole('link', { name: 'Back' })).toHaveAttribute(
      'href',
      '/book?option=reset',
    );
  });

  it('sends a member who already passed straight on', async () => {
    jest.mocked(getScreening).mockResolvedValue(makeScreening());
    renderWithClient(<SafetyCheckScreen />);

    await waitFor(() => expect(mockReplace).toHaveBeenCalledWith('/enroll/cohort'));
    expect(screen.queryByRole('link')).not.toBeInTheDocument();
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

    expect(await screen.findByText("We couldn't load the safety check")).toBeVisible();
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

      expect(await heading("You're good to go")).toBeVisible();
      expect(getScreening).not.toHaveBeenCalled();
      expect(screen.getByRole('link', { name: 'Pick your start date' })).toHaveAttribute(
        'href',
        '/signup?next=%2Fenroll%2Fcohort',
      );
      expect(getPendingAnswers()).toEqual({ answers: ALL_NO, eligible: true });
      expect(JSON.stringify({ ...sessionStorage, ...localStorage })).not.toMatch(/under18/);

      // Back on the page in the same tab: how it went, not the questions again.
      unmount();
      mockUrl.query = '';
      renderWithClient(<SafetyCheckScreen />);
      expect(await heading("You're good to go")).toBeVisible();
    });
  });

  describe('after a guest signs up', () => {
    beforeEach(() => setPendingAnswers({ answers: ALL_NO, eligible: true }));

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
