import { act, renderHook } from '@testing-library/react';
import type { FocusEvent } from 'react';

import { useAutoAdvance } from './useAutoAdvance';

const INTERVAL_MS = 1000;

function renderAutoAdvance(count = 3, holdOnFocus?: boolean) {
  return renderHook(() => useAutoAdvance({ count, intervalMs: INTERVAL_MS, holdOnFocus }));
}

// One interval per act(): the next timer is only set once React has re-rendered.
function wait(ms: number) {
  for (let left = ms; left > 0; left -= INTERVAL_MS) {
    act(() => {
      jest.advanceTimersByTime(Math.min(left, INTERVAL_MS));
    });
  }
}

function preferReducedMotion() {
  Object.defineProperty(window, 'matchMedia', {
    configurable: true,
    value: (query: string) => ({ matches: true, media: query }),
  });
}

function blurTo(isInside: boolean) {
  return {
    currentTarget: { contains: () => isInside },
    relatedTarget: null,
  } as unknown as FocusEvent<HTMLElement>;
}

describe('useAutoAdvance', () => {
  beforeEach(() => {
    jest.useFakeTimers();
  });

  afterEach(() => {
    jest.useRealTimers();
    Reflect.deleteProperty(window, 'matchMedia');
  });

  it('moves on every interval and wraps back to the first item', () => {
    const { result } = renderAutoAdvance();
    expect(result.current).toMatchObject({ index: 0, isPlaying: true, isRunning: true });

    wait(INTERVAL_MS - 1);
    expect(result.current.index).toBe(0);
    wait(1);
    expect(result.current.index).toBe(1);
    wait(INTERVAL_MS * 2);
    expect(result.current.index).toBe(0);
  });

  it('gives an item chosen by hand a full interval', () => {
    const { result } = renderAutoAdvance();

    wait(INTERVAL_MS / 2);
    act(() => result.current.goTo(2));
    wait(INTERVAL_MS / 2);
    expect(result.current.index).toBe(2);
    wait(INTERVAL_MS / 2);
    expect(result.current.index).toBe(0);
  });

  it('steps forwards and backwards, wrapping at both ends', () => {
    const { result } = renderAutoAdvance();

    act(() => result.current.previous());
    expect(result.current.index).toBe(2);
    act(() => result.current.next());
    expect(result.current.index).toBe(0);
  });

  it('stays put while paused, and moves again when played', () => {
    const { result } = renderAutoAdvance();

    act(() => result.current.togglePlaying());
    expect(result.current).toMatchObject({ isPlaying: false, isRunning: false });
    wait(INTERVAL_MS * 3);
    expect(result.current.index).toBe(0);

    act(() => result.current.togglePlaying());
    wait(INTERVAL_MS);
    expect(result.current.index).toBe(1);
  });

  it('holds while hovered, without changing the play state', () => {
    const { result } = renderAutoAdvance();

    act(() => result.current.holdProps.onMouseEnter());
    wait(INTERVAL_MS * 2);
    expect(result.current).toMatchObject({ index: 0, isPlaying: true, isRunning: false });

    act(() => result.current.holdProps.onMouseLeave());
    wait(INTERVAL_MS);
    expect(result.current.index).toBe(1);
  });

  it('carries on from where it was held, not from the start', () => {
    const { result } = renderAutoAdvance();

    wait(INTERVAL_MS * 0.6);
    act(() => result.current.holdProps.onMouseEnter());
    wait(INTERVAL_MS * 2);
    act(() => result.current.holdProps.onMouseLeave());

    wait(INTERVAL_MS * 0.4 - 1);
    expect(result.current.index).toBe(0);
    wait(1);
    expect(result.current.index).toBe(1);
  });

  it('holds while focus is inside, even as it moves between controls', () => {
    const { result } = renderAutoAdvance();

    act(() => result.current.holdProps.onFocus());
    act(() => result.current.holdProps.onBlur(blurTo(true)));
    wait(INTERVAL_MS * 2);
    expect(result.current.index).toBe(0);

    act(() => result.current.holdProps.onBlur(blurTo(false)));
    wait(INTERVAL_MS);
    expect(result.current.index).toBe(1);
  });

  it('keeps moving while focused when told not to hold on focus, but still holds on hover', () => {
    const { result } = renderAutoAdvance(3, false);

    act(() => result.current.holdProps.onFocus());
    wait(INTERVAL_MS);
    expect(result.current.index).toBe(1);

    act(() => result.current.holdProps.onMouseEnter());
    wait(INTERVAL_MS * 2);
    expect(result.current.index).toBe(1);
  });

  it("doesn't start for people who prefer reduced motion, but can be played", () => {
    preferReducedMotion();
    const { result } = renderAutoAdvance();

    expect(result.current.isPlaying).toBe(false);
    wait(INTERVAL_MS * 2);
    expect(result.current.index).toBe(0);

    act(() => result.current.togglePlaying());
    wait(INTERVAL_MS);
    expect(result.current.index).toBe(1);
  });

  it('never runs with a single item', () => {
    const { result } = renderAutoAdvance(1);

    expect(result.current.isRunning).toBe(false);
  });
});
