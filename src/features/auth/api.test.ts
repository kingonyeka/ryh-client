import { login, requestPasswordReset, requestSignInLink } from './api';
import { SESSION } from './test-data';

const mockFetch = jest.fn();

beforeEach(() => {
  mockFetch.mockReset();
  globalThis.fetch = mockFetch as unknown as typeof fetch;
});

describe('log-in api', () => {
  it('posts the credentials with the cookie allowed and returns the session', async () => {
    mockFetch.mockResolvedValueOnce({
      ok: true,
      status: 200,
      json: () => Promise.resolve(SESSION),
    });
    const request = { email: 'test@example.com', password: 'Password12', rememberMe: true };

    await expect(login(request)).resolves.toEqual(SESSION);

    const [url, init] = mockFetch.mock.calls[0] as [
      string,
      RequestInit & { headers: Record<string, string> },
    ];
    expect(url).toMatch(/\/auth\/login$/);
    expect(init).toMatchObject({ method: 'POST', credentials: 'include' });
    expect(JSON.parse(String(init.body))).toEqual(request);
    expect(init.headers.Authorization).toBeUndefined();
  });

  it('asks for a sign-in link with the remember-me choice', async () => {
    const response = {
      email: 'test@example.com',
      expiresAt: '2026-12-01T10:15:00.000Z',
      resendAvailableAt: '2026-12-01T10:00:45.000Z',
    };
    mockFetch.mockResolvedValueOnce({
      ok: true,
      status: 202,
      json: () => Promise.resolve(response),
    });

    await expect(
      requestSignInLink({ email: 'test@example.com', rememberMe: false }),
    ).resolves.toEqual(response);

    const [url, init] = mockFetch.mock.calls[0] as [string, RequestInit];
    expect(url).toMatch(/\/auth\/magic-link$/);
    expect(JSON.parse(String(init.body))).toEqual({
      email: 'test@example.com',
      rememberMe: false,
    });
  });

  it('asks for a reset link with just the email', async () => {
    const response = { email: 'test@example.com', resendAvailableAt: '2026-12-01T10:00:45.000Z' };
    mockFetch.mockResolvedValueOnce({
      ok: true,
      status: 202,
      json: () => Promise.resolve(response),
    });

    await expect(requestPasswordReset({ email: 'test@example.com' })).resolves.toEqual(response);

    const [url, init] = mockFetch.mock.calls[0] as [string, RequestInit];
    expect(url).toMatch(/[/]auth[/]password[/]forgot$/);
    expect(JSON.parse(String(init.body))).toEqual({ email: 'test@example.com' });
  });
});
