import Link from 'next/link';

import { ButtonLink } from '@/components/ui/ButtonLink';
import { BrainIcon, CheckIcon, StethoscopeIcon } from '@/components/ui/icons';
import { formatPrice, priceOf, type Product } from '@/features/checkout';
import { cn } from '@/lib/utils';

import { alternativeCopy, COURSES_HREF, MASTERCLASS_SLUG, type OfferIcon } from '../offers';
import type { Offer } from '../schemas';

const ICONS: Record<OfferIcon, { Icon: typeof StethoscopeIcon; tile: string }> = {
  consultation: { Icon: StethoscopeIcon, tile: 'bg-orange-50 text-orange-600' },
  course: { Icon: BrainIcon, tile: 'bg-info-50 text-heading' },
};

type OtherWaysProps = {
  alternatives: readonly Offer[];
  primarySlug: string;
  products?: readonly Product[];
  /** What to show prices in (useDisplayCurrency). */
  currency: string;
};

/** P2·10: the two other ways to start. */
export function OtherWays({ alternatives, primarySlug, products, currency }: OtherWaysProps) {
  const masterclass = priceOf(products, MASTERCLASS_SLUG, currency);

  return (
    <section aria-labelledby="other-ways-title">
      <div className="flex flex-wrap items-baseline justify-between gap-x-6 gap-y-1">
        <h2 id="other-ways-title" className="text-h3 text-heading">
          Other ways to start
        </h2>
        <p className="text-body-sm text-muted">All options include a review of your profile.</p>
      </div>
      <ul className="mt-6 grid gap-6 md:grid-cols-2">
        {alternatives.map((offer) => {
          const copy = alternativeCopy(offer.slug, primarySlug, offer);
          const { Icon, tile } = ICONS[copy.icon];
          const price = priceOf(products, offer.slug, currency);
          return (
            <li
              key={offer.slug}
              className="flex flex-col rounded-lg border border-border bg-background p-6 md:p-8"
            >
              <div className="flex items-start gap-4">
                <span
                  className={cn(
                    'flex size-12 shrink-0 items-center justify-center rounded-md',
                    tile,
                  )}
                >
                  <Icon className="size-6" />
                </span>
                <div className="min-w-0">
                  <p className="text-eyebrow text-muted uppercase">{copy.eyebrow}</p>
                  <h3 className="mt-1 text-h3 text-heading">{offer.title}</h3>
                </div>
              </div>
              <ul className="mt-4 flex flex-wrap gap-2">
                {[copy.format, price && formatPrice(price.unitAmount, price.currency)]
                  .filter(Boolean)
                  .map((chip) => (
                    <li
                      key={chip}
                      className="inline-flex h-7 items-center rounded-full bg-slate-100 px-3 text-caption font-semibold text-heading"
                    >
                      {chip}
                    </li>
                  ))}
              </ul>
              <p className="mt-4 text-body-md text-muted">{copy.description}</p>
              {copy.bestIf && (
                <p className="mt-4 flex items-center gap-2 text-body-compact text-heading">
                  <CheckIcon strokeWidth={2.5} className="size-4 text-success-500" />
                  {copy.bestIf}
                </p>
              )}
              <div className="mt-auto flex flex-wrap items-center gap-x-6 gap-y-3 pt-8">
                <ButtonLink href={copy.cta.href} variant="secondary" size="md">
                  {copy.cta.label}
                </ButtonLink>
                {copy.showsMasterclass && masterclass && (
                  <Link
                    href={COURSES_HREF}
                    className="rounded-sm text-body-compact font-semibold text-heading hover:underline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-focus"
                  >
                    Or start with the {formatPrice(masterclass.unitAmount, masterclass.currency)}{' '}
                    Masterclass
                  </Link>
                )}
              </div>
            </li>
          );
        })}
      </ul>
    </section>
  );
}
