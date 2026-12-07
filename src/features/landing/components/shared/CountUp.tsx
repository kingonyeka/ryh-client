'use client';

import { useEffect, useRef, useState } from 'react';

import { useMotionAllowed } from '../../hooks/useMotionAllowed';

const DURATION_MS = 1200;
const IN_VIEW_THRESHOLD = 0.6;

const easeOut = (progress: number) => 1 - (1 - progress) ** 3;

/**
 * A number that counts up from 0 the first time it scrolls into view. The server, screen readers
 * and people who prefer reduced motion get the final number straight away.
 */
export function CountUp({ value }: { value: number }) {
  const ref = useRef<HTMLSpanElement>(null);
  const isOn = useMotionAllowed();
  const [shown, setShown] = useState<number | null>(null);

  useEffect(() => {
    const element = ref.current;
    if (!isOn || !element) return;

    let frame = 0;
    const observer = new IntersectionObserver(
      ([entry]) => {
        if (!entry?.isIntersecting) return;
        observer.disconnect();
        const startedAt = performance.now();
        const tick = (now: number) => {
          const progress = Math.min(1, (now - startedAt) / DURATION_MS);
          setShown(Math.round(easeOut(progress) * value));
          if (progress < 1) frame = requestAnimationFrame(tick);
        };
        frame = requestAnimationFrame(tick);
      },
      { threshold: IN_VIEW_THRESHOLD },
    );
    observer.observe(element);
    return () => {
      observer.disconnect();
      cancelAnimationFrame(frame);
    };
  }, [isOn, value]);

  return (
    <span ref={ref}>
      <span aria-hidden="true">{shown ?? value}</span>
      <span className="sr-only">{value}</span>
    </span>
  );
}

/** Text with every whole number in it counting up, e.g. "Cohorts capped at 12, …". */
export function CountUpText({ text }: { text: string }) {
  return (
    <>
      {text
        .split(/(\d+)/)
        .map((part, index) =>
          /^\d+$/.test(part) ? <CountUp key={index} value={Number(part)} /> : part,
        )}
    </>
  );
}
