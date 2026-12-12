import { ButtonLink } from '@/components/ui/ButtonLink';
import { ArrowUpRightIcon } from '@/components/ui/icons';
import { cn } from '@/lib/utils';

import { PRODUCTS_HERO, UNICITY_SHOP_URL } from '../../content/products';
import { ENTRANCE_CLASS, entrance } from '../shared/hero-entrance';

/** Frame 06 heading: the promise and "Shop all". The product pile was removed (user, 2026-12-12). */
export function ProductsHero() {
  return (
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
  );
}
