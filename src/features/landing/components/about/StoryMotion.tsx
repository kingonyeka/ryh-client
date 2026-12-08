'use client';

import { useEffect, useRef, type ReactNode } from 'react';

import { useMotionAllowed } from '../../hooks/useMotionAllowed';

// How far the photo drifts at most, either way, as the section scrolls past (px).
const PARALLAX_RANGE_PX = 24;
// The timeline line has drawn up to the point that has reached this height of the window.
const LINE_DRAW_POINT = 0.6;

const clamp = (value: number) => Math.min(1, Math.max(0, value));

/**
 * About "My story" (user): the timeline line draws itself as you read, and the photo drifts gently
 * (parallax). Its blocks fade up through the marketing template's ScrollReveal. Without JavaScript,
 * or for people who prefer reduced motion, everything simply shows. The look lives in globals.css,
 * keyed on data-motion / data-story-line / data-parallax.
 */
export function StoryMotion({ children }: { children: ReactNode }) {
  const ref = useRef<HTMLDivElement>(null);
  const isOn = useMotionAllowed();

  useEffect(() => {
    const root = ref.current;
    if (!isOn || !root) return;

    let frame = 0;
    const update = () => {
      frame = 0;
      const viewport = window.innerHeight;
      const box = root.getBoundingClientRect();
      const throughSection = clamp((viewport - box.top) / (viewport + box.height));
      root.style.setProperty(
        '--story-shift',
        `${(0.5 - throughSection) * 2 * PARALLAX_RANGE_PX}px`,
      );

      const dots = root.querySelectorAll<HTMLElement>('[data-timeline-dot]');
      const first = dots[0];
      const last = dots[dots.length - 1];
      if (first && last) {
        const top = first.getBoundingClientRect().top;
        const length = last.getBoundingClientRect().top - top;
        root.style.setProperty('--story-line-length', `${length}px`);
        const drawn = length > 0 ? clamp((viewport * LINE_DRAW_POINT - top) / length) : 1;
        root.style.setProperty('--story-progress', String(drawn));
      }
    };
    const schedule = () => {
      if (!frame) frame = requestAnimationFrame(update);
    };

    update();
    window.addEventListener('scroll', schedule, { passive: true });
    window.addEventListener('resize', schedule);
    // Opening a step moves the dots below it, so the line follows its panels as they slide.
    const panels = typeof ResizeObserver === 'undefined' ? undefined : new ResizeObserver(schedule);
    root.querySelectorAll('[data-accordion-panel]').forEach((panel) => panels?.observe(panel));
    return () => {
      panels?.disconnect();
      window.removeEventListener('scroll', schedule);
      window.removeEventListener('resize', schedule);
      if (frame) cancelAnimationFrame(frame);
    };
  }, [isOn]);

  return (
    <div ref={ref} data-motion={isOn ? 'on' : undefined}>
      {children}
    </div>
  );
}
