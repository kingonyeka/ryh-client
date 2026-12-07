'use client';

import { useRef, useState } from 'react';

import { DRIVERS } from '../../content/drivers';

import { DriverList } from './DriverList';
import { DriverPanel } from './DriverPanel';
import { DriverPhoto } from './DriverPhoto';

/**
 * A1 / Driver explorer (redrawn as three cards): the six drivers as a list, the photo and the
 * open driver. The visitor moves through them with the list, the arrows or the "often travels
 * with" chips; the redrawn design has no pager, so it no longer moves on by itself.
 */
export function DriverExplorer() {
  const [index, setIndex] = useState(0);
  const panelRef = useRef<HTMLDivElement>(null);
  const driver = DRIVERS[index];

  /* istanbul ignore next -- the index always points at a driver */
  if (!driver) return null;

  const related = driver.relatedIds.flatMap((id) => {
    const relatedIndex = DRIVERS.findIndex((item) => item.id === id);
    const item = DRIVERS[relatedIndex];
    return item ? [{ driver: item, index: relatedIndex }] : [];
  });

  const goTo = (next: number) => setIndex((next + DRIVERS.length) % DRIVERS.length);

  // The chip that was used disappears with the old driver, so focus moves to the new one.
  function handleRelatedSelect(next: number) {
    goTo(next);
    panelRef.current?.focus();
  }

  return (
    <div className="mt-8 grid gap-6 lg:grid-cols-[20rem_21.25rem_minmax(0,1fr)]">
      <DriverList drivers={DRIVERS} activeIndex={index} onSelect={goTo} />
      {/* Photo beside the details on tablets; three columns from 1200px. */}
      <div className="grid gap-6 md:grid-cols-[15rem_minmax(0,1fr)] lg:contents">
        <DriverPhoto driver={driver} index={index} total={DRIVERS.length} />
        <DriverPanel
          ref={panelRef}
          driver={driver}
          index={index}
          related={related}
          onSelect={handleRelatedSelect}
          onPrevious={() => goTo(index - 1)}
          onNext={() => goTo(index + 1)}
        />
      </div>
      <p aria-live="polite" className="sr-only">
        Driver {index + 1} of {DRIVERS.length}: {driver.title}
      </p>
    </div>
  );
}
