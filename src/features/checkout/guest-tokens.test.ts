import { clearGuestSession, getGuestSession, guestHeaders, setGuestSession } from './guest-tokens';

const STORAGE_KEY = 'ryh.checkout';

describe('guest-tokens', () => {
  beforeEach(() => {
    window.sessionStorage.clear();
    window.localStorage.clear();
  });

  it('starts empty', () => {
    expect(getGuestSession()).toEqual({});
    expect(guestHeaders('assessmentToken')).toEqual({});
  });

  it('merges updates, removes fields set to undefined and keeps one sessionStorage key', () => {
    setGuestSession({ assessmentId: 'asm_1', assessmentToken: 'tok-a' });
    setGuestSession({ bookingToken: 'tok-b' });
    setGuestSession({ assessmentToken: undefined });

    expect(getGuestSession()).toEqual({ assessmentId: 'asm_1', bookingToken: 'tok-b' });
    expect(Object.keys(window.sessionStorage)).toEqual([STORAGE_KEY]);
    expect(window.localStorage).toHaveLength(0);
  });

  it('builds the API headers for the tokens asked for that it holds', () => {
    setGuestSession({ assessmentToken: 'tok-a', orderToken: 'tok-o' });

    expect(guestHeaders('assessmentToken', 'bookingToken', 'orderToken')).toEqual({
      'X-Assessment-Token': 'tok-a',
      'X-Order-Token': 'tok-o',
    });
    expect(guestHeaders('orderToken')).toEqual({ 'X-Order-Token': 'tok-o' });
  });

  it('clears everything', () => {
    setGuestSession({ assessmentToken: 'tok-a' });
    clearGuestSession();

    expect(window.sessionStorage.getItem(STORAGE_KEY)).toBeNull();
    expect(getGuestSession()).toEqual({});
  });

  it.each([
    ['text that is not JSON', 'not json'],
    ['JSON of the wrong shape', JSON.stringify({ assessmentToken: 42 })],
  ])('drops %s', (_, raw) => {
    window.sessionStorage.setItem(STORAGE_KEY, raw);

    expect(getGuestSession()).toEqual({});
    expect(window.sessionStorage.getItem(STORAGE_KEY)).toBeNull();
  });
});
