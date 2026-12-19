import { getCurrentAccount } from './account';
import { setAccessToken, SIGNED_IN_HINT_KEY } from './token-store';
import { useMockFetch } from '@/test/fetch';

const mockFetch = jest.fn();

beforeEach(() => {
  mockFetch.mockReset();
  useMockFetch(mockFetch);
  setAccessToken(null);
  // Someone signed in on this browser before (otherwise a reload doesn't try to renew).
  localStorage.setItem(SIGNED_IN_HINT_KEY, '1');
});

function reply(status: number, body: unknown) {
  mockFetch.mockResolvedValueOnce({
    ok: status >= 200 && status < 300,
    status,
    json: () => Promise.resolve(body),
  });
}

function calledPaths() {
  return mockFetch.mock.calls.map(([url]) => new URL(String(url)).pathname);
}

describe('getCurrentAccount', () => {
  it('loads the account with the token already in memory', async () => {
    setAccessToken('token');
    reply(200, { id: 'user-1' });

    await expect(getCurrentAccount()).resolves.toEqual({ id: 'user-1' });
    expect(calledPaths()).toEqual(['/v1/account/me']);
  });

  it('restores the session first after a reload', async () => {
    reply(200, { accessToken: 'restored', accessTokenExpiresAt: '2026-12-01T10:15:00.000Z' });
    reply(200, { id: 'user-1' });

    await expect(getCurrentAccount()).resolves.toEqual({ id: 'user-1' });
    expect(calledPaths()).toEqual(['/v1/auth/refresh', '/v1/account/me']);
  });

  it('is null when there is no session', async () => {
    reply(401, { status: 401, code: 'session_expired' });

    await expect(getCurrentAccount()).resolves.toBeNull();
    expect(calledPaths()).toEqual(['/v1/auth/refresh']);
  });

  it('is null without asking when nobody has signed in on this browser', async () => {
    localStorage.removeItem(SIGNED_IN_HINT_KEY);

    await expect(getCurrentAccount()).resolves.toBeNull();
    expect(calledPaths()).toEqual([]);
  });
});
