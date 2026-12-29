'use client';

import { useId, useRef, useState, type KeyboardEvent, type ReactNode } from 'react';

import { cn } from '@/lib/utils';

export type LessonTab = { id: string; label: string; content: ReactNode };

/**
 * Overview / Notes / Transcript / Resources (L·A5, L·A6): a tab list (WAI-ARIA tabs pattern;
 * the arrow keys, Home and End move between tabs).
 */
export function LessonTabs({ tabs, label }: { tabs: readonly LessonTab[]; label: string }) {
  const id = useId();
  const [selected, setSelected] = useState(tabs[0]?.id);
  const buttons = useRef<(HTMLButtonElement | null)[]>([]);
  const current = tabs.find((tab) => tab.id === selected) ?? tabs[0];

  function handleKeyDown(event: KeyboardEvent, index: number) {
    const last = tabs.length - 1;
    const target =
      event.key === 'ArrowRight'
        ? index === last
          ? 0
          : index + 1
        : event.key === 'ArrowLeft'
          ? index === 0
            ? last
            : index - 1
          : event.key === 'Home'
            ? 0
            : event.key === 'End'
              ? last
              : undefined;
    if (target === undefined) return;
    event.preventDefault();
    setSelected(tabs[target]?.id);
    buttons.current[target]?.focus();
  }

  if (!current) return null;

  return (
    <div className="mt-6">
      <div
        role="tablist"
        aria-label={label}
        className="scrollbar-none flex gap-2 overflow-x-auto border-b border-border pb-2"
      >
        {tabs.map((tab, index) => {
          const isSelected = tab.id === current.id;
          return (
            <button
              key={tab.id}
              ref={(button) => {
                buttons.current[index] = button;
              }}
              type="button"
              role="tab"
              id={`${id}-${tab.id}-tab`}
              aria-selected={isSelected}
              aria-controls={`${id}-${tab.id}`}
              tabIndex={isSelected ? 0 : -1}
              onClick={() => setSelected(tab.id)}
              onKeyDown={(event) => handleKeyDown(event, index)}
              className={cn(
                'h-10 shrink-0 press rounded-md px-6 text-body font-semibold whitespace-nowrap focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-focus md:min-w-37',
                isSelected ? 'bg-brand-deep text-on-brand' : 'text-heading hover:bg-action-hover',
              )}
            >
              {tab.label}
            </button>
          );
        })}
      </div>
      <div
        role="tabpanel"
        id={`${id}-${current.id}`}
        aria-labelledby={`${id}-${current.id}-tab`}
        className="mt-6"
      >
        {current.content}
      </div>
    </div>
  );
}
