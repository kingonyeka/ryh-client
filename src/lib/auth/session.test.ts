import { TEST_USER } from '@/test/account';

import { logout, startSession } from './session';
import { getAccessToken, setAccessToken, subscribeToAccessToken } from './token-store';
import type { SessionResponse } from './types';
import { useMockFetch } from '@/test/fetch';

const mockFetch = jest.fn();

const SESSION: SessionResponse = {
  accessToken: 'token-1',
  accessTokenExpiresAt: '2026-12-01T10:00:00.000Z',
  user: TEST_USER,
};

beforeEach(() => {
  mockFetch.mockReset();
  useMockFetch(mockFetch);
  setAccessToken(null);
});

describe('session', () => {
  it('keeps the access token from a sign-in response in memory', () => {
    startSession(SESSION);

    expect(getAccessToken()).toBe('token-1');
  });

  it('tells subscribers when the token changes, until they unsubscribe', () => {
    const listener = jest.fn();
    const unsubscribe = subscribeToAccessToken(listener);

    setAccessToken('token-2');
    unsubscribe();
    setAccessToken(null);

    expect(listener).toHaveBeenCalledTimes(1);
  });

  it('logs out on the server and forgets the token', async () => {
    startSession(SESSION);
    mockFetch.mockResolvedValueOnce({ ok: true, status: 204, json: () => Promise.resolve({}) });

    await logout();

    const [url, init] = mockFetch.mock.calls[0] as [string, RequestInit];
    expect(url).toMatch(/\/auth\/logout$/);
    expect(init.method).toBe('POST');
    expect(getAccessToken()).toBeNull();
  });

  it('forgets the token even when the logout request fails', async () => {
    startSession(SESSION);
    mockFetch.mockRejectedValueOnce(new TypeError('Failed to fetch'));

    await expect(logout()).rejects.toThrow('Failed to fetch');
    expect(getAccessToken()).toBeNull();
  });
});
