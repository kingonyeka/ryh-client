import { QueryClient, QueryClientProvider } from '@tanstack/react-query';
import { act, renderHook } from '@testing-library/react';
import type { ReactNode } from 'react';

import { ACCOUNT_QUERY_KEY, getAccessToken, setAccessToken } from '@/lib/auth';
import { TEST_USER } from '@/test/account';

import { useStartSession } from './useStartSession';

describe('useStartSession', () => {
  beforeEach(() => setAccessToken(null));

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

    act(() =>
      result.current({
        accessToken: 'token-1',
        accessTokenExpiresAt: '2026-12-01T10:15:00.000Z',
        user: TEST_USER,
      }),
    );

    expect(getAccessToken()).toBe('token-1');
    expect(queryClient.getQueryState(ACCOUNT_QUERY_KEY)).toBeUndefined();
    expect(queryClient.getQueryState(['bookings'])).toBeUndefined();
    expect(queryClient.getQueryData(['sign-in-link', 'token'])).toBe('opening');
  });
});
