import Image from 'next/image';

import { ButtonLink } from '@/components/ui/ButtonLink';
import { ComingSoonButton } from '@/components/ui/ComingSoonButton';
import { ArrowUpRightIcon } from '@/components/ui/icons';
import { formatMoney } from '@/lib/format-money';

import {
  PRODUCT_BADGES,
  PRODUCT_CATEGORIES,
  PRODUCT_CURRENCY,
  PRODUCTS_HERO,
} from '../../content/products';
import type { Product } from '../../types';

const BUTTON_CLASSES = 'h-10 w-full gap-1 border-subtle text-label';

/** One Unicity product: photo, category, name, size, member and list price, and where to buy. */
export function ProductCard({ product }: { product: Product }) {
  const category = PRODUCT_CATEGORIES.find((item) => item.id === product.category)?.label;
  const label = (
    <>
      Get <span className="sr-only">{product.name} </span>on Unicity
      <ArrowUpRightIcon className="size-3.5" strokeWidth={2.5} />
    </>
  );

  return (
    <article className="flex h-full flex-col overflow-hidden rounded-xl border border-border bg-background">
      <div className="relative h-50 shrink-0 bg-gray-50">
        <div className="absolute inset-0 m-auto h-33 w-52">
          <Image
            src={product.image.src}
            alt={product.image.alt}
            fill
            sizes="13rem"
            className="object-contain"
          />
        </div>
        {product.badge && (
          <span className="absolute top-3 left-3 flex h-6 items-center rounded-sm bg-primary px-2 text-caption font-semibold text-on-primary">
            {PRODUCT_BADGES[product.badge]}
          </span>
        )}
      </div>
      <div className="flex flex-1 flex-col px-5 pt-5 pb-5">
        <p className="text-eyebrow text-muted uppercase">{category}</p>
        <h3 className="mt-1 text-body-md font-medium text-foreground">{product.name}</h3>
        <p className="mt-2 text-caption text-muted">{product.size}</p>
        <p className="mt-4 flex flex-wrap items-baseline gap-x-2">
          <span className="sr-only">{PRODUCTS_HERO.memberPrice}: </span>
          <span className="text-h1-mobile text-foreground">
            {formatMoney(product.priceCents, PRODUCT_CURRENCY)}
          </span>
          <span className="sr-only">, {PRODUCTS_HERO.listPrice}: </span>
          <s className="text-caption text-subtle">
            {formatMoney(product.listPriceCents, PRODUCT_CURRENCY)}
          </s>
        </p>
        <div className="mt-auto pt-3">
          <p className="text-caption text-success-800">{PRODUCTS_HERO.memberNote}</p>
          {product.href ? (
            <ButtonLink
              href={product.href}
              target="_blank"
              rel="noopener noreferrer"
              variant="secondary"
              size="md"
              className={`mt-1 ${BUTTON_CLASSES}`}
            >
              {label}
              <span className="sr-only"> (opens in a new tab)</span>
            </ButtonLink>
          ) : (
            <ComingSoonButton variant="secondary" className={`mt-1 ${BUTTON_CLASSES}`}>
              {label}
            </ComingSoonButton>
          )}
        </div>
      </div>
    </article>
  );
}
