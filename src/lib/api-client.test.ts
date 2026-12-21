import {
  api,
  apiBlob,
  ApiError,
  getErrorCode,
  RATE_LIMITED,
  refreshAccessToken,
  REFRESH_LOCK,
} from './api-client';
import {
  forgetSession,
  getAccessToken,
  setAccessToken,
  SIGNED_IN_HINT_KEY,
} from './auth/token-store';
import { useMockFetch } from '@/test/fetch';

const API = 'http://localhost:8000/v1';
const mockFetch = jest.fn();

/** Someone signed in on this browser before, so a page load renews the session. */
function rememberSignIn() {
  localStorage.setItem(SIGNED_IN_HINT_KEY, '1');
}

beforeEach(() => {
  mockFetch.mockReset();
  useMockFetch(mockFetch);
  setAccessToken(null);
  rememberSignIn();
});

function reply(status: number, body?: unknown, headers: Record<string, string> = {}) {
  mockFetch.mockResolvedValueOnce({
    ok: status >= 200 && status < 300,
    status,
    headers: new Headers(headers),
    json: () => (body === undefined ? Promise.reject(new Error('no body')) : Promise.resolve(body)),
  });
}

function call(index: number) {
  const [url, init] = mockFetch.mock.calls[index] as [
    string,
    RequestInit & { headers: Record<string, string> },
  ];
  return { url, init, headers: init.headers };
}

describe('api', () => {
  it('calls the gateway with a request id and returns JSON', async () => {
    reply(200, { id: '1' });
    await expect(api('/catalogue/products')).resolves.toEqual({ id: '1' });

    const { url, init, headers } = call(0);
    expect(url).toBe(`${API}/catalogue/products`);
    expect(headers['x-request-id']).toEqual(expect.any(String));
    expect(init.credentials).toBe('include');
  });

  it('sends a JSON body and an idempotency key', async () => {
    reply(201, { orderId: 'o1' });
    await api('/orders', { method: 'POST', body: { sku: 'x' }, idempotencyKey: 'k1' });

    const { init, headers } = call(0);
    expect(init.body).toBe('{"sku":"x"}');
    expect(headers['Content-Type']).toBe('application/json');
    expect(headers['Idempotency-Key']).toBe('k1');
  });

  it('sends form data as-is, leaving its Content-Type to the browser', async () => {
    reply(200, { id: '1' });
    const form = new FormData();
    form.append('photo', new Blob(['x'], { type: 'image/jpeg' }), 'photo.jpg');

    await api('/account/photo', { method: 'PUT', body: form });

    const { init, headers } = call(0);
    expect(init.body).toBe(form);
    expect(headers['Content-Type']).toBeUndefined();
  });

  it('returns undefined for 204 No Content', async () => {
    reply(204);
    await expect(api('/sessions/me', { method: 'DELETE' })).resolves.toBeUndefined();
  });

  it('throws ApiError with the problem details and its code', async () => {
    reply(409, {
      title: 'That email has an account',
      status: 409,
      code: 'email_already_registered',
    });

    const error = await api('/auth/register').catch((caught: unknown) => caught);

    expect(error).toBeInstanceOf(ApiError);
    expect(error).toMatchObject({ status: 409, message: 'That email has an account' });
    expect(getErrorCode(error)).toBe('email_already_registered');
  });

  it('uses a generic message when the error has no body', async () => {
    reply(502);
    await expect(api('/orders')).rejects.toThrow('Request failed with status 502');
  });

  it("turns the gateway's rate limit into a rate_limited error with the wait from Retry-After", async () => {
    reply(429, { message: 'API rate limit exceeded' }, { 'Retry-After': '42' });

    const error = await api('/auth/login').catch((caught: unknown) => caught);

    expect(error).toBeInstanceOf(ApiError);
    expect(getErrorCode(error)).toBe(RATE_LIMITED);
    expect((error as ApiError).problem).toMatchObject({
      detail: 'API rate limit exceeded',
      retryAfterSeconds: 42,
    });
  });

  it('keeps a service error as it is, even with a Retry-After header', async () => {
    const problem = { code: 'resend_too_soon', detail: 'Wait a moment', retryAfterSeconds: 30 };
    reply(429, problem, { 'Retry-After': '30' });

    const error = await api('/auth/magic-link').catch((caught: unknown) => caught);

    expect((error as ApiError).problem).toEqual(problem);
  });

  it('uses the message of other gateway errors without a code', async () => {
    reply(413, { message: 'Request size limit exceeded' });

    const error = await api('/orders').catch((caught: unknown) => caught);

    expect(getErrorCode(error)).toBeUndefined();
    expect(error).toMatchObject({ status: 413, message: 'Request size limit exceeded' });
    expect((error as ApiError).problem.retryAfterSeconds).toBeUndefined();
  });

  it('copes with an error body that is not an object', async () => {
    reply(502, 'Bad gateway');

    const error = await api('/orders').catch((caught: unknown) => caught);

    expect(error).toMatchObject({ status: 502, message: 'Request failed with status 502' });
    expect(getErrorCode(error)).toBeUndefined();
  });

  it('ignores a Retry-After header that is a date', async () => {
    reply(
      429,
      { message: 'API rate limit exceeded' },
      { 'Retry-After': 'Wed, 02 Dec 2026 10:00:00 GMT' },
    );

    const error = await api('/auth/login').catch((caught: unknown) => caught);

    expect((error as ApiError).problem.retryAfterSeconds).toBeUndefined();
  });

  it('has no error code for errors that did not come from the API', () => {
    expect(getErrorCode(new Error('network down'))).toBeUndefined();
  });
});

