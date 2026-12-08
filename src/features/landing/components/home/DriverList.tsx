'use client';

import { useRef, type KeyboardEvent } from 'react';

import { ArrowRightIcon } from '@/components/ui/icons';
import { cn } from '@/lib/utils';

import type { Driver } from '../../types';

import { driverNumber, DRIVER_PANEL_ID, driverTabId } from './driver-ids';

type DriverListProps = {
  drivers: readonly Driver[];
  activeIndex: number;
  onSelect: (index: number) => void;
  /** While the explorer moves on by itself: a line on the open driver fills until the next. */
  progress?: { durationMs: number; isPaused: boolean };
};

/**
 * The six drivers as tabs in a card: one column on phones and from 1200px, two on tablets. Arrow
 * keys, Home and End move between them and show each one straight away.
 */
export function DriverList({ drivers, activeIndex, onSelect, progress }: DriverListProps) {
  const listRef = useRef<HTMLDivElement>(null);

  function selectAndFocus(index: number) {
    const next = (index + drivers.length) % drivers.length;
    onSelect(next);
    listRef.current?.querySelectorAll<HTMLElement>('[role="tab"]')[next]?.focus();
  }

  function handleKeyDown(event: KeyboardEvent<HTMLDivElement>) {
    const moves: Record<string, number> = {
      ArrowDown: activeIndex + 1,
      ArrowRight: activeIndex + 1,
      ArrowUp: activeIndex - 1,
      ArrowLeft: activeIndex - 1,
      Home: 0,
      End: drivers.length - 1,
    };
    const target = moves[event.key];
    if (target === undefined) return;
    event.preventDefault();
    selectAndFocus(target);
  }

  return (
    <div
      ref={listRef}
      data-reveal
      role="tablist"
      aria-label="The six drivers"
      aria-orientation="vertical"
      onKeyDown={handleKeyDown}
      className="grid content-start gap-x-2 self-start rounded-2xl bg-background p-4 shadow-low md:grid-cols-2 lg:grid-cols-1 lg:self-stretch"
    >
      {drivers.map((driver, index) => {
        const isActive = index === activeIndex;

        return (
          <button
            key={driver.id}
            id={driverTabId(driver.id)}
            type="button"
            role="tab"
            aria-selected={isActive}
            aria-controls={DRIVER_PANEL_ID}
            tabIndex={isActive ? 0 : -1}
            onClick={() => onSelect(index)}
            className={cn(
              'relative flex h-13 items-center gap-3 overflow-hidden rounded-xl border px-4 text-left text-body-md lg:h-21',
              'focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-focus',
              isActive
                ? 'border-orange-800/30 bg-orange-50 font-semibold text-umber-900'
                : 'rounded-none border-transparent border-b-stone-200 text-umber-600 last:border-b-transparent hover:text-umber-900',
            )}
          >
            {isActive && <span aria-hidden="true" className="h-6 w-1 rounded-full bg-orange-800" />}
            <span
              className={cn(
                'font-mono text-caption',
                isActive ? 'text-orange-800' : 'text-umber-600',
              )}
            >
              {driverNumber(index)}
            </span>
            <span className="flex-1">{driver.title}</span>
            {isActive && <ArrowRightIcon className="size-4 text-orange-800" />}
            {isActive && progress && (
              <span
                aria-hidden="true"
                data-testid="driver-progress"
                className="absolute inset-x-0 bottom-0 h-0.5 origin-left animate-progress bg-orange-800/60 motion-reduce:hidden"
                style={{
                  animationDuration: `${progress.durationMs}ms`,
                  animationPlayState: progress.isPaused ? 'paused' : 'running',
                }}
              />
            )}
          </button>
        );
      })}
    </div>
  );
}
