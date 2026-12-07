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

type DriverPhotoProps = { driver: Driver; index: number; total: number };

/** The open driver's photo card, with its "Driver 02 of 06" pill. */
export function DriverPhoto({ driver, index, total }: DriverPhotoProps) {
  const TagIcon = TAG_ICONS[driver.id];

  return (
    <div
      data-reveal
      className="relative aspect-7/5 overflow-hidden rounded-2xl md:aspect-auto md:min-h-full lg:h-full"
    >
      <Image
        src={driver.image.src}
        alt={driver.image.alt}
        fill
        sizes="(min-width: 75rem) 21.25rem, (min-width: 48rem) 15rem, 100vw"
        className="object-cover"
      />
      <p className="absolute bottom-5 left-5 flex h-9 items-center gap-2 rounded-full bg-background px-4 text-caption font-medium text-umber-900">
        <TagIcon className="size-4 text-orange-800" />
        Driver {driverNumber(index)} of {driverNumber(total - 1)}
      </p>
    </div>
  );
}
