'use client';

import { useCallback, useEffect, useRef, useState } from 'react';

import { usePrefersReducedMotion } from '@/hooks/usePrefersReducedMotion';

/** A page counts as the one being read once its top passes this share of the window's height. */
const READING_LINE = 0.4;

/** Which sheet of a document is being read, and scrolling to another. Pages count from 1. */
export function useCurrentPage(count: number) {
  const [page, setPage] = useState(1);
  const sheets = useRef<(HTMLElement | null)[]>([]);
  const prefersReducedMotion = usePrefersReducedMotion();

  useEffect(() => {
    function handleScroll() {
      const line = window.innerHeight * READING_LINE;
      const { scrollHeight } = document.documentElement;
      // A short last page never reaches the line: the bottom of the document is enough.
      const isAtEnd = window.scrollY > 0 && window.scrollY + window.innerHeight >= scrollHeight - 1;
      const passed = sheets.current.filter(
        (sheet) => sheet && sheet.getBoundingClientRect().top <= line,
      ).length;
      setPage(isAtEnd ? count : Math.max(1, passed));
    }
    window.addEventListener('scroll', handleScroll, { passive: true });
    return () => window.removeEventListener('scroll', handleScroll);
  }, [count]);

  const sheetRef = useCallback(
    (index: number) => (sheet: HTMLElement | null) => {
      sheets.current[index] = sheet;
    },
    [],
  );

  function goTo(next: number) {
    sheets.current[next - 1]?.scrollIntoView({
      behavior: prefersReducedMotion ? 'auto' : 'smooth',
      block: 'start',
    });
  }

  return { page, goTo, sheetRef };
}
