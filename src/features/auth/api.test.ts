import {
  checkResetLink,
  confirmBookingLink,
  login,
  requestPasswordReset,
  requestSignInLink,
  resendBookingLinkCode,
  resetPassword,
  startBookingLink,
  verifySignInLink,
} from './api';
import { SESSION } from './test-data';
import { useMockFetch } from '@/test/fetch';

const mockFetch = jest.fn();

beforeEach(() => {
  mockFetch.mockReset();
  useMockFetch(mockFetch);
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

  it('checks a reset link and sets the new password with its token', async () => {
    mockFetch
      .mockResolvedValueOnce({
        ok: true,
        status: 200,
        json: () => Promise.resolve({ email: 'test@example.com' }),
      })
      .mockResolvedValueOnce({
        ok: true,
        status: 200,
        json: () => Promise.resolve({ passwordUpdated: true }),
      });

    await expect(checkResetLink('token-1')).resolves.toEqual({ email: 'test@example.com' });
    await expect(resetPassword({ token: 'token-1', password: 'NewPassword12' })).resolves.toEqual({
      passwordUpdated: true,
    });

    const [checkUrl, checkInit] = mockFetch.mock.calls[0] as [string, RequestInit];
    const [resetUrl, resetInit] = mockFetch.mock.calls[1] as [string, RequestInit];
    expect(checkUrl).toMatch(/[/]auth[/]password[/]reset[/]check$/);
    expect(JSON.parse(String(checkInit.body))).toEqual({ token: 'token-1' });
    expect(resetUrl).toMatch(/[/]auth[/]password[/]reset$/);
    expect(JSON.parse(String(resetInit.body))).toEqual({
      token: 'token-1',
      password: 'NewPassword12',
    });
  });

  it('signs in with the token from the emailed link, without a bearer token', async () => {
    mockFetch.mockResolvedValueOnce({
      ok: true,
      status: 200,
      json: () => Promise.resolve(SESSION),
    });

    await expect(verifySignInLink('link-token')).resolves.toEqual(SESSION);

    const [url, init] = mockFetch.mock.calls[0] as [
      string,
      RequestInit & { headers: Record<string, string> },
    ];
    expect(url).toMatch(/[/]auth[/]magic-link[/]verify$/);
    expect(init.method).toBe('POST');
    expect(JSON.parse(String(init.body))).toEqual({ token: 'link-token' });
    expect(init.headers.Authorization).toBeUndefined();
  });
});

describe('booking sign-in link api', () => {
  function respond(body: unknown) {
    mockFetch.mockResolvedValueOnce({ ok: true, status: 200, json: () => Promise.resolve(body) });
  }
  function lastRequest() {
    const [url, init] = mockFetch.mock.lastCall as [string, RequestInit];
    return { url, body: JSON.parse(String(init.body)) as unknown };
  }

  it('opens the link, resends the code and confirms it, remembering the device', async () => {
    const challenge = { challengeId: 'c1', channel: 'sms' };
    respond(challenge);
    await expect(startBookingLink('tok_1')).resolves.toEqual(challenge);
    expect(lastRequest()).toEqual({
      url: expect.stringMatching(/\/auth\/booking-link$/),
      body: { token: 'tok_1' },
    });

    respond(challenge);
    await resendBookingLinkCode('c1');
    expect(lastRequest().body).toEqual({ challengeId: 'c1' });
    respond(challenge);
    await resendBookingLinkCode('c1', 'email');
    expect(lastRequest()).toEqual({
      url: expect.stringMatching(/\/auth\/booking-link\/resend$/),
      body: { challengeId: 'c1', channel: 'email' },
    });

    respond({ ...SESSION, passwordSet: false });
    await confirmBookingLink({ challengeId: 'c1', code: '123456' });
    expect(lastRequest()).toEqual({
      url: expect.stringMatching(/\/auth\/booking-link\/confirm$/),
      body: { challengeId: 'c1', code: '123456', rememberMe: true },
    });
  });
});
