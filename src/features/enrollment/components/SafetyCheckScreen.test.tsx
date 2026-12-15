import { screen, waitFor, within } from '@testing-library/react';
import userEvent from '@testing-library/user-event';

import { getCurrentAccount } from '@/lib/auth';
import { TEST_ACCOUNT } from '@/test/account';
import { renderWithClient } from '@/test/render';

import { getScreening, submitScreening } from '../api';
import { makeScreening, makeScreeningAnswer } from '../test-data';
import { SafetyCheckScreen } from './SafetyCheckScreen';

const mockReplace = jest.fn();

jest.mock('next/navigation', () => ({
  useRouter: () => ({ push: jest.fn(), replace: mockReplace }),
}));
jest.mock('@/lib/auth', () => ({
  ...jest.requireActual('@/lib/auth'),
  getCurrentAccount: jest.fn(),
}));
jest.mock('../api', () => ({ getScreening: jest.fn(), submitScreening: jest.fn() }));

const NOT_ELIGIBLE = makeScreeningAnswer({
  eligible: false,
  reasons: ['recentSurgery'],
  validUntil: null,
});

const question = (name: string) => screen.getByRole('radiogroup', { name });
const continueButton = () => screen.getByRole('button', { name: /Continue/ });

async function answerAll(user: ReturnType<typeof userEvent.setup>, yesTo?: string) {
  for (const name of [
    'Are you pregnant or breastfeeding?',
    'Are you under 18?',
    'Have you ever had an eating disorder?',
    'Have you had surgery in the last 3 months?',
  ]) {
    await user.click(
      within(question(name)).getByRole('radio', { name: name === yesTo ? 'Yes' : 'No' }),
    );
  }
}

describe('SafetyCheckScreen', () => {
  beforeEach(() => {
    jest.resetAllMocks();
    jest.mocked(getCurrentAccount).mockResolvedValue(TEST_ACCOUNT);
    jest.mocked(getScreening).mockResolvedValue(makeScreening(null));
  });

  it('asks the four questions and waits for every answer', async () => {
    const user = userEvent.setup();
    renderWithClient(<SafetyCheckScreen />);

    expect(screen.getByRole('status', { name: 'Loading the questions' })).toBeInTheDocument();
    expect(
      await screen.findByRole('radiogroup', { name: 'Are you pregnant or breastfeeding?' }),
    ).toBeInTheDocument();
    expect(screen.getByRole('heading', { level: 1, name: 'Before you start' })).toBeVisible();
    expect(screen.getAllByRole('radiogroup')).toHaveLength(4);
    expect(screen.getByRole('link', { name: /Back to options/ })).toHaveAttribute(
      'href',
      '/book?option=reset',
    );
    expect(continueButton()).toBeDisabled();

    await user.click(within(question('Are you under 18?')).getByRole('radio', { name: 'No' }));
    expect(continueButton()).toBeDisabled();
  });

  it('sends "no" to everything, then goes on to the start dates', async () => {
    const user = userEvent.setup();
    jest.mocked(submitScreening).mockResolvedValue({
      ...makeScreeningAnswer({ id: 'scr-2' }),
      next: 'choose_cohort',
    });
    renderWithClient(<SafetyCheckScreen />);
    await screen.findAllByRole('radiogroup');

    await answerAll(user);
    await user.click(continueButton());

    expect(submitScreening).toHaveBeenCalledWith({
      pregnantOrBreastfeeding: false,
      under18: false,
      eatingDisorder: false,
      recentSurgery: false,
    });
    await waitFor(() => expect(mockReplace).toHaveBeenCalledWith('/enroll/cohort'));
  });

  it('offers a consultation after any "yes", and another go at the answers', async () => {
    const user = userEvent.setup();
    jest.mocked(submitScreening).mockResolvedValue({ ...NOT_ELIGIBLE, next: 'book_consultation' });
    renderWithClient(<SafetyCheckScreen />);
    await screen.findAllByRole('radiogroup');

    await answerAll(user, 'Have you had surgery in the last 3 months?');
    await user.click(continueButton());

    expect(await screen.findByRole('heading', { name: "Let's talk first" })).toBeVisible();
    expect(screen.getByRole('link', { name: 'Book a Fit Consultation' })).toHaveAttribute(
      'href',
      '/book/time?type=fit',
    );
    expect(mockReplace).not.toHaveBeenCalled();

    await user.click(screen.getByRole('button', { name: 'Change my answers' }));
    expect(screen.getAllByRole('radiogroup')).toHaveLength(4);
    expect(continueButton()).toBeDisabled();
  });

  it('shows the consultation card to someone who already answered "yes"', async () => {
    jest.mocked(getScreening).mockResolvedValue(makeScreening(NOT_ELIGIBLE));
    renderWithClient(<SafetyCheckScreen />);

    expect(await screen.findByRole('heading', { name: "Let's talk first" })).toBeVisible();
    expect(screen.queryByRole('radiogroup')).not.toBeInTheDocument();
  });

  it('sends someone who already passed straight on', async () => {
    jest.mocked(getScreening).mockResolvedValue(makeScreening());
    renderWithClient(<SafetyCheckScreen />);

    await waitFor(() => expect(mockReplace).toHaveBeenCalledWith('/enroll/cohort'));
    expect(screen.queryByRole('radiogroup')).not.toBeInTheDocument();
  });

  it('says when the answers were not sent, keeping them', async () => {
    const user = userEvent.setup();
    jest.mocked(submitScreening).mockRejectedValue(new TypeError('Failed to fetch'));
    renderWithClient(<SafetyCheckScreen />);
    await screen.findAllByRole('radiogroup');

    await answerAll(user);
    await user.click(continueButton());

    expect(await screen.findByRole('alert')).toHaveTextContent("Your answers weren't sent");
    expect(within(question('Are you under 18?')).getByRole('radio', { name: 'No' })).toBeChecked();
  });

  it('lets people try again when the questions fail to load', async () => {
    const user = userEvent.setup();
    jest.mocked(getScreening).mockRejectedValueOnce(new TypeError('Failed to fetch'));
    renderWithClient(<SafetyCheckScreen />);

    expect(await screen.findByText("We couldn't load the questions")).toBeInTheDocument();
    await user.click(screen.getByRole('button', { name: 'Try again' }));

    expect(await screen.findAllByRole('radiogroup')).toHaveLength(4);
  });

  it('sends signed-out people to sign up first', async () => {
    jest.mocked(getCurrentAccount).mockResolvedValue(null);
    renderWithClient(<SafetyCheckScreen />);

    await waitFor(() =>
      expect(mockReplace).toHaveBeenCalledWith('/signup?next=%2Fenroll%2Fcohort'),
    );
    expect(getScreening).not.toHaveBeenCalled();
  });
});
