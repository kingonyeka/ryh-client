'use client';

import { useEffect } from 'react';

/**
 * Once the page has mounted, brings the `#section` in the address into view. Next.js usually does
 * this on its own, but arriving from another page (e.g. the footer's "30-min Fit Consultation" →
 * `/#consultations`) it sometimes leaves the window where it was. Scrolling to the same place
 * twice is harmless.
 */
export function useScrollToHash() {
  useEffect(() => {
    const id = decodeURIComponent(window.location.hash.slice(1));
    if (id) document.getElementById(id)?.scrollIntoView();
  }, []);
}
