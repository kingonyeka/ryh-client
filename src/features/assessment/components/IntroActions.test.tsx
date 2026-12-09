import { screen, waitFor } from '@testing-library/react';
import userEvent from '@testing-library/user-event';

import { clearGuestSession, getGuestSession, setGuestSession } from '@/features/checkout';
import { ApiError } from '@/lib/api-client';
import { getCurrentAccount } from '@/lib/auth';
import { TEST_ACCOUNT } from '@/test/account';
import { renderWithClient } from '@/test/render';

import { createAssessment, getAssessment } from '../api';
import { makeAssessment } from '../test-data';

import { IntroActions } from './IntroActions';

const mockPush = jest.fn();

jest.mock('next/navigation', () => ({
  useRouter: () => ({ push: mockPush, back: jest.fn() }),
}));
jest.mock('@/lib/auth', () => ({
  ...jest.requireActual('@/lib/auth'),
  getCurrentAccount: jest.fn(),
}));
jest.mock('../api', () => ({ createAssessment: jest.fn(), getAssessment: jest.fn() }));

const mockAccount = jest.mocked(getCurrentAccount);
const mockCreate = jest.mocked(createAssessment);
const mockGet = jest.mocked(getAssessment);

const startButton = () => screen.getByRole('button', { name: /Start assessment/ });

describe('IntroActions', () => {
  beforeEach(() => {
    jest.resetAllMocks();
    clearGuestSession();
  });

  it('starts a guest assessment and keeps its token for this tab', async () => {
    const user = userEvent.setup();
    mockAccount.mockResolvedValue(null);
    mockCreate.mockResolvedValue({ assessment: makeAssessment(), guestToken: 'guest-token' });
    renderWithClient(<IntroActions />);

    await user.click(startButton());

    await waitFor(() => expect(mockPush).toHaveBeenCalledWith('/assessment/main-goal'));
    expect(getGuestSession()).toEqual({ assessmentId: 'asm-1', assessmentToken: 'guest-token' });
  });

  it("resumes a member's draft at the next question, without a guest token", async () => {
    const user = userEvent.setup();
    setGuestSession({ assessmentId: 'old', assessmentToken: 'old-token' });
    mockAccount.mockResolvedValue(TEST_ACCOUNT);
    mockCreate.mockResolvedValue({
      assessment: makeAssessment({
        id: 'member-asm',
        progress: { answered: 2, skipped: 0, total: 6, nextQuestion: 'tried_before' },
      }),
    });
    renderWithClient(<IntroActions />);

    await user.click(startButton());

    await waitFor(() => expect(mockPush).toHaveBeenCalledWith('/assessment/tried-before'));
    expect(mockGet).not.toHaveBeenCalled();
    expect(getGuestSession()).toEqual({ assessmentId: 'member-asm' });
  });

  it("picks up a guest's draft from earlier in this tab", async () => {
    const user = userEvent.setup();
    setGuestSession({ assessmentId: 'asm-1', assessmentToken: 'guest-token' });
    mockAccount.mockResolvedValue(null);
    mockGet.mockResolvedValue(
      makeAssessment({ progress: { answered: 1, skipped: 0, total: 6, nextQuestion: 'body' } }),
    );
    renderWithClient(<IntroActions />);

    await user.click(startButton());

    await waitFor(() => expect(mockPush).toHaveBeenCalledWith('/assessment/body'));
    expect(mockCreate).not.toHaveBeenCalled();
  });

  it("starts again when the guest's earlier assessment is gone", async () => {
    const user = userEvent.setup();
    setGuestSession({ assessmentId: 'gone', assessmentToken: 'guest-token' });
    mockAccount.mockResolvedValue(null);
    mockGet.mockRejectedValue(new ApiError(404, { code: 'assessment_not_found' }));
    mockCreate.mockResolvedValue({ assessment: makeAssessment(), guestToken: 'new-token' });
    renderWithClient(<IntroActions />);

    await user.click(startButton());

    await waitFor(() => expect(mockPush).toHaveBeenCalledWith('/assessment/main-goal'));
    expect(getGuestSession()).toEqual({ assessmentId: 'asm-1', assessmentToken: 'new-token' });
  });

  it('starts a new one when the earlier assessment was already submitted', async () => {
    const user = userEvent.setup();
    setGuestSession({ assessmentId: 'done', assessmentToken: 'guest-token' });
    mockAccount.mockResolvedValue(null);
    mockGet.mockResolvedValue(makeAssessment({ status: 'submitted' }));
    mockCreate.mockResolvedValue({ assessment: makeAssessment(), guestToken: 'new-token' });
    renderWithClient(<IntroActions />);

    await user.click(startButton());

    await waitFor(() => expect(mockCreate).toHaveBeenCalledTimes(1));
  });

  it('says so when it cannot start', async () => {
    const user = userEvent.setup();
    mockAccount.mockResolvedValue(null);
    mockCreate.mockRejectedValue(new TypeError('Failed to fetch'));
    renderWithClient(<IntroActions />);

    await user.click(startButton());

    expect(await screen.findByRole('alert')).toHaveTextContent("We couldn't start your assessment");
    expect(mockPush).not.toHaveBeenCalled();
    expect(startButton()).toBeEnabled();
  });

  it('passes other errors through when checking an earlier draft', async () => {
    const user = userEvent.setup();
    setGuestSession({ assessmentId: 'asm-1', assessmentToken: 'guest-token' });
    mockAccount.mockResolvedValue(null);
    mockGet.mockRejectedValue(new ApiError(500, { code: 'server_error' }));
    renderWithClient(<IntroActions />);

    await user.click(startButton());

    expect(await screen.findByRole('alert')).toBeInTheDocument();
    expect(mockCreate).not.toHaveBeenCalled();
  });
});
