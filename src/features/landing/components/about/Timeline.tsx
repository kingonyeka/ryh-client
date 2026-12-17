'use client';

import { AccordionPanel } from '@/components/ui/Accordion';
import { ChevronDownIcon } from '@/components/ui/icons';
import { useAccordion } from '@/hooks/useAccordion';
import { cn } from '@/lib/utils';

import type { TimelineStep } from '../../types';
import { CountUpText } from '../shared/CountUp';

import { useActiveStoryStep } from './StoryMotion';

// Colour changes as the active step moves down the line.
const ACTIVE_FADE = 'motion-safe:transition-colors motion-safe:duration-300';

/**
 * Dr. Dieter's story, 2019 to 2025: a line of dated steps. The active one is orange: it moves down
 * as the line draws (StoryMotion), and without motion it's the highlighted last step. Each step
 * opens like an FAQ (user): its date and title show, the rest opens on click, one step at a time,
 * all closed at first (user, 2026-12-12), and the list keeps the same height so the page doesn't
 * jump.
 */
export function Timeline({ steps }: { steps: readonly TimelineStep[] }) {
  const activeStep = useActiveStoryStep();
  const activeIndex = activeStep ?? steps.findIndex((step) => step.isHighlighted);
  const {
    listRef,
    listStyle,
    isOpen: isStepOpen,
    toggle,
    buttonId: buttonIdFor,
    panelId: panelIdFor,
  } = useAccordion<HTMLOListElement>({
    mode: 'single',
    isHeightReserved: true,
  });

  return (
    <ol ref={listRef} style={listStyle} className="relative flex flex-col">
      {/* Drawn over the grey track as the story scrolls past (StoryMotion); hidden without it. */}
      <span
        aria-hidden="true"
        data-story-line
        className="pointer-events-none absolute top-3 left-3 z-10 hidden w-px -translate-x-1/2 bg-primary"
      />
      {steps.map((step, index) => {
        const isLast = index === steps.length - 1;
        const isActive = index === activeIndex;
        const isOpen = isStepOpen(step.id);
        const buttonId = buttonIdFor(step.id);
        const panelId = panelIdFor(step.id);

        return (
          // Spread out so each step gets its own stretch of scrolling (user, 2026-12-12), by as
          // much as ends the list level with the photos beside it (user, 2026-12-17).
          <li
            key={step.id}
            data-reveal
            data-accordion-item=""
            className="relative flex gap-7 not-last:pb-12 md:not-last:pb-16 lg:not-last:pb-10 min-[90rem]:not-last:pb-14 3xl:not-last:pb-20"
          >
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
                ACTIVE_FADE,
                isActive ? 'border-primary bg-primary' : 'border-navy-100 bg-background',
              )}
            >
              <span
                className={cn(
                  'size-2 rounded-full',
                  ACTIVE_FADE,
                  isActive ? 'bg-background' : 'bg-subtle',
                )}
              />
            </span>
            <div className="min-w-0 flex-1">
              <h3>
                <button
                  id={buttonId}
                  type="button"
                  aria-expanded={isOpen}
                  aria-controls={panelId}
                  onClick={() => toggle(step.id)}
                  className="flex w-full flex-col rounded-sm text-left focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-focus"
                >
                  <span
                    className={cn(
                      'text-overline uppercase',
                      ACTIVE_FADE,
                      isActive ? 'text-primary' : 'text-subtle',
                    )}
                  >
                    {step.when}
                    <span className="sr-only">, </span>
                  </span>
                  <span className="mt-3 flex w-full items-start justify-between gap-4">
                    <span className="text-h1-mobile text-action-text">{step.title}</span>
                    <ChevronDownIcon
                      className={cn(
                        'mt-1 size-5 shrink-0 text-action-text motion-safe:transition-transform motion-safe:duration-300',
                        isOpen && 'rotate-180',
                      )}
                    />
                  </span>
                </button>
              </h3>
              <AccordionPanel id={panelId} labelledBy={buttonId} isOpen={isOpen}>
                <p className="mt-3 text-body-md leading-6.5 text-muted">{step.description}</p>
                {step.tags.length > 0 && (
                  <ul className="mt-3 flex flex-wrap gap-2">
                    {step.tags.map((tag) => (
                      <li
                        key={tag}
                        className={cn(
                          'flex h-7 items-center rounded-md px-3 text-caption font-semibold',
                          isActive ? 'bg-orange-50 text-orange-700' : 'bg-surface text-brand',
                        )}
                      >
                        {/* The story's results count up when their step opens (user). One span,
                            so the flex row keeps the space in "220 lb". */}
                        <span>
                          <CountUpText text={tag} />
                        </span>
                      </li>
                    ))}
                  </ul>
                )}
              </AccordionPanel>
            </div>
          </li>
        );
      })}
    </ol>
  );
}
