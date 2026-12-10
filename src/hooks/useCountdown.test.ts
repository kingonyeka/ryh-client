import { act, renderHook } from '@testing-library/react';

import { formatCountdown, formatShortCountdown, secondsUntil, useCountdown } from './useCountdown';

// Each tick schedules the next one after React re-renders, so advance one second per act().
function advanceSeconds(seconds: number) {
  for (let second = 0; second < seconds; second += 1) {
    act(() => jest.advanceTimersByTime(1000));
  }
}

describe('useCountdown', () => {
  beforeEach(() => {
    jest.useFakeTimers();
  });

  afterEach(() => {
    jest.useRealTimers();
  });

  it('is idle until started', () => {
    const { result } = renderHook(() => useCountdown(30));

    expect(result.current).toMatchObject({ secondsLeft: 0, isRunning: false });
  });

  it('counts down one second at a time and stops at zero', () => {
    const { result } = renderHook(() => useCountdown(3));

    act(() => result.current.start());
    expect(result.current).toMatchObject({ secondsLeft: 3, isRunning: true });

    advanceSeconds(1);
    expect(result.current.secondsLeft).toBe(2);

    advanceSeconds(2);
    expect(result.current).toMatchObject({ secondsLeft: 0, isRunning: false });

    advanceSeconds(5);
    expect(result.current.secondsLeft).toBe(0);
  });
});

describe('useCountdown with a custom length', () => {
  afterEach(() => {
    jest.useRealTimers();
  });

  it('starts from the given seconds, rounding up and never below zero', () => {
    jest.useFakeTimers();
    const { result } = renderHook(() => useCountdown(30));

    act(() => result.current.start(12.2));
    expect(result.current.secondsLeft).toBe(13);

    act(() => result.current.start(-5));
    expect(result.current).toMatchObject({ secondsLeft: 0, isRunning: false });
  });
});

describe('secondsUntil', () => {
  afterEach(() => {
    jest.useRealTimers();
  });

  it('counts whole seconds until a time, never below zero', () => {
    jest.useFakeTimers({ now: new Date('2026-12-01T10:00:00.000Z') });

    expect(secondsUntil('2026-12-01T10:00:30.000Z')).toBe(30);
    expect(secondsUntil('2026-12-01T10:00:00.400Z')).toBe(1);
    expect(secondsUntil('2026-12-01T09:59:00.000Z')).toBe(0);
  });

  it('returns null for a time it cannot read', () => {
    expect(secondsUntil('soon')).toBeNull();
  });
});

describe('formatCountdown', () => {
  it.each([
    [30, '00:30'],
    [5, '00:05'],
    [75, '01:15'],
  ])('formats %i seconds as %s', (seconds, expected) => {
    expect(formatCountdown(seconds)).toBe(expected);
  });
});

describe('formatShortCountdown', () => {
  it.each([
    [45, '0:45'],
    [5, '0:05'],
    [75, '1:15'],
    [3599, '59:59'],
    // Over an hour (a 24-hour payment link): hours, then minutes and seconds.
    [3600, '1:00:00'],
    [86_352, '23:59:12'],
  ])('shows %i seconds as %s', (seconds, expected) => {
    expect(formatShortCountdown(seconds)).toBe(expected);
  });
});
