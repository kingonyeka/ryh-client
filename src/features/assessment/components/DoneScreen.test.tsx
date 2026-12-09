import { screen, waitFor, within } from '@testing-library/react';

import { clearGuestSession, setGuestSession } from '@/features/checkout';
import { ApiError } from '@/lib/api-client';
import { getCurrentAccount } from '@/lib/auth';
import { renderWithClient } from '@/test/render';

import { getAssessment, getQuestions } from '../api';
import { TEST_ASSESSMENT_ID, TEST_QUESTIONS, makeAssessment } from '../test-data';

import { DoneScreen } from './DoneScreen';

const mockReplace = jest.fn();

jest.mock('next/navigation', () => ({
  useRouter: () => ({ push: jest.fn(), replace: mockReplace }),
}));
jest.mock('@/lib/auth', () => ({
  ...jest.requireActual('@/lib/auth'),
  getCurrentAccount: jest.fn(),
}));
jest.mock('../api', () => ({ getQuestions: jest.fn(), getAssessment: jest.fn() }));

describe('DoneScreen', () => {
  beforeEach(() => {
    jest.resetAllMocks();
    clearGuestSession();
    setGuestSession({ assessmentId: TEST_ASSESSMENT_ID, assessmentToken: 'guest-token' });
    jest.mocked(getCurrentAccount).mockResolvedValue(null);
    jest.mocked(getQuestions).mockResolvedValue(TEST_QUESTIONS);
    jest
      .mocked(getAssessment)
      .mockResolvedValue(
        makeAssessment({ progress: { answered: 5, skipped: 1, total: 6, nextQuestion: null } }),
      );
  });

  it('celebrates, marks each online section done and counts the answers', async () => {
    renderWithClient(<DoneScreen />);

    expect(screen.getByRole('status', { name: 'Loading' })).toBeInTheDocument();
    expect(
      await screen.findByRole('heading', { level: 1, name: 'All 6 done — nice work!' }),
    ).toBeInTheDocument();

    const sections = within(screen.getByRole('list')).getAllByRole('listitem');
    expect(sections.map((section) => section.textContent)).toEqual([
      'Done:Goals & body',
      'Done:History & health',
      'Done:Eating habits',
    ]);
    expect(screen.getByText('5 answers · ~20 sec')).toBeInTheDocument();
  });

  it('goes back, on to the review, or straight to the profile', async () => {
    renderWithClient(<DoneScreen />);

    await screen.findByRole('heading', { level: 1 });
    expect(screen.getByRole('link', { name: /Back/ })).toHaveAttribute(
      'href',
      '/assessment/emotional-eating',
    );
    expect(screen.getByRole('link', { name: /Review answers/ })).toHaveAttribute(
      'href',
      '/assessment/review',
    );
    expect(
      screen.getByRole('link', { name: 'Skip review — go straight to booking' }),
    ).toHaveAttribute('href', '/assessment/profile');
  });

  it('says "1 answer" for one', async () => {
    jest
      .mocked(getAssessment)
      .mockResolvedValue(
        makeAssessment({ progress: { answered: 1, skipped: 5, total: 6, nextQuestion: null } }),
      );
    renderWithClient(<DoneScreen />);

    expect(await screen.findByText('1 answer · ~20 sec')).toBeInTheDocument();
  });

  it('sends people without an assessment to the intro', async () => {
    clearGuestSession();
    renderWithClient(<DoneScreen />);

    await waitFor(() => expect(mockReplace).toHaveBeenCalledWith('/assessment'));
  });

  it('offers to start again when the assessment has gone', async () => {
    jest
      .mocked(getAssessment)
      .mockRejectedValue(new ApiError(404, { code: 'assessment_not_found' }));
    renderWithClient(<DoneScreen />);

    expect(await screen.findByRole('alert')).toHaveTextContent("We couldn't find your answers");
  });
});
