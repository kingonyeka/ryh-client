import Image from 'next/image';

import { ButtonLink } from '@/components/ui/ButtonLink';
import { ArrowUpRightIcon } from '@/components/ui/icons';

import { PRODUCTS_HERO, UNICITY_SHOP_URL } from '../../content/products';

const COLLAGE = [
  // Back row: the Feel Great pack; front: StrongHold on the left, Cleanse tilted on the right.
  { src: '/marketing/products/feel-great-balance.webp', className: 'top-0 left-0 w-52' },
  { src: '/marketing/products/stronghold.webp', className: 'top-11 left-1 w-17' },
  { src: '/marketing/products/cleanse.webp', className: 'top-10 left-25 w-30 rotate-7' },
] as const;

/** Frame 06 heading: the promise, and a few of the products in a pile. */
export function ProductsHero() {
  return (
    <div className="flex flex-col gap-8 lg:flex-row lg:items-start lg:justify-between">
      <div>
        <h1 className="max-w-180 text-h1-mobile text-foreground md:text-tagline lg:leading-15">
          {PRODUCTS_HERO.title}
        </h1>
        <p className="mt-7 max-w-160 text-body-md text-muted">{PRODUCTS_HERO.intro}</p>
        <ButtonLink
          href={UNICITY_SHOP_URL}
          target="_blank"
          rel="noopener noreferrer"
          size="md"
          className="mt-6 gap-2 px-6 text-label"
        >
          {PRODUCTS_HERO.shopAll}
          <ArrowUpRightIcon className="size-4" strokeWidth={2.5} />
          <span className="sr-only"> (opens in a new tab)</span>
        </ButtonLink>
      </div>
      <div
        role="img"
        aria-label={PRODUCTS_HERO.collageAlt}
        className="relative h-34 w-55 shrink-0 self-center lg:mt-9 lg:mr-10 lg:self-start"
      >
        {COLLAGE.map((item) => (
          <Image
            key={item.src}
            src={item.src}
            alt=""
            width={224}
            height={224}
            sizes="13rem"
            loading="eager"
            className={`absolute h-auto ${item.className}`}
          />
        ))}
      </div>
    </div>
  );
}
