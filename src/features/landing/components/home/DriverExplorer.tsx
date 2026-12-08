'use client';

import { useRef } from 'react';

import { DRIVER_INTERVAL_MS, DRIVERS } from '../../content/drivers';
import { useAutoAdvance } from '../../hooks/useAutoAdvance';
import { useIsInView } from '../../hooks/useIsInView';

import { DriverList } from './DriverList';
import { DriverPanel } from './DriverPanel';
import { DriverPhoto } from './DriverPhoto';

/**
 * A1 / Driver explorer (redrawn as three cards): the six drivers as a list, the photo and the
 * open driver. It moves on by itself every few seconds while on screen (user), holding while the
 * pointer or focus is on it; once the visitor picks a driver (list, arrows, chips) it stops until
 * they press play. The pause button and reduced motion stop it too.
 */
export function DriverExplorer() {
  const rootRef = useRef<HTMLDivElement>(null);
  const panelRef = useRef<HTMLDivElement>(null);
  const isInView = useIsInView(rootRef);
  const carousel = useAutoAdvance({
    count: DRIVERS.length,
    intervalMs: DRIVER_INTERVAL_MS,
    isHeld: !isInView,
  });
  const { index } = carousel;
  const driver = DRIVERS[index];

  /* istanbul ignore next -- the index always points at a driver */
  if (!driver) return null;

  const related = driver.relatedIds.flatMap((id) => {
    const relatedIndex = DRIVERS.findIndex((item) => item.id === id);
    const item = DRIVERS[relatedIndex];
    return item ? [{ driver: item, index: relatedIndex }] : [];
  });

  // A driver picked by hand stays put: the visitor is reading it.
  function choose(next: number) {
    carousel.pause();
    carousel.goTo(next);
  }

  // The chip that was used disappears with the old driver, so focus moves to the new one.
  function handleRelatedSelect(next: number) {
    choose(next);
    panelRef.current?.focus();
  }

  return (
    <div
      ref={rootRef}
      {...carousel.holdProps}
      className="mt-8 grid gap-6 lg:grid-cols-[20rem_21.25rem_minmax(0,1fr)]"
    >
      <DriverList
        drivers={DRIVERS}
        activeIndex={index}
        onSelect={choose}
        progress={
          carousel.isPlaying
            ? { durationMs: DRIVER_INTERVAL_MS, isPaused: !carousel.isRunning }
            : undefined
        }
      />
      {/* Photo beside the details on tablets; three columns from 1200px; no photo on phones. */}
      <div className="grid gap-6 md:grid-cols-[15rem_minmax(0,1fr)] lg:contents">
        <DriverPhoto driver={driver} index={index} total={DRIVERS.length} />
        <DriverPanel
          ref={panelRef}
          driver={driver}
          index={index}
          total={DRIVERS.length}
          related={related}
          onSelect={handleRelatedSelect}
          onPrevious={() => choose(index - 1)}
          onNext={() => choose(index + 1)}
          isPlaying={carousel.isPlaying}
          onTogglePlaying={carousel.togglePlaying}
        />
      </div>
      {/* Announced when the visitor changes driver, not every few seconds while it moves. */}
      <p aria-live={carousel.isRunning ? 'off' : 'polite'} className="sr-only">
        Driver {index + 1} of {DRIVERS.length}: {driver.title}
      </p>
    </div>
  );
}
