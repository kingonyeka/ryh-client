'use client';

import { useId, useState, type ReactNode } from 'react';

import { cn } from '@/lib/utils';

import { ChevronDownIcon, MinusIcon, PlusIcon } from './icons';

export type AccordionItem = {
  id: string;
  title: string;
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

type AccordionProps = {
  items: readonly AccordionItem[];
  /** Items open on first render. */
  defaultOpenIds?: readonly string[];
  classNames?: AccordionClassNames;
  /** A chevron that turns, or a plus that becomes a minus when open. */
  icon?: 'chevron' | 'plusMinus';
  className?: string;
};

/**
 * Questions that each open their own answer (WAI-ARIA accordion): every title is a heading whose
 * button says whether its panel is expanded. Items open and close independently.
 */
export function Accordion({
  items,
  defaultOpenIds = [],
  classNames = {},
  icon = 'chevron',
  className,
}: AccordionProps) {
  const [openIds, setOpenIds] = useState<ReadonlySet<string>>(() => new Set(defaultOpenIds));
  const baseId = useId();

  function toggle(id: string) {
    setOpenIds((current) => {
      const next = new Set(current);
      if (next.has(id)) next.delete(id);
      else next.add(id);
      return next;
    });
  }

  return (
    <div className={cn('flex flex-col gap-3', className)}>
      {items.map((item) => {
        const isOpen = openIds.has(item.id);
        const buttonId = `${baseId}-${item.id}-button`;
        const panelId = `${baseId}-${item.id}-panel`;

        return (
          <div key={item.id} className={cn(classNames.item, isOpen && classNames.itemOpen)}>
            <h3>
              <button
                id={buttonId}
                type="button"
                aria-expanded={isOpen}
                aria-controls={panelId}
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
                      'size-5 shrink-0 motion-safe:transition-transform',
                      isOpen && 'rotate-180',
                    )}
                  />
                ) : isOpen ? (
                  <MinusIcon className={cn('size-5 shrink-0', classNames.icon)} />
                ) : (
                  <PlusIcon className={cn('size-5 shrink-0', classNames.icon)} />
                )}
              </button>
            </h3>
            <div
              id={panelId}
              role="region"
              aria-labelledby={buttonId}
              hidden={!isOpen}
              className={classNames.content}
            >
              {item.content}
            </div>
          </div>
        );
      })}
    </div>
  );
}
