import { QueryClient, QueryClientProvider } from '@tanstack/react-query';
import { act, renderHook } from '@testing-library/react';
import type { ReactNode } from 'react';

import { ACCOUNT_QUERY_KEY, getAccessToken, setAccessToken } from '@/lib/auth';
import { LATEST_ASSESSMENT_QUERY_KEY } from '@/features/assessment';
import { claimGuestAssessment } from '@/features/checkout';
import { TEST_USER } from '@/test/account';

import { useStartSession } from './useStartSession';

jest.mock('@/features/checkout', () => ({
  ...jest.requireActual('@/features/checkout'),
  claimGuestAssessment: jest.fn(),
}));

const SESSION = {
  accessToken: 'token-1',
  accessTokenExpiresAt: '2026-12-01T10:15:00.000Z',
  user: TEST_USER,
};

describe('useStartSession', () => {
  beforeEach(() => {
    setAccessToken(null);
    jest.mocked(claimGuestAssessment).mockResolvedValue(false);
  });

  it('keeps the new token and forgets the account cached before signing in', () => {
    const queryClient = new QueryClient();
    // e.g. "signed out", cached by the log-in page's check or by logging out.
    queryClient.setQueryData(ACCOUNT_QUERY_KEY, null);
    // Someone else's, whose session ran out without logging out.
    queryClient.setQueryData(['bookings'], 'private');
    // The emailed link being opened right now.
    queryClient.setQueryData(['sign-in-link', 'token'], 'opening');
    const wrapper = ({ children }: { children: ReactNode }) => (
      <QueryClientProvider client={queryClient}>{children}</QueryClientProvider>
    );
    const { result } = renderHook(() => useStartSession(), { wrapper });

    act(() => result.current(SESSION));

    expect(getAccessToken()).toBe('token-1');
    expect(queryClient.getQueryState(ACCOUNT_QUERY_KEY)).toBeUndefined();
    expect(queryClient.getQueryState(['bookings'])).toBeUndefined();
    expect(queryClient.getQueryData(['sign-in-link', 'token'])).toBe('opening');
  });

  it('reads the assessment again once a guest one has moved onto the account', async () => {
    jest.mocked(claimGuestAssessment).mockResolvedValue(true);
    const queryClient = new QueryClient();
    const wrapper = ({ children }: { children: ReactNode }) => (
      <QueryClientProvider client={queryClient}>{children}</QueryClientProvider>
    );
    const { result } = renderHook(() => useStartSession(), { wrapper });

    await act(async () => {
      result.current(SESSION);
      // Home got its answer before the assessment had moved.
      queryClient.setQueryData(LATEST_ASSESSMENT_QUERY_KEY, null);
    });

    expect(queryClient.getQueryState(LATEST_ASSESSMENT_QUERY_KEY)?.isInvalidated).toBe(true);
  });
});
