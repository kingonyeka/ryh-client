'use client';

import { useEffect, useState, type RefObject } from 'react';

/**
 * Whether any of `target` is on screen. False until the browser reports it (and always where it
 * can't), so anything gated on it, like a carousel's timer, waits until it can be seen.
 */
export function useIsInView(target: RefObject<HTMLElement | null>) {
  const [isInView, setIsInView] = useState(false);

  useEffect(() => {
    const element = target.current;
    if (!element || typeof IntersectionObserver === 'undefined') return;

    const observer = new IntersectionObserver(([entry]) => {
      setIsInView(entry?.isIntersecting ?? false);
    });
    observer.observe(element);
    return () => observer.disconnect();
  }, [target]);

  return isInView;
}
