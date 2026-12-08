import type { Ref } from 'react';

import { ComingSoonButton } from '@/components/ui/ComingSoonButton';
import {
  ArrowLeftIcon,
  ArrowRightIcon,
  ArrowsUpDownIcon,
  CheckCircleIcon,
  PauseIcon,
  PlayIcon,
} from '@/components/ui/icons';

import { DRIVERS_SECTION } from '../../content/drivers';
import type { Driver } from '../../types';

import { DRIVER_PANEL_ID, driverNumber, driverTabId } from './driver-ids';
import { DriverPill } from './DriverPhoto';

const ARROW_CLASSES =
  'flex size-8 items-center justify-center rounded-full border border-stone-200 bg-background text-umber-900 hover:bg-sand-50 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-focus';

type DriverPanelProps = {
  driver: Driver;
  index: number;
  total: number;
  /** The drivers this one "often travels with", with their positions. */
  related: readonly { driver: Driver; index: number }[];
  onSelect: (index: number) => void;
  onPrevious: () => void;
  onNext: () => void;
  /** Whether the explorer moves on by itself; the button beside the arrows pauses or plays it. */
  isPlaying: boolean;
  onTogglePlaying: () => void;
  /** Focused when a related chip is used, as that chip disappears. */
  ref?: Ref<HTMLDivElement>;
};

/**
 * The open driver's card: what it is, signs, what helps, related drivers and the CTA. The header
 * (number, pause and arrows) stays put while the rest fades up for each new driver, so the arrows
 * keep their focus.
 */
export function DriverPanel({
  driver,
  index,
  total,
  related,
  onSelect,
  onPrevious,
  onNext,
  isPlaying,
  onTogglePlaying,
  ref,
}: DriverPanelProps) {
  return (
    <div
      ref={ref}
      data-reveal
      id={DRIVER_PANEL_ID}
      role="tabpanel"
      aria-labelledby={driverTabId(driver.id)}
      tabIndex={-1}
      className="flex flex-col rounded-2xl bg-background p-6 shadow-low outline-none"
    >
      <div className="flex items-center justify-between gap-4">
        <p className="hidden text-overline text-orange-800 uppercase md:block">
          Driver {driverNumber(index)}
        </p>
        {/* Phones have no photo (user), so its pill sits here. */}
        <DriverPill
          driver={driver}
          index={index}
          total={total}
          className="border border-stone-200 bg-sand-50 md:hidden"
        />
        <div className="flex gap-2">
          <button
            type="button"
            onClick={onTogglePlaying}
            aria-label={isPlaying ? 'Pause drivers' : 'Play drivers'}
            className={ARROW_CLASSES}
          >
            {isPlaying ? <PauseIcon className="size-4" /> : <PlayIcon className="size-4" />}
          </button>
          <button
            type="button"
            onClick={onPrevious}
            aria-label="Previous driver"
            className={ARROW_CLASSES}
          >
            <ArrowLeftIcon className="size-4" />
          </button>
          <button type="button" onClick={onNext} aria-label="Next driver" className={ARROW_CLASSES}>
            <ArrowRightIcon className="size-4" />
          </button>
        </div>
      </div>
      <div key={driver.id} className="flex flex-1 flex-col motion-safe:animate-swap">
        <h3 className="mt-3 text-h1-mobile text-umber-900 md:text-h1">{driver.title}</h3>
        <p className="mt-3 text-body-md text-umber-600">{driver.description}</p>

        <div className="mt-6 rounded-xl border border-stone-200 bg-sand-50 p-4">
          <h4 className="text-label text-umber-900">You might notice</h4>
          <ul className="mt-2 flex flex-wrap gap-2">
            {driver.signs.map((sign) => (
              <li
                key={sign}
                className="flex h-8 items-center rounded-full border border-orange-100 bg-orange-100 px-4 text-caption text-umber-600"
              >
                {sign}
              </li>
            ))}
          </ul>
        </div>

        <div className="mt-4 rounded-xl border border-stone-200 bg-sage-50 p-4">
          <h4 className="text-label text-umber-900">What helps</h4>
          <ul className="mt-2 flex flex-col gap-2">
            {driver.helps.map((help) => (
              <li key={help} className="flex items-center gap-3 text-body-compact text-umber-600">
                <CheckCircleIcon className="size-5 text-orange-800" />
                {help}
              </li>
            ))}
          </ul>
        </div>

        <div className="mt-6 flex flex-wrap items-center gap-2 border-t border-stone-200 pt-4 text-caption text-umber-600">
          <ArrowsUpDownIcon className="size-4" />
          <span>Often travels with:</span>
          {related.map(({ driver: other, index: otherIndex }) => (
            <button
              key={other.id}
              type="button"
              onClick={() => onSelect(otherIndex)}
              aria-label={`Show ${other.title}`}
              className="flex h-7 items-center rounded-md border border-stone-200 bg-background px-3 font-medium text-umber-900 hover:bg-sand-50 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-focus"
            >
              {other.shortName}
            </button>
          ))}
        </div>

        <div className="mt-auto flex flex-wrap items-center gap-x-4 gap-y-2 pt-8">
          <ComingSoonButton className="gap-2 bg-orange-800 text-label enabled:hover:bg-orange-800 enabled:active:bg-orange-800">
            {DRIVERS_SECTION.assessmentCta}
            <ArrowRightIcon className="size-4" />
          </ComingSoonButton>
          <p className="text-caption font-medium text-umber-600">
            {DRIVERS_SECTION.assessmentNote}
          </p>
        </div>
      </div>
    </div>
  );
}
