import { logout, startSession } from './session';
import { getAccessToken, setAccessToken, subscribeToAccessToken } from './token-store';
import type { SessionResponse } from './types';

const mockFetch = jest.fn();

const SESSION: SessionResponse = {
  accessToken: 'token-1',
  accessTokenExpiresAt: '2026-12-01T10:00:00.000Z',
  user: {
    id: 'user-1',
    fullName: 'Jane Test',
    email: 'test@example.com',
    phone: '+15550142290',
    emailVerified: true,
    phoneVerified: true,
    createdAt: '2026-12-01T09:45:00.000Z',
  },
};

beforeEach(() => {
  mockFetch.mockReset();
  globalThis.fetch = mockFetch as unknown as typeof fetch;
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
