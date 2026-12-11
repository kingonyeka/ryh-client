import { act, screen, waitFor } from '@testing-library/react';
import userEvent from '@testing-library/user-event';

import { clearGuestSession, setGuestSession } from '@/features/checkout';
import { getOrders } from '@/features/profile/api';
import { TEST_ORDERS } from '@/features/profile/test-orders';
import { ApiError } from '@/lib/api-client';
import { getCurrentAccount } from '@/lib/auth';
import { TEST_ACCOUNT } from '@/test/account';
import { renderWithClient } from '@/test/render';

import { getAssessment, getProfile, submitAssessment } from '../api';
import { STEP_MS } from '../hooks/useAnalysingSteps';
import { TEST_ASSESSMENT_ID, makeAssessment, makeProfile } from '../test-data';

import { ProfileScreen } from './ProfileScreen';

const mockReplace = jest.fn();

jest.mock('next/navigation', () => ({
  useRouter: () => ({ push: jest.fn(), replace: mockReplace }),
}));
jest.mock('@/lib/auth', () => ({
  ...jest.requireActual('@/lib/auth'),
  getCurrentAccount: jest.fn(),
}));
jest.mock('@/features/checkout/api', () => ({ getProducts: jest.fn(() => Promise.resolve([])) }));
jest.mock('@/features/enrollment/api', () => ({
  getProgram: jest.fn(() => Promise.resolve({ title: 'Reset', maxPeople: 15 })),
}));
jest.mock('@/features/profile/api', () => ({ getOrders: jest.fn() }));
jest.mock('../api', () => ({
  getAssessment: jest.fn(),
  getProfile: jest.fn(),
  submitAssessment: jest.fn(),
}));

const mockGetProfile = jest.mocked(getProfile);
const mockSubmit = jest.mocked(submitAssessment);

function setReducedMotion(matches: boolean) {
  Object.defineProperty(window, 'matchMedia', {
    configurable: true,
    value: () => ({ matches, addEventListener: jest.fn(), removeEventListener: jest.fn() }),
  });
}

