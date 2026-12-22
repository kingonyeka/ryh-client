'use client';

import type { ReactNode } from 'react';

import { useAccordion, type AccordionMode } from '@/hooks/useAccordion';
import { cn } from '@/lib/utils';

import { ChevronDownIcon, MinusIcon, PlusIcon } from './icons';

export type AccordionItem = {
  id: string;
  title: ReactNode;
  content: ReactNode;
};

type AccordionClassNames = {
  /** Every item's box. */
  item?: string;
  /** Added to an open item's box. */
  itemOpen?: string;
  title?: string;
  content?: string;
  /** The plus / minus icon. */
  icon?: string;
};

type AccordionPanelProps = {
  id: string;
  /** The button that opens it, which names the region. */
  labelledBy: string;
  isOpen: boolean;
  /** Classes for the content box (spacing, type). */
  className?: string;
  children: ReactNode;
};

/**
 * An accordion item's answer. It slides open and shut (the grid row grows from 0fr to 1fr) unless
 * motion is reduced; once shut it is hidden from screen readers, the keyboard and find-in-page.
 */
export function AccordionPanel({
  id,
  labelledBy,
  isOpen,
  className,
  children,
}: AccordionPanelProps) {
  return (
    <div
      id={id}
      role="region"
      aria-labelledby={labelledBy}
      inert={!isOpen}
      data-accordion-panel=""
      className={cn(
        'grid ease-out motion-safe:transition-[grid-template-rows] motion-safe:duration-300',
        isOpen ? 'grid-rows-[1fr]' : 'grid-rows-[0fr]',
      )}
    >
      <div
        data-accordion-inner=""
        // Visibility switches at the end of a close and the start of an open, so the answer
        // stays readable while it slides.
        style={{ visibility: isOpen ? 'visible' : 'hidden' }}
        className="min-h-0 overflow-hidden motion-safe:transition-[visibility] motion-safe:duration-300"
      >
        <div className={className}>{children}</div>
      </div>
    </div>
  );
}

/** A plus that turns into a minus when its item is open. */
export function PlusMinusIcon({ isOpen, className }: { isOpen: boolean; className?: string }) {
  const motion = 'absolute inset-0 size-5 motion-safe:transition motion-safe:duration-300';

  return (
    <span aria-hidden="true" className="relative size-5 shrink-0">
      <PlusIcon className={cn(motion, isOpen && 'rotate-90 opacity-0', className)} />
      <MinusIcon className={cn(motion, !isOpen && '-rotate-90 opacity-0', className)} />
    </span>
  );
}

type AccordionProps = {
  items: readonly AccordionItem[];
  /** Items open on first render. */
  defaultOpenIds?: readonly string[];
  /** `single`: opening one closes the others. */
  mode?: AccordionMode;
  /** Keep room for the longest answer, so the list never changes height. */
  isHeightReserved?: boolean;
  classNames?: AccordionClassNames;
  /** A chevron that turns, or a plus that becomes a minus when open. */
  icon?: 'chevron' | 'plusMinus';
  /** The titles' heading level: 4 when the list sits under its own h3. */
  headingLevel?: 3 | 4;
  className?: string;
};

/**
 * Questions that each open their own answer (WAI-ARIA accordion): every title is a heading whose
 * button says whether its panel is expanded. Answers slide open; in `single` mode one is open at
 * a time, and clicking the open one closes it.
 */
export function Accordion({
  items,
  defaultOpenIds = [],
  mode = 'multiple',
  isHeightReserved = false,
  classNames = {},
  icon = 'chevron',
  headingLevel = 3,
  className,
}: AccordionProps) {
  const Heading = headingLevel === 4 ? 'h4' : 'h3';
  const {
    listRef,
    listStyle,
    isOpen: isItemOpen,
    toggle,
    buttonId: buttonIdFor,
    panelId,
  } = useAccordion<HTMLDivElement>({ mode, defaultOpenIds, isHeightReserved });

  return (
    <div ref={listRef} style={listStyle} className={cn('flex flex-col gap-3', className)}>
      {items.map((item) => {
        const isOpen = isItemOpen(item.id);
        const buttonId = buttonIdFor(item.id);

        return (
          <div
            key={item.id}
            data-accordion-item=""
            className={cn(
              'motion-safe:transition-colors',
              classNames.item,
              isOpen && classNames.itemOpen,
            )}
          >
            <Heading>
              <button
                id={buttonId}
                type="button"
                aria-expanded={isOpen}
                aria-controls={panelId(item.id)}
                onClick={() => toggle(item.id)}
                className={cn(
                  'flex w-full items-center justify-between gap-4 rounded-sm text-left',
                  'focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-focus',
                  classNames.title,
                )}
              >
                {item.title}
                {icon === 'chevron' ? (
                  <ChevronDownIcon
                    className={cn(
                      'size-5 shrink-0 motion-safe:transition-transform motion-safe:duration-300',
                      isOpen && 'rotate-180',
                    )}
                  />
                ) : (
                  <PlusMinusIcon isOpen={isOpen} className={classNames.icon} />
                )}
              </button>
            </Heading>
            <AccordionPanel
              id={panelId(item.id)}
              labelledBy={buttonId}
              isOpen={isOpen}
              className={classNames.content}
            >
              {item.content}
            </AccordionPanel>
          </div>
        );
      })}
    </div>
  );
}
