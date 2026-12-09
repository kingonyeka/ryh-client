import { screen, waitFor, within } from '@testing-library/react';
import userEvent from '@testing-library/user-event';

import { clearGuestSession, setGuestSession } from '@/features/checkout';
import { ApiError } from '@/lib/api-client';
import { getCurrentAccount } from '@/lib/auth';
import { renderWithClient } from '@/test/render';

import { getAssessment, getQuestions, saveAnswer } from '../api';
import { TEST_ASSESSMENT_ID, TEST_QUESTIONS, makeAssessment, makeSavedAnswer } from '../test-data';

import { QuestionScreen } from './QuestionScreen';

const mockPush = jest.fn();
const mockReplace = jest.fn();
let mockSearch = '';

jest.mock('next/navigation', () => ({
  useRouter: () => ({ push: mockPush, replace: mockReplace }),
  useSearchParams: () => new URLSearchParams(mockSearch),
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

const mockGetQuestions = jest.mocked(getQuestions);
const mockGetAssessment = jest.mocked(getAssessment);
const mockSave = jest.mocked(saveAnswer);

const continueButton = () => screen.getByRole('button', { name: /Continue/ });

describe('QuestionScreen', () => {
  beforeEach(() => {
    jest.resetAllMocks();
    mockSearch = '';
    clearGuestSession();
    setGuestSession({ assessmentId: TEST_ASSESSMENT_ID, assessmentToken: 'guest-token' });
    jest.mocked(getCurrentAccount).mockResolvedValue(null);
    mockGetQuestions.mockResolvedValue(TEST_QUESTIONS);
    mockGetAssessment.mockResolvedValue(makeAssessment());
    mockSave.mockImplementation((_, key, value) => Promise.resolve(makeSavedAnswer(key, value)));
  });

  describe('main goal (single choice)', () => {
    it('shows the question with its progress, section and ways out', async () => {
      renderWithClient(<QuestionScreen questionKey="main_goal" />);

      expect(screen.getByRole('status', { name: 'Loading question' })).toBeInTheDocument();
      expect(
        await screen.findByRole('heading', { level: 1, name: "What's your main goal?" }),
      ).toBeInTheDocument();
      expect(screen.getByText('Question 1 of 6 · Under 2 min left')).toBeInTheDocument();
      expect(screen.getByRole('progressbar', { name: 'Assessment progress' })).toHaveAttribute(
        'aria-valuetext',
        'Question 1 of 6',
      );
      expect(screen.getByText('Goals & body')).toBeInTheDocument();
      expect(screen.getAllByRole('radio')).toHaveLength(4);
      expect(continueButton()).toBeDisabled();
      expect(screen.queryByText('Saved')).not.toBeInTheDocument();
      expect(screen.getByRole('link', { name: /Back/ })).toHaveAttribute('href', '/assessment');
      expect(screen.getByRole('link', { name: 'Skip to booking' })).toHaveAttribute(
        'href',
        '/book',
      );
    });

    it('saves a choice at once, shows Saved, and continues to the next question', async () => {
      const user = userEvent.setup();
      renderWithClient(<QuestionScreen questionKey="main_goal" />);

      await user.click(await screen.findByRole('radio', { name: /Have more energy/ }));

      expect(await screen.findByText('Saved')).toBeInTheDocument();
      expect(mockSave).toHaveBeenCalledWith(TEST_ASSESSMENT_ID, 'main_goal', 'more_energy');

      await user.click(continueButton());

      expect(mockPush).toHaveBeenCalledWith('/assessment/body');
      // Already saved: Continue doesn't send it again.
      expect(mockSave).toHaveBeenCalledTimes(1);
    });

    it('continues with Enter once answered', async () => {
      const user = userEvent.setup();
      renderWithClient(<QuestionScreen questionKey="main_goal" />);

      const radio = await screen.findByRole('radio', { name: /Lose weight/ });
      await user.keyboard('{Enter}');
      expect(mockPush).not.toHaveBeenCalled();

      await user.click(radio);
      await user.keyboard('{Enter}');

      await waitFor(() => expect(mockPush).toHaveBeenCalledWith('/assessment/body'));
    });

    it('shows the saved answer when coming back, and returns to the review', async () => {
      const user = userEvent.setup();
      mockSearch = 'return=review';
      mockGetAssessment.mockResolvedValue(
        makeAssessment({
          answers: [{ questionKey: 'main_goal', value: 'health_markers', skipped: false }],
        }),
      );
      renderWithClient(<QuestionScreen questionKey="main_goal" />);

      expect(await screen.findByRole('radio', { name: /health markers/ })).toBeChecked();
      expect(screen.getByText('Saved')).toBeInTheDocument();

      await user.click(continueButton());

      expect(mockSave).not.toHaveBeenCalled();
      expect(mockPush).toHaveBeenCalledWith('/assessment/review');
    });

    it('keeps the choice when saving fails and offers to try again', async () => {
      const user = userEvent.setup();
      mockSave.mockRejectedValueOnce(new TypeError('Failed to fetch'));
      renderWithClient(<QuestionScreen questionKey="main_goal" />);

      const radio = await screen.findByRole('radio', { name: /Lose weight/ });
      await user.click(radio);

      const alert = await screen.findByRole('alert');
      expect(alert).toHaveTextContent("Your answer wasn't saved");
      expect(radio).toBeChecked();

      await user.click(within(alert).getByRole('button', { name: 'Try again' }));

      expect(await screen.findByText('Saved')).toBeInTheDocument();
      expect(screen.queryByRole('alert')).not.toBeInTheDocument();
      expect(mockSave).toHaveBeenCalledTimes(2);
    });

    it('retries a failed save on Continue', async () => {
      const user = userEvent.setup();
      mockSave.mockRejectedValueOnce(new TypeError('Failed to fetch'));
      renderWithClient(<QuestionScreen questionKey="main_goal" />);

      await user.click(await screen.findByRole('radio', { name: /Lose weight/ }));
      await screen.findByRole('alert');
      await user.click(continueButton());

      await waitFor(() => expect(mockPush).toHaveBeenCalledWith('/assessment/body'));
      expect(mockSave).toHaveBeenCalledTimes(2);
    });

    it('stays put when Continue cannot save', async () => {
      const user = userEvent.setup();
      mockSave.mockRejectedValue(new ApiError(409, { code: 'assessment_completed' }));
      renderWithClient(<QuestionScreen questionKey="main_goal" />);

      await user.click(await screen.findByRole('radio', { name: /Lose weight/ }));
      await screen.findByRole('alert');
      await user.click(continueButton());

      expect(await screen.findByRole('alert')).toHaveTextContent('already reviewed');
      expect(within(screen.getByRole('alert')).queryByRole('button')).not.toBeInTheDocument();
      expect(mockPush).not.toHaveBeenCalled();
    });

    it('offers to start again when the assessment has gone', async () => {
      const user = userEvent.setup();
      mockSave.mockRejectedValue(new ApiError(404, { code: 'assessment_not_found' }));
      renderWithClient(<QuestionScreen questionKey="main_goal" />);

      await user.click(await screen.findByRole('radio', { name: /Lose weight/ }));

      const alert = await screen.findByRole('alert');
      expect(within(alert).getByRole('link', { name: 'Start again' })).toHaveAttribute(
        'href',
        '/assessment',
      );
    });
  });

  describe('tried before (multiple choice)', () => {
    it('saves once after a pause, counts the ticks and keeps "Nothing yet" alone', async () => {
      const user = userEvent.setup();
      renderWithClient(<QuestionScreen questionKey="tried_before" />);

      await user.click(await screen.findByRole('checkbox', { name: 'Calorie counting' }));
      await user.click(screen.getByRole('checkbox', { name: 'Keto or low-carb' }));

      expect(screen.getByText('2 selected')).toBeInTheDocument();
      await waitFor(() => expect(mockSave).toHaveBeenCalledTimes(1));
      expect(mockSave).toHaveBeenCalledWith(TEST_ASSESSMENT_ID, 'tried_before', [
        'calorie_counting',
        'keto_low_carb',
      ]);

      await user.click(screen.getByRole('checkbox', { name: 'Nothing yet' }));

      expect(screen.getByRole('checkbox', { name: 'Calorie counting' })).not.toBeChecked();
      expect(screen.getByText('1 selected')).toBeInTheDocument();
    });

    it('sends the latest ticks straight away on Continue', async () => {
      const user = userEvent.setup();
      renderWithClient(<QuestionScreen questionKey="tried_before" />);

      expect(await screen.findByText('Question 3 of 6 · About 75 sec left')).toBeInTheDocument();
      await user.click(screen.getByRole('checkbox', { name: 'Intermittent fasting' }));
      await user.click(continueButton());

      expect(mockSave).toHaveBeenCalledTimes(1);
      expect(mockSave).toHaveBeenCalledWith(TEST_ASSESSMENT_ID, 'tried_before', [
        'intermittent_fasting',
      ]);
      expect(mockPush).toHaveBeenCalledWith('/assessment/blood-pressure');
      expect(screen.getByRole('link', { name: /Back/ })).toHaveAttribute(
        'href',
        '/assessment/body',
      );
    });

    it('skips with a null answer', async () => {
      const user = userEvent.setup();
      renderWithClient(<QuestionScreen questionKey="tried_before" />);

      await user.click(await screen.findByRole('button', { name: 'Skip' }));

      expect(mockSave).toHaveBeenCalledWith(TEST_ASSESSMENT_ID, 'tried_before', null);
      expect(mockPush).toHaveBeenCalledWith('/assessment/blood-pressure');
    });
  });

  describe('when the question cannot be shown', () => {
    it('sends people without an assessment to the intro', async () => {
      clearGuestSession();
      renderWithClient(<QuestionScreen questionKey="main_goal" />);

      await waitFor(() => expect(mockReplace).toHaveBeenCalledWith('/assessment'));
      expect(mockGetAssessment).not.toHaveBeenCalled();
    });

    it('lets people try again when loading fails', async () => {
      const user = userEvent.setup();
      mockGetQuestions.mockRejectedValueOnce(new TypeError('Failed to fetch'));
      renderWithClient(<QuestionScreen questionKey="main_goal" />);

      expect(await screen.findByRole('alert')).toHaveTextContent("We couldn't load this question");
      await user.click(screen.getByRole('button', { name: 'Try again' }));

      expect(await screen.findByRole('heading', { name: "What's your main goal?" })).toBeVisible();
    });

    it('offers to start again when the assessment has gone', async () => {
      mockGetAssessment.mockRejectedValue(new ApiError(404, { code: 'assessment_not_found' }));
      renderWithClient(<QuestionScreen questionKey="main_goal" />);

      expect(await screen.findByRole('alert')).toHaveTextContent("We couldn't find your answers");
      expect(screen.getByRole('link', { name: 'Start again' })).toHaveAttribute(
        'href',
        '/assessment',
      );
    });

    it('explains that reviewed answers are locked', async () => {
      mockGetAssessment.mockResolvedValue(makeAssessment({ status: 'completed' }));
      renderWithClient(<QuestionScreen questionKey="main_goal" />);

      expect(
        await screen.findByText('Dr. Dieter has already reviewed your answers'),
      ).toBeInTheDocument();
      expect(screen.queryByRole('radio')).not.toBeInTheDocument();
    });

    it('says so when the API has no such question', async () => {
      mockGetQuestions.mockResolvedValue({ ...TEST_QUESTIONS, questions: [] });
      renderWithClient(<QuestionScreen questionKey="main_goal" />);

      expect(await screen.findByRole('alert')).toHaveTextContent("isn't available");
    });
  });
});
