import { screen, within } from '@testing-library/react';
import userEvent from '@testing-library/user-event';

import { clearGuestSession, setGuestSession } from '@/features/checkout';
import { getCurrentAccount } from '@/lib/auth';
import { renderWithClient } from '@/test/render';

import { getAssessment, getQuestions, saveAnswer } from '../api';
import type { QuestionList } from '../schemas';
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

describe('EmotionalQuestion', () => {
  async function renderEmotional() {
    renderWithClient(<QuestionScreen questionKey="emotional_eating" />);
    return screen.findByRole('radiogroup', {
      name: 'Do you ever eat to cope with stress or emotions?',
    });
  }

  it('reassures, lists the options and reads "Last one"', async () => {
    const options = await renderEmotional();

    expect(screen.getByText('Question 6 of 6 · Last one')).toBeInTheDocument();
    expect(screen.getByText('This stays between you and Dr. Dieter.')).toBeInTheDocument();
    expect(
      within(options)
        .getAllByRole('radio')
        .map((radio) => radio.getAttribute('value')),
    ).toEqual(['rarely_never', 'sometimes', 'often', 'most_days']);
  });

  it('saves a choice and finishes the questions', async () => {
    const user = userEvent.setup();
    const options = await renderEmotional();

    await user.click(within(options).getByRole('radio', { name: 'Sometimes' }));
    expect(mockSave).toHaveBeenCalledWith(TEST_ASSESSMENT_ID, 'emotional_eating', 'sometimes');

    await user.click(continueButton());
    expect(mockPush).toHaveBeenCalledWith('/assessment/done');
  });

  it('lets people not say, saving nothing', async () => {
    const user = userEvent.setup();
    await renderEmotional();

    await user.click(screen.getByRole('button', { name: 'Prefer not to say' }));

    expect(mockSave).toHaveBeenCalledWith(TEST_ASSESSMENT_ID, 'emotional_eating', null);
    expect(mockPush).toHaveBeenCalledWith('/assessment/done');
  });

  it('hides "Prefer not to say" when the API does not allow it', async () => {
    const questions: QuestionList = {
      ...TEST_QUESTIONS,
      questions: TEST_QUESTIONS.questions.map((question) =>
        question.key === 'emotional_eating'
          ? { ...question, allowPreferNotToSay: false }
          : question,
      ),
    };
    jest.mocked(getQuestions).mockResolvedValue(questions);
    await renderEmotional();

    expect(screen.queryByRole('button', { name: 'Prefer not to say' })).not.toBeInTheDocument();
  });
});
