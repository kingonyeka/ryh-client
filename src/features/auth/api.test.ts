import { login } from './api';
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
});
