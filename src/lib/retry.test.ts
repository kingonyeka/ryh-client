import { ApiError } from './api-client';
import { retryQuery, retryTemporary } from './retry';

const status = (code: number) => new ApiError(code, {});
const offline = new TypeError('Failed to fetch');

describe('retrying queries', () => {
  it.each([
    ['a sleeping service', status(504)],
    ['no connection', offline],
  ])('waits for %s, up to three more tries', (_, error) => {
    for (const retry of [retryQuery, retryTemporary]) {
      expect([0, 1, 2, 3].map((count) => retry(count, error))).toEqual([true, true, true, false]);
    }
  });

  it('never repeats a refusal, such as missing, signed out or too many requests', () => {
    for (const code of [401, 404, 429]) {
      expect(retryQuery(0, status(code))).toBe(false);
      expect(retryTemporary(0, status(code))).toBe(false);
    }
  });

  it("tries once more after the service's own error", () => {
    expect([0, 1].map((count) => retryQuery(count, status(500)))).toEqual([true, false]);
    expect(retryQuery(0, new Error('unexpected shape'))).toBe(true);
    expect(retryTemporary(0, status(500))).toBe(false);
  });
});