describe('api with a session', () => {
  it('sends the access token as a bearer token', async () => {
    setAccessToken('token-1');
    reply(200, { id: 'me' });

    await api('/account/me');

    expect(call(0).headers.Authorization).toBe('Bearer token-1');
  });

  it('leaves the token off when auth is turned off', async () => {
    setAccessToken('token-1');
    reply(200, {});

    await api('/auth/register', { method: 'POST', auth: false });

    expect(call(0).headers.Authorization).toBeUndefined();
  });

  it('refreshes an expired token once and retries the request', async () => {
    setAccessToken('old-token');
    reply(401, { status: 401, code: 'token_expired' });
    reply(200, { accessToken: 'new-token', accessTokenExpiresAt: '2026-12-01T10:00:00.000Z' });
    reply(200, { id: 'me' });

    await expect(api('/account/me')).resolves.toEqual({ id: 'me' });

    expect(call(1).url).toBe(`${API}/auth/refresh`);
    expect(call(1).headers.Authorization).toBeUndefined();
    expect(call(2).headers.Authorization).toBe('Bearer new-token');
    expect(getAccessToken()).toBe('new-token');
  });

  it('gives up with the original error when the refresh is refused', async () => {
    setAccessToken('old-token');
    reply(401, { status: 401, code: 'token_expired' });
    reply(401, { status: 401, code: 'session_expired' });

    const error = await api('/account/me').catch((caught: unknown) => caught);

    expect(getErrorCode(error)).toBe('token_expired');
    expect(getAccessToken()).toBeNull();
    expect(mockFetch).toHaveBeenCalledTimes(2);
  });

  it('does not refresh for other 401 errors', async () => {
    setAccessToken('bad-token');
    reply(401, { status: 401, code: 'token_invalid' });

    await expect(api('/account/me')).rejects.toMatchObject({ status: 401 });
    expect(mockFetch).toHaveBeenCalledTimes(1);
  });
});

