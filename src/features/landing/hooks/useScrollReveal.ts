'use client';

import { useEffect, type RefObject } from 'react';

// Reveal a block once a little of it is in view.
const REVEAL_THRESHOLD = 0.15;
// Blocks that come into view together appear one after another, this far apart (ms)…
const STAGGER_MS = 90;
// …up to this many steps, so a long list doesn't keep people waiting.
const MAX_STAGGER_STEPS = 4;

/**
 * Marks every `[data-reveal]` inside `root` with `data-shown` the first time it scrolls into view;
 * blocks arriving together get a growing `--reveal-delay`. The look lives in globals.css.
 */
export function useScrollReveal(root: RefObject<HTMLElement | null>, isOn: boolean) {
  useEffect(() => {
    const element = root.current;
    if (!isOn || !element) return;

    const observer = new IntersectionObserver(
      (entries) => {
        let step = 0;
        for (const entry of entries) {
          if (!entry.isIntersecting) continue;
          const target = entry.target as HTMLElement;
          target.style.setProperty(
            '--reveal-delay',
            `${Math.min(step, MAX_STAGGER_STEPS) * STAGGER_MS}ms`,
          );
          target.setAttribute('data-shown', '');
          observer.unobserve(target);
          step += 1;
        }
      },
      { threshold: REVEAL_THRESHOLD },
    );
    element.querySelectorAll('[data-reveal]').forEach((target) => observer.observe(target));
    return () => observer.disconnect();
  }, [root, isOn]);
}
