import { screen, within } from '@testing-library/react';
import userEvent from '@testing-library/user-event';

import { clearGuestSession, setGuestSession } from '@/features/checkout';
import { getCurrentAccount } from '@/lib/auth';
import { renderWithClient } from '@/test/render';

import { getAssessment, getQuestions, saveAnswer } from '../api';
import { TEST_ASSESSMENT_ID, TEST_QUESTIONS, makeAssessment, makeSavedAnswer } from '../test-data';

import { QuestionScreen } from './QuestionScreen';

const mockPush = jest.fn();

jest.mock('next/navigation', () => ({
  useRouter: () => ({ push: mockPush, replace: jest.fn() }),
  useSearchParams: () => new URLSearchParams(),
}));
jest.mock('@/lib/auth', () => ({
  ...jest.requireActual('@/lib/auth'),
  getCurrentAccount: jest.fn(),
}));
jest.mock('../api', () => ({
  getQuestions: jest.fn(),
  getAssessment: jest.fn(),
  saveAnswer: jest.fn(),
}));

const mockSave = jest.mocked(saveAnswer);
const continueButton = () => screen.getByRole('button', { name: /Continue/ });

beforeEach(() => {
  jest.resetAllMocks();
  clearGuestSession();
  setGuestSession({ assessmentId: TEST_ASSESSMENT_ID, assessmentToken: 'guest-token' });
  jest.mocked(getCurrentAccount).mockResolvedValue(null);
  jest.mocked(getQuestions).mockResolvedValue(TEST_QUESTIONS);
  jest.mocked(getAssessment).mockResolvedValue(makeAssessment());
  mockSave.mockImplementation((_, key, value) => Promise.resolve(makeSavedAnswer(key, value)));
});

describe('LateEatingQuestion', () => {
  async function renderLateEating() {
    renderWithClient(<QuestionScreen questionKey="late_eating" />);
    return screen.findByRole('radiogroup', { name: 'How often do you eat late at night?' });
  }

  it('starts with nothing picked and only the end labels on a narrow card', async () => {
    const scale = await renderLateEating();

    expect(screen.getByText('Question 5 of 6 · About 30 sec left')).toBeInTheDocument();
    expect(screen.getByText('Tap how often')).toBeInTheDocument();
    expect(within(scale).getAllByRole('radio')).toHaveLength(5);
    within(scale)
      .getAllByRole('radio')
      .forEach((radio) => expect(radio).not.toBeChecked());
    expect(within(scale).getByText('Never')).not.toHaveClass('sr-only');
    expect(within(scale).getByText('Sometimes')).toHaveClass('sr-only');
    expect(continueButton()).toBeDisabled();
  });

  it('describes the pick, saves the number and moves with the arrow keys', async () => {
    const user = userEvent.setup();
    const scale = await renderLateEating();

    await user.click(within(scale).getByRole('radio', { name: 'Often' }));

    expect(screen.getByText('About 3–5 nights a week')).toBeInTheDocument();
    expect(mockSave).toHaveBeenLastCalledWith(TEST_ASSESSMENT_ID, 'late_eating', 4);

    await user.keyboard('{ArrowRight}');

    expect(within(scale).getByRole('radio', { name: 'Most nights' })).toBeChecked();
    expect(mockSave).toHaveBeenLastCalledWith(TEST_ASSESSMENT_ID, 'late_eating', 5);
    await user.click(continueButton());
    expect(mockPush).toHaveBeenCalledWith('/assessment/emotional-eating');
  });

  it('shows the saved answer when coming back', async () => {
    jest
      .mocked(getAssessment)
      .mockResolvedValue(
        makeAssessment({ answers: [{ questionKey: 'late_eating', value: 2, skipped: false }] }),
      );
    const scale = await renderLateEating();

    expect(within(scale).getByRole('radio', { name: 'Rarely' })).toBeChecked();
    expect(screen.getByText('About once a week')).toBeInTheDocument();
    expect(continueButton()).toBeEnabled();
  });
});