describe('api after a page load', () => {
  const SESSION = { accessToken: 'restored', accessTokenExpiresAt: '2026-12-01T10:00:00.000Z' };
  const NO_SESSION = { status: 401, code: 'session_expired' };
  const paths = () => mockFetch.mock.calls.map(([url]) => String(url).replace(API, ''));

  beforeEach(forgetSession);

  it('restores the session before asking for anything private', async () => {
    reply(200, SESSION);
    reply(200, { id: 'booking-1' });

    await expect(api('/bookings/booking-1')).resolves.toEqual({ id: 'booking-1' });

    expect(paths()).toEqual(['/auth/refresh', '/bookings/booking-1']);
    expect(call(1).headers.Authorization).toBe('Bearer restored');
  });

  it('restores it once, however many requests are waiting', async () => {
    reply(200, SESSION);
    reply(200, {});
    reply(200, {});

    await Promise.all([api('/bookings/1'), api('/orders/1')]);
    reply(200, {});
    await api('/credits');

    expect(paths()).toEqual(['/auth/refresh', '/bookings/1', '/orders/1', '/credits']);
    expect(call(2).headers.Authorization).toBe('Bearer restored');
  });

  it('asks as a guest when nobody is signed in, and only checks once', async () => {
    reply(401, NO_SESSION);
    reply(200, {});
    reply(200, {});

    await api('/bookings/1', { headers: { 'X-Booking-Token': 'guest' } });
    await api('/bookings/1');

    expect(paths()).toEqual(['/auth/refresh', '/bookings/1', '/bookings/1']);
    expect(call(1).headers.Authorization).toBeUndefined();
    expect(call(1).headers['X-Booking-Token']).toBe('guest');
  });

  it('does not ask to renew when nobody has signed in on this browser', async () => {
    localStorage.removeItem(SIGNED_IN_HINT_KEY);
    reply(200, { id: 'booking-1' });

    await api('/bookings/1', { headers: { 'X-Booking-Token': 'guest' } });

    expect(paths()).toEqual(['/bookings/1']);
    expect(call(0).headers.Authorization).toBeUndefined();
  });

  it('remembers a sign-in on this browser until the session is refused', async () => {
    localStorage.removeItem(SIGNED_IN_HINT_KEY);
    setAccessToken('token-1');
    expect(localStorage.getItem(SIGNED_IN_HINT_KEY)).toBe('1');

    forgetSession();
    reply(401, NO_SESSION);
    await expect(refreshAccessToken()).resolves.toBeNull();
    expect(localStorage.getItem(SIGNED_IN_HINT_KEY)).toBeNull();
  });

  it('does not make public requests wait for the session', async () => {
    reply(200, { products: [] });

    await api('/products', { auth: false });

    expect(paths()).toEqual(['/products']);
  });

  it.each([401, 404])(
    "reports why the session couldn't be checked, not the %s it led to",
    async (status) => {
      reply(504, { message: 'The upstream server is timing out' });
      reply(status, { status, code: 'booking_not_found' });

      await expect(api('/bookings/1')).rejects.toMatchObject({ status: 504 });

      // The next try checks again.
      reply(200, SESSION);
      reply(200, { id: '1' });
      await expect(api('/bookings/1')).resolves.toEqual({ id: '1' });
    },
  );

  it("still answers a guest when the session can't be checked", async () => {
    mockFetch.mockRejectedValueOnce(new TypeError('Failed to fetch'));
    reply(200, { id: '1' });

    await expect(api('/bookings/1')).resolves.toEqual({ id: '1' });
  });
});

