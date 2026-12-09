import { screen, waitFor, within } from '@testing-library/react';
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

async function renderBloodPressure() {
  renderWithClient(<QuestionScreen questionKey="high_blood_pressure" />);
  await screen.findByRole('heading', { level: 1, name: 'Do you have high blood pressure?' });
}

const mainAnswer = (name: string) =>
  within(screen.getByRole('radiogroup', { name: 'Do you have high blood pressure?' })).getByRole(
    'radio',
    { name },
  );

const followUp = () => screen.queryByRole('radiogroup', { name: 'Do you take medication for it?' });

describe('BloodPressureQuestion', () => {
  beforeEach(() => {
    jest.resetAllMocks();
    clearGuestSession();
    setGuestSession({ assessmentId: TEST_ASSESSMENT_ID, assessmentToken: 'guest-token' });
    jest.mocked(getCurrentAccount).mockResolvedValue(null);
    jest.mocked(getQuestions).mockResolvedValue(TEST_QUESTIONS);
    jest.mocked(getAssessment).mockResolvedValue(makeAssessment());
    mockSave.mockImplementation((_, key, value) => Promise.resolve(makeSavedAnswer(key, value)));
  });

  it('asks yes or no, with a hint, and no follow-up yet', async () => {
    await renderBloodPressure();

    expect(screen.getByText('Question 4 of 6 · About 1 min left')).toBeInTheDocument();
    expect(
      screen.getByRole('radiogroup', { name: 'Do you have high blood pressure?' }),
    ).toBeInTheDocument();
    expect(screen.getByText(/you can mention it on the call/)).toBeInTheDocument();
    expect(followUp()).not.toBeInTheDocument();
    expect(screen.getByRole('button', { name: /Continue/ })).toBeDisabled();
  });

  it('saves "no" at once and moves on', async () => {
    const user = userEvent.setup();
    await renderBloodPressure();

    await user.click(screen.getByRole('radio', { name: 'No' }));

    expect(mockSave).toHaveBeenCalledWith(TEST_ASSESSMENT_ID, 'high_blood_pressure', {
      answer: 'no',
    });
    await user.click(screen.getByRole('button', { name: /Continue/ }));
    expect(mockPush).toHaveBeenCalledWith('/assessment/late-eating');
  });

  it('asks about medication after "yes", and the name only when prescribed', async () => {
    const user = userEvent.setup();
    await renderBloodPressure();

    await user.click(screen.getByRole('radio', { name: 'Yes' }));
    expect(mockSave).toHaveBeenLastCalledWith(TEST_ASSESSMENT_ID, 'high_blood_pressure', {
      answer: 'yes',
    });
    expect(followUp()).toBeInTheDocument();
    expect(screen.queryByLabelText('Which one? (optional)')).not.toBeInTheDocument();

    await user.click(screen.getByRole('radio', { name: 'Yes, prescribed' }));
    await user.type(
      screen.getByLabelText('Which one? (optional)'),
      '  Lisinopril, 10 mg once a day ',
    );

    await waitFor(
      () =>
        expect(mockSave).toHaveBeenLastCalledWith(TEST_ASSESSMENT_ID, 'high_blood_pressure', {
          answer: 'yes',
          medication: 'yes_prescribed',
          medicationName: 'Lisinopril, 10 mg once a day',
        }),
      { timeout: 2000 },
    );

    await user.click(screen.getByRole('radio', { name: 'Not sure' }));
    expect(screen.queryByLabelText('Which one? (optional)')).not.toBeInTheDocument();
    expect(mockSave).toHaveBeenLastCalledWith(TEST_ASSESSMENT_ID, 'high_blood_pressure', {
      answer: 'yes',
      medication: 'not_sure',
    });
  });

  it('shows a saved answer, and hides the follow-up when changed to "no"', async () => {
    const user = userEvent.setup();
    jest.mocked(getAssessment).mockResolvedValue(
      makeAssessment({
        answers: [
          {
            questionKey: 'high_blood_pressure',
            value: { answer: 'yes', medication: 'yes_prescribed', medicationName: 'Lisinopril' },
            skipped: false,
          },
        ],
      }),
    );
    await renderBloodPressure();

    expect(screen.getByRole('radio', { name: 'Yes, prescribed' })).toBeChecked();
    expect(screen.getByLabelText('Which one? (optional)')).toHaveValue('Lisinopril');

    await user.click(mainAnswer('No'));

    expect(followUp()).not.toBeInTheDocument();
    expect(mockSave).toHaveBeenCalledWith(TEST_ASSESSMENT_ID, 'high_blood_pressure', {
      answer: 'no',
    });
  });
});
