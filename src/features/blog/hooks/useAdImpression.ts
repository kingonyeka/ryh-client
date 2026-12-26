'use client';

import { useEffect, useRef } from 'react';

import { sendAdImpression } from '../api';

/** An ad counts as seen once half of it is on screen (the usual display-ad rule). */
const SEEN_SHARE = 0.5;

/**
 * Counts one view of an ad per page visit, the first time it is half on screen. A copy that is
 * hidden at this size (the side card has one for desktop and one in the text) never counts.
 */
export function useAdImpression<T extends Element>(id: string) {
  const ref = useRef<T>(null);
  const hasCounted = useRef(false);

  useEffect(() => {
    const element = ref.current;
    if (!element || hasCounted.current || typeof IntersectionObserver === 'undefined') return;
    const observer = new IntersectionObserver(
      (entries) => {
        if (hasCounted.current || !entries.some((entry) => entry.isIntersecting)) return;
        hasCounted.current = true;
        observer.disconnect();
        void sendAdImpression(id);
      },
      { threshold: SEEN_SHARE },
    );
    observer.observe(element);
    return () => observer.disconnect();
  }, [id]);

  return ref;
}
