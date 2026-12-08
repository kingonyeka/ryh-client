import Image from 'next/image';
import type { ComponentType } from 'react';

import {
  BodyIcon,
  BowlIcon,
  FigureIcon,
  HeartPulseIcon,
  ScaleIcon,
  ThermometerIcon,
  type IconProps,
} from '@/components/ui/icons';
import { cn } from '@/lib/utils';

import type { Driver, DriverId } from '../../types';

import { driverNumber } from './driver-ids';

const TAG_ICONS: Record<DriverId, ComponentType<IconProps>> = {
  'blood-sugar': ScaleIcon,
  'belly-fat': BodyIcon,
  hunger: BowlIcon,
  sleep: ThermometerIcon,
  muscle: FigureIcon,
  'life-stage': HeartPulseIcon,
};

type DriverPillProps = { driver: Driver; index: number; total: number; className?: string };

/** "Driver 02 of 06" with the driver's icon: on the photo, or in the details card on phones. */
export function DriverPill({ driver, index, total, className }: DriverPillProps) {
  const TagIcon = TAG_ICONS[driver.id];

  return (
    <p
      className={cn(
        'flex h-9 w-fit items-center gap-2 rounded-full bg-background px-4 text-caption font-medium text-umber-900',
        className,
      )}
    >
      <TagIcon className="size-4 text-orange-800" />
      Driver {driverNumber(index)} of {driverNumber(total - 1)}
    </p>
  );
}

type DriverPhotoProps = { driver: Driver; index: number; total: number };

/**
 * The open driver's photo card, with its "Driver 02 of 06" pill. Each new photo fades in. Hidden on
 * phones (user), where the pill moves into the details card.
 */
export function DriverPhoto({ driver, index, total }: DriverPhotoProps) {
  return (
    <div
      data-reveal
      className="relative hidden overflow-hidden rounded-2xl md:block md:min-h-full lg:h-full"
    >
      <Image
        placeholder="blur"
        key={driver.id}
        src={driver.image.src}
        alt={driver.image.alt}
        fill
        sizes="(min-width: 75rem) 21.25rem, 15rem"
        className="object-cover motion-safe:animate-fade"
      />
      <DriverPill
        driver={driver}
        index={index}
        total={total}
        className="absolute bottom-5 left-5"
      />
    </div>
  );
}
