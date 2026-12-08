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
 * blocks arriving together get a growing `--reveal-delay`. Blocks added later (filtered product
 * cards, a page streamed in after its loader) are watched too. The look lives in globals.css.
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
    const watch = (scope: ParentNode) => {
      scope.querySelectorAll('[data-reveal]:not([data-shown])').forEach((target) => {
        observer.observe(target);
      });
    };
    watch(element);

    const mutations = new MutationObserver((records) => {
      for (const record of records) {
        record.addedNodes.forEach((node) => {
          if (!(node instanceof Element)) return;
          if (node.matches('[data-reveal]:not([data-shown])')) observer.observe(node);
          watch(node);
        });
      }
    });
    mutations.observe(element, { childList: true, subtree: true });

    return () => {
      observer.disconnect();
      mutations.disconnect();
    };
  }, [root, isOn]);
}
