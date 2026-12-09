import { act, renderHook } from '@testing-library/react';

import { clearGuestSession, setGuestSession } from './guest-tokens';
import { useGuestSession } from './useGuestSession';

describe('useGuestSession', () => {
  beforeEach(() => window.sessionStorage.clear());

  it('reads the stored session and follows changes', () => {
    setGuestSession({ assessmentId: 'asm-1' });
    const { result } = renderHook(() => useGuestSession());

    expect(result.current).toEqual({ assessmentId: 'asm-1', isReady: true });

    act(() => setGuestSession({ assessmentToken: 'tok' }));
    expect(result.current).toEqual({
      assessmentId: 'asm-1',
      assessmentToken: 'tok',
      isReady: true,
    });

    act(() => clearGuestSession());
    expect(result.current).toEqual({ isReady: true });
  });

  it('keeps the same object while nothing changes', () => {
    const { result, rerender } = renderHook(() => useGuestSession());
    const first = result.current;

    rerender();

    expect(result.current).toBe(first);
  });
});
