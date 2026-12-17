'use client';

import type { ComponentType, ReactNode } from 'react';

import { AccordionPanel } from '@/components/ui/Accordion';
import { ChevronDownIcon, type IconProps } from '@/components/ui/icons';
import { useAccordion } from '@/hooks/useAccordion';
import { cn } from '@/lib/utils';

export type AccordionSection = {
  id: string;
  icon: ComponentType<IconProps>;
  /** The icon tile's background. */
  tile: string;
  title: string;
  detail: string;
  content: ReactNode;
};

/** P2·32: the parts of a report, each opening under its title; the first starts open. */
export function ReportAccordion({ sections }: { sections: readonly AccordionSection[] }) {
  const { isOpen, toggle, buttonId, panelId, listRef } = useAccordion<HTMLDivElement>({
    defaultOpenIds: sections.slice(0, 1).map(({ id }) => id),
  });

  return (
    <div
      ref={listRef}
      className="mt-6 divide-y divide-border rounded-lg border border-border bg-background"
    >
      {sections.map(({ id, icon: Icon, tile, title, detail, content }) => (
        <div key={id}>
          <h2>
            <button
              id={buttonId(id)}
              type="button"
              aria-expanded={isOpen(id)}
              aria-controls={panelId(id)}
              onClick={() => toggle(id)}
              className="flex w-full items-center gap-4 rounded-lg px-4 py-4 text-left focus-visible:outline-2 focus-visible:-outline-offset-2 focus-visible:outline-focus md:px-5"
            >
              <span
                aria-hidden="true"
                className={cn(
                  'flex size-10 shrink-0 items-center justify-center rounded-md text-heading',
                  tile,
                )}
              >
                <Icon />
              </span>
              <span className="min-w-0 flex-1">
                <span className="block text-body-md font-semibold text-heading">{title}</span>
                <span className="block text-body-compact text-muted">{detail}</span>
              </span>
              <span
                aria-hidden="true"
                className={cn(
                  'flex size-8 shrink-0 items-center justify-center rounded-full motion-safe:transition-colors',
                  isOpen(id) ? 'bg-navy-900 text-on-brand' : 'bg-slate-100 text-heading',
                )}
              >
                <ChevronDownIcon
                  className={cn(
                    'size-4 motion-safe:transition-transform motion-safe:duration-300',
                    isOpen(id) && 'rotate-180',
                  )}
                />
              </span>
            </button>
          </h2>
          <AccordionPanel
            id={panelId(id)}
            labelledBy={buttonId(id)}
            isOpen={isOpen(id)}
            className="px-4 pb-5 md:px-5"
          >
            {content}
          </AccordionPanel>
        </div>
      ))}
    </div>
  );
}
