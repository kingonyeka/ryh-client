import { api, ApiError } from '@/lib/api-client';

import { claimGuestAssessment } from './claim';
import { clearGuestSession, getGuestSession, setGuestSession } from './guest-tokens';

jest.mock('@/lib/api-client', () => ({
  ...jest.requireActual('@/lib/api-client'),
  api: jest.fn(),
}));

describe('claimGuestAssessment', () => {
  beforeEach(() => {
    jest.mocked(api).mockReset();
    clearGuestSession();
  });

  it('moves the guest assessment onto the account, then forgets the guest token', async () => {
    jest.mocked(api).mockResolvedValue(undefined);
    setGuestSession({ assessmentId: 'asm-1', assessmentToken: 'guest-token' });

    await expect(claimGuestAssessment()).resolves.toBe(true);

    expect(api).toHaveBeenCalledWith('/assessments/asm-1/claim', {
      method: 'POST',
      headers: { 'X-Assessment-Token': 'guest-token' },
    });
    expect(getGuestSession()).toEqual({ assessmentId: 'asm-1' });
  });

  it('does nothing without a guest assessment', async () => {
    setGuestSession({ assessmentId: 'asm-1' });

    await expect(claimGuestAssessment()).resolves.toBe(false);

    expect(api).not.toHaveBeenCalled();
  });

  it('keeps the guest token when the claim is refused, without asking again', async () => {
    jest.mocked(api).mockRejectedValue(new ApiError(400, { code: 'guest_token_required' }));
    setGuestSession({ assessmentId: 'asm-1', assessmentToken: 'guest-token' });

    await expect(claimGuestAssessment()).resolves.toBe(false);

    expect(api).toHaveBeenCalledTimes(1);
    expect(getGuestSession().assessmentToken).toBe('guest-token');
  });

  it('asks again while the service is starting up', async () => {
    jest.useFakeTimers();
    jest.mocked(api).mockRejectedValueOnce(new ApiError(504, {})).mockResolvedValue(undefined);
    setGuestSession({ assessmentId: 'asm-1', assessmentToken: 'guest-token' });

    const claim = claimGuestAssessment();
    await jest.runAllTimersAsync();

    await expect(claim).resolves.toBe(true);
    expect(api).toHaveBeenCalledTimes(2);
    jest.useRealTimers();
  });

  it('stops once the guest assessment is forgotten, as logging out does', async () => {
    jest.useFakeTimers();
    jest.mocked(api).mockRejectedValue(new ApiError(504, {}));
    setGuestSession({ assessmentId: 'asm-1', assessmentToken: 'guest-token' });

    const claim = claimGuestAssessment();
    await jest.advanceTimersByTimeAsync(0);
    clearGuestSession();
    await jest.runAllTimersAsync();

    await expect(claim).resolves.toBe(false);
    expect(api).toHaveBeenCalledTimes(1);
    jest.useRealTimers();
  });
});
