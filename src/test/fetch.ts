/**
 * Puts `mockFetch` in place of fetch, answering the sign-in service's wake-up call (the API
 * client's `/.well-known/jwks.json` before each renewal) by itself, so tests only see their own
 * requests.
 */
export function useMockFetch(mockFetch: jest.Mock) {
  globalThis.fetch = ((url: string, init?: RequestInit) =>
    String(url).endsWith('/.well-known/jwks.json')
      ? Promise.resolve({ ok: true, status: 200 } as Response)
      : mockFetch(url, init)) as typeof fetch;
}
