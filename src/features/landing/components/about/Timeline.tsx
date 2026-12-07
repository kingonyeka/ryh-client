import { cn } from '@/lib/utils';

import type { TimelineStep } from '../../types';
import { CountUpText } from '../shared/CountUp';

/** Dr. Dieter's story, 2019 to 2025: a line of dated steps, the last one in orange. */
export function Timeline({ steps }: { steps: readonly TimelineStep[] }) {
  return (
    <ol className="relative flex flex-col">
      {/* Drawn over the grey track as the story scrolls past (StoryMotion); hidden without it. */}
      <span
        aria-hidden="true"
        data-story-line
        className="pointer-events-none absolute top-3 left-3 z-10 hidden w-px -translate-x-1/2 bg-primary"
      />
      {steps.map((step, index) => {
        const isLast = index === steps.length - 1;

        return (
          <li key={step.id} data-reveal className="relative flex gap-7 pb-8 last:pb-0">
            {!isLast && (
              <span
                aria-hidden="true"
                className="absolute top-6 bottom-0 left-3 w-px -translate-x-1/2 bg-navy-100"
              />
            )}
            <span
              aria-hidden="true"
              data-timeline-dot
              className={cn(
                'relative z-20 flex size-6 shrink-0 items-center justify-center rounded-full border-2',
                step.isHighlighted ? 'border-primary bg-primary' : 'border-navy-100 bg-background',
              )}
            >
              <span
                className={cn(
                  'size-2 rounded-full',
                  step.isHighlighted ? 'bg-background' : 'bg-subtle',
                )}
              />
            </span>
            <div>
              <p
                className={cn(
                  'text-overline uppercase',
                  step.isHighlighted ? 'text-primary' : 'text-subtle',
                )}
              >
                {step.when}
              </p>
              <h3 className="mt-3 text-h1-mobile text-action-text">{step.title}</h3>
              <p className="mt-3 text-body-md leading-6.5 text-muted">{step.description}</p>
              {step.tags.length > 0 && (
                <ul className="mt-3 flex flex-wrap gap-2">
                  {step.tags.map((tag) => (
                    <li
                      key={tag}
                      className={cn(
                        'flex h-7 items-center rounded-md px-3 text-caption font-semibold',
                        step.isHighlighted
                          ? 'bg-orange-50 text-orange-700'
                          : 'bg-surface text-brand',
                      )}
                    >
                      <CountUpText text={tag} />
                    </li>
                  ))}
                </ul>
              )}
            </div>
          </li>
        );
      })}
    </ol>
  );
}
