import { screen, within } from '@testing-library/react';
import userEvent from '@testing-library/user-event';

import { clearGuestSession, setGuestSession } from '@/features/checkout';
import { getCurrentAccount } from '@/lib/auth';
import { renderWithClient } from '@/test/render';

import { getAssessment, getQuestions } from '../api';
import { TEST_ASSESSMENT_ID, TEST_QUESTIONS, makeAssessment } from '../test-data';

import { ReviewScreen } from './ReviewScreen';

jest.mock('next/navigation', () => ({
  useRouter: () => ({ push: jest.fn(), replace: jest.fn() }),
}));
jest.mock('@/lib/auth', () => ({
  ...jest.requireActual('@/lib/auth'),
  getCurrentAccount: jest.fn(),
}));
jest.mock('../api', () => ({ getQuestions: jest.fn(), getAssessment: jest.fn() }));

const ANSWERED = makeAssessment({
  progress: { answered: 5, skipped: 1, total: 6, nextQuestion: null },
  answers: [
    { questionKey: 'main_goal', value: 'lose_weight', skipped: false },
    {
      questionKey: 'body',
      value: { heightCm: 170, weightKg: 105, dateOfBirth: '1984-03-14', units: 'metric' },
      skipped: false,
    },
    { questionKey: 'tried_before', value: ['calorie_counting'], skipped: false },
    { questionKey: 'high_blood_pressure', value: { answer: 'no' }, skipped: false },
    { questionKey: 'late_eating', value: 4, skipped: false },
    { questionKey: 'emotional_eating', value: null, skipped: true },
  ],
  derived: { bmi: 36.3 },
});

const sectionButton = (name: RegExp) => screen.getByRole('button', { name });

async function renderReview() {
  renderWithClient(<ReviewScreen />);
  await screen.findByRole('heading', { level: 1, name: 'Review your answers' });
}

describe('ReviewScreen', () => {
  beforeEach(() => {
    jest.resetAllMocks();
    clearGuestSession();
    setGuestSession({ assessmentId: TEST_ASSESSMENT_ID, assessmentToken: 'guest-token' });
    jest.mocked(getCurrentAccount).mockResolvedValue(null);
    jest.mocked(getQuestions).mockResolvedValue(TEST_QUESTIONS);
    jest.mocked(getAssessment).mockResolvedValue(ANSWERED);
  });

  it('shows the answered count and the sections, all closed until chosen', async () => {
    const user = userEvent.setup();
    renderWithClient(<ReviewScreen />);
    expect(screen.getByRole('status', { name: 'Loading your answers' })).toBeInTheDocument();
    await screen.findByRole('heading', { level: 1, name: 'Review your answers' });

    expect(screen.getByText('5 of 6 answered')).toBeInTheDocument();
    expect(screen.getAllByRole('heading', { level: 2 })).toHaveLength(3);
    expect(sectionButton(/Goals & body/)).toHaveAttribute('aria-expanded', 'false');
    expect(sectionButton(/History & health/)).toHaveAttribute('aria-expanded', 'false');

    await user.click(sectionButton(/Goals & body/));
    const goals = screen.getByRole('region', { name: /Goals & body/ });
    expect(within(goals).getByText('170 cm · 105 kg')).toBeInTheDocument();
    expect(within(goals).getByText('BMI 36.3')).toBeInTheDocument();
    expect(within(goals).getByText('14 Mar 1984')).toBeInTheDocument();
    expect(within(goals).getByRole('link', { name: 'Edit main goal' })).toHaveAttribute(
      'href',
      '/assessment/main-goal?return=review',
    );
  });

  it('marks a section with a skipped question as incomplete', async () => {
    await renderReview();

    expect(sectionButton(/Goals & body/)).toHaveAccessibleName(/^Complete: /);
    expect(sectionButton(/Eating habits/)).toHaveAccessibleName(
      /^Some questions unanswered: 3 · Eating habits Late-night eating often · emotional eating prefer not to say/,
    );
  });

  it('opens and closes sections, with Edit on the closed ones', async () => {
    const user = userEvent.setup();
    await renderReview();

    expect(screen.getByRole('link', { name: 'Edit History & health' })).toHaveAttribute(
      'href',
      '/assessment/tried-before?return=review',
    );

    await user.click(sectionButton(/History & health/));
    expect(sectionButton(/History & health/)).toHaveAttribute('aria-expanded', 'true');
    expect(screen.queryByRole('link', { name: 'Edit History & health' })).not.toBeInTheDocument();
    expect(
      within(screen.getByRole('region', { name: /History & health/ })).getByText(
        'No high blood pressure',
      ),
    ).toBeInTheDocument();

    await user.click(sectionButton(/History & health/));
    expect(sectionButton(/History & health/)).toHaveAttribute('aria-expanded', 'false');
  });

  it('goes back to "All done" or on to the profile', async () => {
    await renderReview();

    expect(screen.getByRole('link', { name: /Back/ })).toHaveAttribute('href', '/assessment/done');
    expect(screen.getByRole('link', { name: /Submit answers/ })).toHaveAttribute(
      'href',
      '/assessment/profile',
    );
    expect(screen.getByText('Dr. Dieter reads this before your call')).toBeInTheDocument();
  });

  it("won't submit when nothing has been answered", async () => {
    jest
      .mocked(getAssessment)
      .mockResolvedValue(
        makeAssessment({ progress: { answered: 0, skipped: 6, total: 6, nextQuestion: null } }),
      );
    await renderReview();

    const submit = screen.getByRole('button', { name: /Submit answers/ });
    expect(submit).toBeDisabled();
    expect(submit).toHaveAccessibleDescription('Answer at least one question to see your profile.');
  });
});
