'use client';

import { useEffect, useRef, useState } from 'react';

import { cn } from '@/lib/utils';

/** The band across the middle of the screen: the step inside it is the lit one. */
const MIDDLE_BAND = '-45% 0px -45% 0px';

type Step = { title: string; description: string };

/**
 * Understand · Reset · Support · Sustain: the step at the middle of the screen is lit as the page
 * scrolls (feedback round 5, like the About page's story).
 */
export function PlacesSteps({ steps }: { steps: readonly Step[] }) {
  const [active, setActive] = useState(0);
  const items = useRef<(HTMLLIElement | null)[]>([]);

  useEffect(() => {
    if (!('IntersectionObserver' in window)) return undefined;
    const observer = new IntersectionObserver(
      (entries) => {
        const lit = entries.find((entry) => entry.isIntersecting);
        const index = lit ? items.current.indexOf(lit.target as HTMLLIElement) : -1;
        if (index >= 0) setActive(index);
      },
      { rootMargin: MIDDLE_BAND },
    );
    items.current.forEach((item) => item && observer.observe(item));
    return () => observer.disconnect();
  }, []);

  return (
    <ol className="mt-10 divide-y divide-border">
      {steps.map((step, index) => {
        const isActive = index === active;
        return (
          <li
            key={step.title}
            ref={(item) => {
              items.current[index] = item;
            }}
            aria-current={isActive ? 'step' : undefined}
            className="flex gap-5 pt-4 pb-5 first:pt-0 last:pb-0"
          >
            <span
              aria-hidden="true"
              className={cn(
                'flex size-11 shrink-0 items-center justify-center rounded-full text-body-md font-semibold text-on-brand',
                'transition-colors duration-300 motion-reduce:transition-none',
                isActive ? 'bg-primary' : 'bg-brand-deep',
              )}
            >
              {index + 1}
            </span>
            <div>
              {/* The lit step's title turns orange with its number (newest fixes). */}
              <h3
                className={cn(
                  'text-subheading font-semibold',
                  'transition-colors duration-300 motion-reduce:transition-none',
                  isActive ? 'text-primary' : 'text-action-text',
                )}
              >
                {step.title}
              </h3>
              <p className="max-w-128 text-body-compact text-action-text">{step.description}</p>
            </div>
          </li>
        );
      })}
    </ol>
  );
}
