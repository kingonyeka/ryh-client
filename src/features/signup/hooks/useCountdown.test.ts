import { act, renderHook } from '@testing-library/react';

import { formatCountdown, useCountdown } from './useCountdown';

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

describe('formatCountdown', () => {
  it.each([
    [30, '00:30'],
    [5, '00:05'],
    [75, '01:15'],
  ])('formats %i seconds as %s', (seconds, expected) => {
    expect(formatCountdown(seconds)).toBe(expected);
  });
});
