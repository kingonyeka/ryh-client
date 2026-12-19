import { completeSignup, resendCode, startSignup, verifyCode } from './api';
import { REGISTRATION, SESSION } from './test-data';
import { useMockFetch } from '@/test/fetch';

const mockFetch = jest.fn();

beforeEach(() => {
  mockFetch.mockReset();
  useMockFetch(mockFetch);
});

function reply(status: number, body: unknown) {
  mockFetch.mockResolvedValueOnce({ ok: true, status, json: () => Promise.resolve(body) });
}

function sent() {
  const [url, init] = mockFetch.mock.calls[0] as [
    string,
    RequestInit & { headers: Record<string, string> },
  ];
  return { url, method: init.method, body: JSON.parse(String(init.body)), headers: init.headers };
}

describe('sign-up api', () => {
  it('registers the details with an idempotency key', async () => {
    reply(201, REGISTRATION);
    const details = { fullName: 'Jane Test', email: 'test@example.com', phone: '+1 555 014 2290' };

    await expect(startSignup(details, { idempotencyKey: 'key-1' })).resolves.toEqual(REGISTRATION);

    expect(sent()).toMatchObject({ method: 'POST', body: details });
    expect(sent().url).toMatch(/\/auth\/register$/);
    expect(sent().headers['Idempotency-Key']).toBe('key-1');
  });

  it('leaves an empty phone out of the registration', async () => {
    reply(201, { ...REGISTRATION, phoneMasked: null });

    await startSignup(
      { fullName: 'Jane Test', email: 'test@example.com', phone: '' },
      { idempotencyKey: 'key-2' },
    );

    expect(sent().body).toEqual({ fullName: 'Jane Test', email: 'test@example.com' });
  });

  it('verifies the code for a registration', async () => {
    reply(200, { registrationToken: 'reg-token', expiresAt: '2026-12-01T10:30:00.000Z' });

    await verifyCode({ registrationId: 'reg-1', code: '482916' });

    expect(sent().url).toMatch(/\/auth\/register\/verify$/);
    expect(sent().body).toEqual({ registrationId: 'reg-1', code: '482916' });
  });

  it('asks for a new code', async () => {
    reply(200, REGISTRATION);

    await expect(resendCode({ registrationId: 'reg-1' })).resolves.toEqual(REGISTRATION);

    expect(sent().url).toMatch(/\/auth\/register\/resend$/);
  });

  it('completes sign-up, keeping the user signed in, and returns the session', async () => {
    reply(201, SESSION);

    await expect(
      completeSignup(
        { registrationToken: 'reg-token', password: 'Password12' },
        { idempotencyKey: 'key-2' },
      ),
    ).resolves.toEqual(SESSION);

    expect(sent().url).toMatch(/\/auth\/register\/complete$/);
    expect(sent().body).toEqual({
      registrationToken: 'reg-token',
      password: 'Password12',
      rememberMe: true,
    });
    expect(sent().headers['Idempotency-Key']).toBe('key-2');
    expect(sent().headers.Authorization).toBeUndefined();
  });
});