describe('refreshAccessToken', () => {
  it('runs only one refresh at a time', async () => {
    reply(200, { accessToken: 'new-token', accessTokenExpiresAt: '2026-12-01T10:00:00.000Z' });

    const [first, second] = await Promise.all([refreshAccessToken(), refreshAccessToken()]);

    expect(first).toBe('new-token');
    expect(second).toBe('new-token');
    expect(mockFetch).toHaveBeenCalledTimes(1);
  });

  it('resolves to null when there is no session', async () => {
    setAccessToken('stale');
    reply(401, { status: 401, code: 'session_expired' });

    await expect(refreshAccessToken()).resolves.toBeNull();
    expect(getAccessToken()).toBeNull();
  });

  it.each([429, 500, 504])('keeps the session when the refresh fails with a %s', async (status) => {
    setAccessToken('old-token');
    reply(status, { message: 'The upstream server is timing out' });

    await expect(refreshAccessToken()).rejects.toMatchObject({ status });
    expect(getAccessToken()).toBe('old-token');
  });

  it('waits a second and asks once more when another tab is renewing', async () => {
    jest.useFakeTimers();
    try {
      reply(409, { status: 409, code: 'refresh_in_progress' });
      reply(200, { accessToken: 'shared-token', accessTokenExpiresAt: '2026-12-01T10:00:00.000Z' });

      const renewed = refreshAccessToken();
      await jest.advanceTimersByTimeAsync(1000);

      await expect(renewed).resolves.toBe('shared-token');
      expect(mockFetch).toHaveBeenCalledTimes(2);
    } finally {
      jest.useRealTimers();
    }
  });

  it('keeps the session when the second ask is still refused', async () => {
    jest.useFakeTimers();
    try {
      setAccessToken('old-token');
      reply(409, { status: 409, code: 'refresh_in_progress' });
      reply(409, { status: 409, code: 'refresh_in_progress' });

      const renewed = refreshAccessToken();
      const outcome = expect(renewed).rejects.toMatchObject({ status: 409 });
      await jest.advanceTimersByTimeAsync(1000);

      await outcome;
      expect(getAccessToken()).toBe('old-token');
    } finally {
      jest.useRealTimers();
    }
  });

  it('lets network failures through instead of signing the user out', async () => {
    setAccessToken('still-valid');
    mockFetch.mockRejectedValueOnce(new TypeError('Failed to fetch'));

    await expect(refreshAccessToken()).rejects.toThrow('Failed to fetch');
    expect(getAccessToken()).toBe('still-valid');
  });
});

describe('refreshAccessToken across tabs', () => {
  afterEach(() => {
    Reflect.deleteProperty(navigator, 'locks');
  });

  it('waits while another tab refreshes, then refreshes with the new cookie', async () => {
    let releaseOtherTab = () => {};
    const otherTab = new Promise<void>((resolve) => {
      releaseOtherTab = resolve;
    });
    const request = jest.fn((_name: string, task: () => Promise<unknown>) => otherTab.then(task));
    Object.defineProperty(navigator, 'locks', { value: { request }, configurable: true });
    reply(200, { accessToken: 'new-token', accessTokenExpiresAt: '2026-12-01T10:00:00.000Z' });

    const refreshed = refreshAccessToken();
    await Promise.resolve();

    expect(request).toHaveBeenCalledWith(REFRESH_LOCK, expect.any(Function));
    expect(mockFetch).not.toHaveBeenCalled();

    releaseOtherTab();

    await expect(refreshed).resolves.toBe('new-token');
    expect(mockFetch).toHaveBeenCalledTimes(1);
  });

  it('still signs the tab out when the session has ended', async () => {
    const request = jest.fn((_name: string, task: () => Promise<unknown>) => task());
    Object.defineProperty(navigator, 'locks', { value: { request }, configurable: true });
    setAccessToken('stale');
    reply(401, { status: 401, code: 'session_expired' });

    await expect(refreshAccessToken()).resolves.toBeNull();
    expect(getAccessToken()).toBeNull();
  });
});

