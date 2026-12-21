import { act, renderHook } from '@testing-library/react';

import { isBackTarget, pageName } from '@/lib/page-names';

import { recordPage, resetPageHistory, useBackTarget } from './usePageHistory';

const FALLBACK = { href: '/learn', label: 'Learn' };

describe('page names', () => {
  it('names the pages a Back link can return to', () => {
    expect(pageName('/home')).toBe('Home');
    expect(pageName('/learn')).toBe('Learn');
    expect(pageName('/learn/complete-course?lesson=3')).toBe('Course');
    expect(pageName('/learn/coaching/quizzes')).toBe('Coaching');
    expect(pageName('/consultations/bk-1')).toBe('Consultations');
    expect(pageName('/profile/payments')).toBe('Payments');
    expect(pageName('/homework')).toBeUndefined();
  });

  it('never returns to a checkout or sign-in step', () => {
    expect(isBackTarget('/home')).toBe(true);
    expect(isBackTarget('/book?only=consultations')).toBe(false);
    expect(isBackTarget('/checkout/complete?order=1')).toBe(false);
    expect(isBackTarget('/login')).toBe(false);
  });
});

describe('useBackTarget', () => {
  beforeEach(() => resetPageHistory());

  it('falls back to the parent when the page was opened directly', () => {
    recordPage('/learn/complete-course');
    const { result } = renderHook(() => useBackTarget(FALLBACK));

    expect(result.current).toEqual(FALLBACK);
  });

  it('returns to the page they came from, by name (newest fixes)', () => {
    recordPage('/home');
    recordPage('/learn/complete-course');
    const { result } = renderHook(() => useBackTarget(FALLBACK));

    expect(result.current).toEqual({ href: '/home', label: 'Home' });
  });

  it('steps back instead of going round in circles', () => {
    const { result } = renderHook(() => useBackTarget(FALLBACK));
    act(() => {
      recordPage('/home');
      recordPage('/learn/complete-course');
      recordPage('/learn/complete-course/lessons/l-1');
    });
    expect(result.current).toEqual({ href: '/learn/complete-course', label: 'Course' });

    // Back to the course: its own Back now goes Home, not to the lesson.
    act(() => recordPage('/learn/complete-course'));
    expect(result.current).toEqual({ href: '/home', label: 'Home' });
  });

  it('ignores a checkout step or an unnamed page before this one', () => {
    recordPage('/checkout/complete?order=1');
    recordPage('/learn/complete-course');
    const { result, rerender } = renderHook(() => useBackTarget(FALLBACK));
    expect(result.current).toEqual(FALLBACK);

    act(() => {
      recordPage('/somewhere-new');
      recordPage('/learn/complete-course/lessons/l-1');
    });
    rerender();
    expect(result.current).toEqual(FALLBACK);
  });
});
