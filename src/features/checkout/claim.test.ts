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

    await claimGuestAssessment();

    expect(api).toHaveBeenCalledWith('/assessments/asm-1/claim', {
      method: 'POST',
      headers: { 'X-Assessment-Token': 'guest-token' },
    });
    expect(getGuestSession()).toEqual({ assessmentId: 'asm-1' });
  });

  it('does nothing without a guest assessment', async () => {
    setGuestSession({ assessmentId: 'asm-1' });

    await claimGuestAssessment();

    expect(api).not.toHaveBeenCalled();
  });

  it('keeps the guest token when the claim fails', async () => {
    jest.mocked(api).mockRejectedValue(new ApiError(400, { code: 'guest_token_required' }));
    setGuestSession({ assessmentId: 'asm-1', assessmentToken: 'guest-token' });

    await expect(claimGuestAssessment()).resolves.toBeUndefined();

    expect(getGuestSession().assessmentToken).toBe('guest-token');
  });
});
