'use client';

import { useRef } from 'react';

import { DRIVER_INTERVAL_MS, DRIVERS } from '../../content/drivers';
import { useAutoAdvance } from '../../hooks/useAutoAdvance';

import { DriverList } from './DriverList';
import { DriverPager } from './DriverPager';
import { DriverPanel } from './DriverPanel';

/**
 * A1 / Driver explorer: the six drivers as a list, one open at a time, moving on by itself.
 * Hovering or focusing anywhere in it holds it; the pager has pause / play.
 */
export function DriverExplorer() {
  const carousel = useAutoAdvance({ count: DRIVERS.length, intervalMs: DRIVER_INTERVAL_MS });
  const panelRef = useRef<HTMLDivElement>(null);
  const driver = DRIVERS[carousel.index];

  /* istanbul ignore next -- the index always points at a driver */
  if (!driver) return null;

  const related = driver.relatedIds.flatMap((id) => {
    const index = DRIVERS.findIndex((item) => item.id === id);
    const item = DRIVERS[index];
    return item ? [{ driver: item, index }] : [];
  });

  // The chip that was used disappears with the old driver, so focus moves to the new one.
  function handleRelatedSelect(index: number) {
    carousel.goTo(index);
    panelRef.current?.focus();
  }

  return (
    <div {...carousel.holdProps} className="@container mt-12">
      <div className="flex items-center gap-12">
        <DriverList drivers={DRIVERS} activeIndex={carousel.index} onSelect={carousel.goTo} />
        <DriverPanel
          ref={panelRef}
          driver={driver}
          index={carousel.index}
          total={DRIVERS.length}
          related={related}
          onSelect={handleRelatedSelect}
        />
      </div>
      <DriverPager
        drivers={DRIVERS}
        activeIndex={carousel.index}
        intervalMs={DRIVER_INTERVAL_MS}
        isPlaying={carousel.isPlaying}
        isRunning={carousel.isRunning}
        onSelect={carousel.goTo}
        onTogglePlaying={carousel.togglePlaying}
      />
      {/* Changes are announced only when the visitor made them, not every few seconds. */}
      <p aria-live={carousel.isRunning ? 'off' : 'polite'} className="sr-only">
        Driver {carousel.index + 1} of {DRIVERS.length}: {driver.title}
      </p>
    </div>
  );
}
