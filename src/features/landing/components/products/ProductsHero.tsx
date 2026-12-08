import Image from 'next/image';

import cleanseImage from '@/assets/marketing/products/cleanse.webp';
import feelGreatImage from '@/assets/marketing/products/feel-great-balance-plus.webp';
import strongholdImage from '@/assets/marketing/products/stronghold.webp';
import { ButtonLink } from '@/components/ui/ButtonLink';
import { ArrowUpRightIcon } from '@/components/ui/icons';
import { cn } from '@/lib/utils';

import { PRODUCTS_HERO, UNICITY_SHOP_URL } from '../../content/products';
import { ENTRANCE_CLASS, entrance } from '../shared/hero-entrance';

const COLLAGE = [
  // Back row: the Feel Great pack; front: StrongHold on the left, Cleanse tilted on the right.
  { id: 'feel-great', image: feelGreatImage, className: 'top-0 left-0 w-52' },
  { id: 'stronghold', image: strongholdImage, className: 'top-12 left-0 w-24' },
  { id: 'cleanse', image: cleanseImage, className: 'top-12 left-24 w-30 rotate-7' },
] as const;

/** Frame 06 heading: the promise, and a few of the products in a pile. */
export function ProductsHero() {
  return (
    <div className="flex flex-col gap-8 lg:flex-row lg:items-start lg:justify-between">
      <div>
        <h1
          style={entrance(0)}
          className={cn(
            'max-w-180 text-h1-mobile text-foreground md:text-tagline lg:leading-15',
            ENTRANCE_CLASS,
          )}
        >
          {PRODUCTS_HERO.title}
        </h1>
        <p
          style={entrance(1)}
          className={cn('mt-7 max-w-160 text-body-md text-muted', ENTRANCE_CLASS)}
        >
          {PRODUCTS_HERO.intro}
        </p>
        <ButtonLink
          style={entrance(2)}
          href={UNICITY_SHOP_URL}
          target="_blank"
          rel="noopener noreferrer"
          size="md"
          className={cn('mt-6 gap-2 px-6 text-label', ENTRANCE_CLASS)}
        >
          {PRODUCTS_HERO.shopAll}
          <ArrowUpRightIcon className="size-4" strokeWidth={2.5} />
          <span className="sr-only"> (opens in a new tab)</span>
        </ButtonLink>
      </div>
      <div
        role="img"
        aria-label={PRODUCTS_HERO.collageAlt}
        style={entrance(3)}
        className={cn(
          'relative h-34 w-55 shrink-0 self-center lg:mt-9 lg:mr-10 lg:self-start',
          ENTRANCE_CLASS,
        )}
      >
        {/* Unicity's shots are on white: "multiply" melts the white into the page. The first is
            above the fold on every screen, so it's fetched first. */}
        {COLLAGE.map((item, index) => (
          <Image
            key={item.id}
            src={item.image}
            alt=""
            sizes="13rem"
            preload={index === 0}
            placeholder="blur"
            className={cn('absolute h-auto mix-blend-multiply', item.className)}
          />
        ))}
      </div>
    </div>
  );
}
