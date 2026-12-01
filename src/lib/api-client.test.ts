import { api, ApiError, getErrorCode, refreshAccessToken } from './api-client';
import { getAccessToken, setAccessToken } from './auth/token-store';

const API = 'http://localhost:8000/v1';
const mockFetch = jest.fn();

beforeEach(() => {
  mockFetch.mockReset();
  globalThis.fetch = mockFetch as unknown as typeof fetch;
  setAccessToken(null);
});

function reply(status: number, body?: unknown) {
  mockFetch.mockResolvedValueOnce({
    ok: status >= 200 && status < 300,
    status,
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

  it('lets network failures through instead of signing the user out', async () => {
    setAccessToken('still-valid');
    mockFetch.mockRejectedValueOnce(new TypeError('Failed to fetch'));

    await expect(refreshAccessToken()).rejects.toThrow('Failed to fetch');
    expect(getAccessToken()).toBe('still-valid');
  });
});
