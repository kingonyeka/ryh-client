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
};

/**
 * The six drivers as vertical tabs (desktop only; the pager takes over below 1200px). Arrow keys,
 * Home and End move between them and show each one straight away.
 */
export function DriverList({ drivers, activeIndex, onSelect }: DriverListProps) {
  const listRef = useRef<HTMLDivElement>(null);

  function selectAndFocus(index: number) {
    const next = (index + drivers.length) % drivers.length;
    onSelect(next);
    listRef.current?.querySelectorAll<HTMLElement>('[role="tab"]')[next]?.focus();
  }

  function handleKeyDown(event: KeyboardEvent<HTMLDivElement>) {
    const moves: Record<string, number> = {
      ArrowDown: activeIndex + 1,
      ArrowUp: activeIndex - 1,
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
      role="tablist"
      aria-label="The six drivers"
      aria-orientation="vertical"
      onKeyDown={handleKeyDown}
      className="hidden w-80 shrink-0 flex-col lg:flex"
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
              'flex items-center gap-4 rounded-lg border px-4 text-left text-body-md',
              'focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-focus',
              isActive
                ? 'h-15 border-border bg-background font-semibold text-action-text'
                : 'h-14 border-transparent text-muted hover:text-action-text',
            )}
          >
            {isActive && <span aria-hidden="true" className="h-7 w-1 rounded-full bg-primary" />}
            <span
              className={cn('text-caption font-semibold', isActive ? 'text-primary' : 'text-muted')}
            >
              {driverNumber(index)}
            </span>
            <span className="flex-1">{driver.title}</span>
            {isActive && <ArrowRightIcon className="size-4 text-primary" />}
          </button>
        );
      })}
    </div>
  );
}
