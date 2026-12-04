import Image from 'next/image';
import type { ComponentType, Ref } from 'react';

import { ComingSoonButton } from '@/components/ui/ComingSoonButton';
import {
  ArrowsUpDownIcon,
  BodyIcon,
  BowlIcon,
  CheckCircleIcon,
  FigureIcon,
  HeartPulseIcon,
  ScaleIcon,
  ThermometerIcon,
  type IconProps,
} from '@/components/ui/icons';

import { DRIVERS_SECTION } from '../../content/drivers';
import type { Driver, DriverId } from '../../types';

import { DRIVER_PANEL_ID, driverNumber, driverTabId } from './driver-ids';

const TAG_ICONS: Record<DriverId, ComponentType<IconProps>> = {
  'blood-sugar': ScaleIcon,
  'belly-fat': BodyIcon,
  hunger: BowlIcon,
  sleep: ThermometerIcon,
  muscle: FigureIcon,
  'life-stage': HeartPulseIcon,
};

type DriverPanelProps = {
  driver: Driver;
  index: number;
  total: number;
  /** The drivers this one "often travels with", with their positions. */
  related: readonly { driver: Driver; index: number }[];
  onSelect: (index: number) => void;
  /** Focused when a related chip is used, as that chip disappears. */
  ref?: Ref<HTMLDivElement>;
};

/** One driver: photo with its tag, what it is, signs, what helps, related drivers and the CTA. */
export function DriverPanel({ driver, index, total, related, onSelect, ref }: DriverPanelProps) {
  const TagIcon = TAG_ICONS[driver.id];
  const number = driverNumber(index);

  return (
    <div
      ref={ref}
      id={DRIVER_PANEL_ID}
      role="tabpanel"
      aria-labelledby={driverTabId(driver.id)}
      tabIndex={-1}
      className="flex flex-1 flex-col gap-8 outline-none md:flex-row md:items-center lg:gap-12"
    >
      <div className="relative aspect-4/5 w-full shrink-0 overflow-hidden rounded-lg md:w-2/5 lg:w-60 @7xl:w-100">
        <Image
          src={driver.image.src}
          alt={driver.image.alt}
          fill
          sizes="(min-width: 90rem) 25rem, (min-width: 75rem) 15rem, (min-width: 48rem) 40vw, 100vw"
          className="object-cover"
        />
        <p className="absolute bottom-5 left-5 flex h-9 items-center gap-2 rounded-md bg-background px-3 text-caption font-medium text-action-text">
          <TagIcon className="size-4 text-primary" />
          Driver {number} of {driverNumber(total - 1)}
        </p>
      </div>

      <div className="flex-1">
        <p className="text-overline text-primary uppercase">Driver {number}</p>
        <h3 className="mt-6 text-tagline text-action-text">{driver.title}</h3>
        <p className="mt-6 text-body-md text-muted">{driver.description}</p>

        <h4 className="mt-5 text-label text-action-text">You might notice</h4>
        <ul className="mt-3 flex flex-wrap gap-2">
          {driver.signs.map((sign) => (
            <li
              key={sign}
              className="flex h-8 items-center rounded-md border border-orange-100 bg-orange-50 px-3 text-caption text-orange-700"
            >
              {sign}
            </li>
          ))}
        </ul>

        <h4 className="mt-5 text-label text-action-text">What helps</h4>
        <ul className="mt-2 flex flex-col gap-3">
          {driver.helps.map((help) => (
            <li key={help} className="flex items-center gap-3 text-body-compact text-action-text">
              <CheckCircleIcon className="size-5 text-success-strong" />
              {help}
            </li>
          ))}
        </ul>

        <div className="mt-8 flex flex-wrap items-center gap-2 text-caption text-muted">
          <ArrowsUpDownIcon className="size-4" />
          <span>Often travels with:</span>
          {related.map(({ driver: other, index: otherIndex }) => (
            <button
              key={other.id}
              type="button"
              onClick={() => onSelect(otherIndex)}
              aria-label={`Show ${other.title}`}
              className="flex h-7 items-center rounded-md border border-border bg-background px-3 font-medium text-action-text hover:bg-action-hover focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-focus"
            >
              {other.shortName}
            </button>
          ))}
        </div>

        <div className="mt-8 flex flex-wrap items-center gap-4">
          <ComingSoonButton className="text-label">
            {DRIVERS_SECTION.assessmentCta}
          </ComingSoonButton>
          <p className="text-caption text-muted">{DRIVERS_SECTION.assessmentNote}</p>
        </div>
      </div>
    </div>
  );
}
