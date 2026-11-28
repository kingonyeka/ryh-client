import { api } from './api-client';

const mockFetch = jest.fn();

beforeEach(() => {
  mockFetch.mockReset();
  globalThis.fetch = mockFetch as unknown as typeof fetch;
});

function reply(status: number, body?: unknown) {
  mockFetch.mockResolvedValueOnce({
    ok: status >= 200 && status < 300,
    status,
    json: () => (body === undefined ? Promise.reject(new Error('no body')) : Promise.resolve(body)),
  });
}

describe('api', () => {
  it('calls the gateway with a request id and returns JSON', async () => {
    reply(200, { id: '1' });
    await expect(api('/catalogue/products')).resolves.toEqual({ id: '1' });

    const [url, init] = mockFetch.mock.calls[0];
    expect(url).toBe('http://localhost:8000/v1/catalogue/products');
    expect(init.headers['x-request-id']).toEqual(expect.any(String));
    expect(init.credentials).toBe('include');
  });

  it('sends a JSON body and an idempotency key', async () => {
    reply(201, { orderId: 'o1' });
    await api('/orders', { method: 'POST', body: { sku: 'x' }, idempotencyKey: 'k1' });

    const [, init] = mockFetch.mock.calls[0];
    expect(init.body).toBe('{"sku":"x"}');
    expect(init.headers['Content-Type']).toBe('application/json');
    expect(init.headers['Idempotency-Key']).toBe('k1');
  });

  it('returns undefined for 204 No Content', async () => {
    reply(204);
    await expect(api('/sessions/me', { method: 'DELETE' })).resolves.toBeUndefined();
  });

  it('throws ApiError with the problem details', async () => {
    reply(409, { title: 'Request in progress', status: 409 });
    await expect(api('/orders')).rejects.toMatchObject({
      name: 'ApiError',
      status: 409,
      message: 'Request in progress',
    });
  });

  it('uses a generic message when the error has no body', async () => {
    reply(502);
    await expect(api('/orders')).rejects.toThrow('Request failed with status 502');
  });
});