const profileHeading = () =>
  screen.findByRole('heading', { level: 1, name: /^Here's your Metabolic-Weight Profile/ });

describe('ProfileScreen', () => {
  beforeEach(() => {
    jest.resetAllMocks();
    setReducedMotion(true);
    clearGuestSession();
    setGuestSession({ assessmentId: TEST_ASSESSMENT_ID, assessmentToken: 'guest-token' });
    jest.mocked(getCurrentAccount).mockResolvedValue(null);
    jest.mocked(getAssessment).mockResolvedValue(
      makeAssessment({
        status: 'submitted',
        progress: { answered: 6, skipped: 0, total: 6, nextQuestion: null },
      }),
    );
    mockGetProfile.mockResolvedValue(makeProfile());
  });

  afterEach(() => Reflect.deleteProperty(window, 'matchMedia'));

  it('shows a reviewed-later profile: score, locked drivers, goal and readiness', async () => {
    renderWithClient(<ProfileScreen />);

    expect(await profileHeading()).toBeInTheDocument();
    expect(screen.getByText('Assessment only · not yet reviewed')).toBeInTheDocument();
    expect(screen.getByText('Moderate metabolic-weight pattern')).toBeInTheDocument();
    expect(screen.getByText('Dr. Dieter completes this on your call.')).toBeInTheDocument();
    expect(screen.getByText('Lose weight and keep it off')).toBeInTheDocument();
    expect(screen.getByText('Asked on your call')).toBeInTheDocument();
    expect(mockSubmit).not.toHaveBeenCalled();
  });

  it('shows a complete profile without the lock, and any banners', async () => {
    mockGetProfile.mockResolvedValue(
      makeProfile({
        stage: 'complete',
        answered: 12,
        drivers: [
          { key: 'belly_waist', label: 'Belly & waist', description: '…', score: 4, level: 'high' },
        ],
        readiness: { score: 4, label: 'Ready to change' },
        banners: [
          {
            key: 'keep_taking_medication',
            title: 'Keep taking your medication as prescribed',
            text: 'Please don’t change it.',
          },
        ],
      }),
    );
    renderWithClient(<ProfileScreen />);

    await profileHeading();
    expect(screen.getByText('Assessment complete · 12 of 12 answered')).toBeInTheDocument();
    expect(screen.queryByText('Dr. Dieter completes this on your call.')).not.toBeInTheDocument();
    expect(screen.getByRole('img', { name: /^Your driver scores:/ })).toBeInTheDocument();
    expect(screen.getByText('Ready to change · 4 of 5')).toBeInTheDocument();
    expect(
      screen.getByRole('heading', { name: 'Keep taking your medication as prescribed' }),
    ).toBeInTheDocument();
  });

  describe('email and PDF', () => {
    const pdfButton = () => screen.queryByRole('button', { name: 'Download PDF' });
    const emailButton = () => screen.queryByRole('button', { name: 'Email me my profile' });

    it('are hidden from guests, who have not paid', async () => {
      renderWithClient(<ProfileScreen />);

      expect(await profileHeading()).toBeInTheDocument();
      expect(pdfButton()).not.toBeInTheDocument();
      expect(emailButton()).not.toBeInTheDocument();
      expect(getOrders).not.toHaveBeenCalled();
    });

    it('are hidden from members with nothing paid (only refunded or unpaid orders)', async () => {
      jest.mocked(getCurrentAccount).mockResolvedValue(TEST_ACCOUNT);
      const unpaid = TEST_ORDERS.filter((order) =>
        ['refunded', 'pending_payment'].includes(order.status),
      );
      jest.mocked(getOrders).mockResolvedValue({ orders: unpaid, total: unpaid.length });
      renderWithClient(<ProfileScreen />);

      expect(await profileHeading()).toBeInTheDocument();
      await waitFor(() => expect(getOrders).toHaveBeenCalled());
      expect(pdfButton()).not.toBeInTheDocument();
      expect(emailButton()).not.toBeInTheDocument();
    });

    it('are offered to members who have paid for something', async () => {
      jest.mocked(getCurrentAccount).mockResolvedValue(TEST_ACCOUNT);
      jest.mocked(getOrders).mockResolvedValue({ orders: TEST_ORDERS, total: TEST_ORDERS.length });
      renderWithClient(<ProfileScreen />);

      expect(await screen.findByRole('button', { name: 'Download PDF' })).toBeVisible();
      expect(emailButton()).toBeVisible();
    });
  });

  it('submits a draft assessment, then shows its profile', async () => {
    mockGetProfile.mockRejectedValue(new ApiError(409, { code: 'assessment_not_submitted' }));
    mockSubmit.mockResolvedValue(makeProfile({ score: 25 }));
    renderWithClient(<ProfileScreen />);

    await profileHeading();
    expect(mockSubmit).toHaveBeenCalledWith(TEST_ASSESSMENT_ID);
    expect(screen.getByText('25')).toBeInTheDocument();
  });

  it('asks for an answer when nothing was answered', async () => {
    mockGetProfile.mockRejectedValue(new ApiError(409, { code: 'assessment_not_submitted' }));
    mockSubmit.mockRejectedValue(new ApiError(400, { code: 'nothing_answered' }));
    renderWithClient(<ProfileScreen />);

    expect(await screen.findByText('Answer at least one question first')).toBeInTheDocument();
    expect(screen.getByRole('link', { name: 'Back to your answers' })).toHaveAttribute(
      'href',
      '/assessment/review',
    );
  });

  it('offers to start again when the assessment has gone', async () => {
    mockGetProfile.mockRejectedValue(new ApiError(404, { code: 'assessment_not_found' }));
    renderWithClient(<ProfileScreen />);

    expect(await screen.findByRole('alert')).toHaveTextContent("We couldn't find your answers");
  });

  it('lets people try again when loading fails', async () => {
    const user = userEvent.setup();
    mockGetProfile.mockRejectedValueOnce(new TypeError('Failed to fetch'));
    renderWithClient(<ProfileScreen />);

    expect(await screen.findByRole('alert')).toHaveTextContent("We couldn't build your profile");
    await user.click(screen.getByRole('button', { name: 'Try again' }));

    expect(await profileHeading()).toBeInTheDocument();
  });

  it('sends people without an assessment to the intro', async () => {
    clearGuestSession();
    renderWithClient(<ProfileScreen />);

    await waitFor(() => expect(mockReplace).toHaveBeenCalledWith('/assessment'));
    expect(mockGetProfile).not.toHaveBeenCalled();
  });

  describe('Analysing', () => {
    beforeEach(() => {
      setReducedMotion(false);
      jest.useFakeTimers();
    });

    afterEach(() => jest.useRealTimers());

    it('steps through scoring, greeting members by name, then shows the profile', async () => {
      jest.mocked(getCurrentAccount).mockResolvedValue(TEST_ACCOUNT);
      renderWithClient(<ProfileScreen />);

      expect(await screen.findByText('Almost there, Jane')).toBeInTheDocument();
      expect(await screen.findByText('Scoring your 6 answers')).toBeInTheDocument();
      expect(screen.getByRole('listitem', { current: 'step' })).toHaveTextContent('Working…');

      await act(async () => {
        await jest.advanceTimersByTimeAsync(STEP_MS);
      });
      expect(screen.getByRole('listitem', { current: 'step' })).toHaveTextContent(
        'Mapping your metabolic drivers',
      );
      expect(screen.getByText('33%')).toBeInTheDocument();

      await act(async () => {
        await jest.advanceTimersByTimeAsync(STEP_MS * 2);
      });
      expect(await profileHeading()).toHaveTextContent(/, Jane$/);
    });

    it('greets guests without a name and keeps working until the profile arrives', async () => {
      let resolveProfile: (profile: ReturnType<typeof makeProfile>) => void = () => undefined;
      mockGetProfile.mockReturnValue(new Promise((resolve) => (resolveProfile = resolve)));
      renderWithClient(<ProfileScreen />);

      expect(await screen.findByText('Almost there')).toBeInTheDocument();
      await act(async () => {
        await jest.advanceTimersByTimeAsync(STEP_MS * 4);
      });
      expect(screen.getByRole('listitem', { current: 'step' })).toHaveTextContent(
        'Matching your best next step',
      );

      await act(async () => {
        resolveProfile(makeProfile());
        await jest.advanceTimersByTimeAsync(0);
      });
      expect(await profileHeading()).toBeInTheDocument();
    });
  });
});