describe('apiBlob', () => {
  function replyFile(status: number, body: unknown, headers: Record<string, string> = {}) {
    mockFetch.mockResolvedValueOnce({
      ok: status >= 200 && status < 300,
      status,
      headers: new Headers(headers),
      blob: () => Promise.resolve(new Blob(['%PDF'], { type: 'application/pdf' })),
      json: () => Promise.resolve(body),
    });
  }

  it('returns the file and the name from Content-Disposition, with the token', async () => {
    setAccessToken('access-1');
    replyFile(200, undefined, {
      'Content-Disposition': 'attachment; filename="reclaim-assessment-RYH-A-1.pdf"',
    });

    const file = await apiBlob('/assessments/a1/profile/pdf', { headers: { 'X-Extra': '1' } });

    expect(file.filename).toBe('reclaim-assessment-RYH-A-1.pdf');
    expect(file.blob.type).toBe('application/pdf');
    const { headers } = call(0);
    expect(headers.Accept).toBe('*/*');
    expect(headers.Authorization).toBe('Bearer access-1');
    expect(headers['X-Extra']).toBe('1');
  });

  it('has no name when the API gives none', async () => {
    replyFile(200, undefined);

    await expect(apiBlob('/file')).resolves.toMatchObject({ filename: undefined });
  });

  it('throws the API problem for an error', async () => {
    replyFile(409, { code: 'assessment_not_submitted', title: 'Not submitted' });

    const error: unknown = await apiBlob('/file').catch((e: unknown) => e);
    expect(error).toBeInstanceOf(ApiError);
    expect(getErrorCode(error)).toBe('assessment_not_submitted');
  });
});

describe('waking the sign-in service before renewing', () => {
  const calls: string[] = [];
  const answer = (status: number, body?: unknown) =>
    Promise.resolve({
      ok: status >= 200 && status < 300,
      status,
      headers: new Headers(),
      json: () => Promise.resolve(body),
    } as Response);

  beforeEach(() => {
    calls.length = 0;
    jest.useFakeTimers();
  });
  afterEach(() => jest.useRealTimers());

  it('asks its public keys first, waits while it is still starting, then renews', async () => {
    const wake = [504, 503, 200];
    globalThis.fetch = ((url: string) => {
      calls.push(String(url));
      if (String(url).endsWith('/.well-known/jwks.json')) return answer(wake.shift() ?? 200);
      return answer(200, {
        accessToken: 'new-token',
        accessTokenExpiresAt: '2026-12-01T10:00:00.000Z',
      });
    }) as typeof fetch;

    const renewed = refreshAccessToken();
    await jest.advanceTimersByTimeAsync(3000);
    await expect(renewed).resolves.toBe('new-token');

    expect(calls).toEqual([
      'http://localhost:8000/.well-known/jwks.json',
      'http://localhost:8000/.well-known/jwks.json',
      'http://localhost:8000/.well-known/jwks.json',
      `${API}/auth/refresh`,
    ]);
  });

  it('goes on to renew after the last try, or at once without a connection', async () => {
    let wakes = 0;
    globalThis.fetch = ((url: string) => {
      if (String(url).endsWith('/.well-known/jwks.json')) {
        wakes += 1;
        return answer(504);
      }
      calls.push(String(url));
      return answer(200, {
        accessToken: 'later-token',
        accessTokenExpiresAt: '2026-12-01T10:00:00.000Z',
      });
    }) as typeof fetch;

    const renewed = refreshAccessToken();
    await jest.advanceTimersByTimeAsync(6000);
    await expect(renewed).resolves.toBe('later-token');
    expect(wakes).toBe(6);
    expect(calls).toEqual([`${API}/auth/refresh`]);

    wakes = 0;
    globalThis.fetch = ((url: string) => {
      if (String(url).endsWith('/.well-known/jwks.json')) {
        wakes += 1;
        return Promise.reject(new TypeError('Failed to fetch'));
      }
      return answer(200, {
        accessToken: 'offline-token',
        accessTokenExpiresAt: '2026-12-01T10:00:00.000Z',
      });
    }) as typeof fetch;
    await expect(refreshAccessToken()).resolves.toBe('offline-token');
    expect(wakes).toBe(1);
  });
});
