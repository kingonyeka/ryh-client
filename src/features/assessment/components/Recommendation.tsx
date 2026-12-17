import { ButtonLink } from '@/components/ui/ButtonLink';
import { StarIcon } from '@/components/ui/icons';
import { Skeleton } from '@/components/ui/Skeleton';
import { formatPrice, type ProductPrice } from '@/features/checkout';

import { primaryCopy } from '../offers';
import type { Profile } from '../schemas';

type RecommendationProps = {
  primary: Profile['recommendation']['primary'];
  /** Undefined while prices load, or when the price can't be shown. */
  price?: ProductPrice;
  isPriceLoading: boolean;
};

/** P2·10: the recommended next step, with why it fits and its price. */
export function Recommendation({ primary, price, isPriceLoading }: RecommendationProps) {
  const copy = primaryCopy(primary.slug, primary.title, primary.kind);

  return (
    <section aria-labelledby="recommended-title">
      <p className="text-overline text-orange-700 uppercase">Your recommended next step</p>
      <h2 id="recommended-title" className="mt-3 text-h2 text-heading md:text-tagline">
        {copy.heading}
      </h2>

      <div className="mt-8 grid gap-8 rounded-lg bg-navy-900 p-6 md:p-10 lg:grid-cols-[minmax(0,1fr)_18.75rem] lg:gap-14">
        <div className="min-w-0">
          <p className="inline-flex h-7 items-center gap-2 rounded-md bg-primary px-3 text-caption font-bold text-on-primary">
            <StarIcon className="size-3.5" />
            Best fit for your profile
          </p>
          <h3 className="mt-5 text-h2 text-on-brand md:text-h1">{primary.title}</h3>
          {copy.chips.length > 0 && (
            <ul className="mt-4 flex flex-wrap gap-2">
              {copy.chips.map((chip) => (
                <li
                  key={chip}
                  className="inline-flex h-7 items-center rounded-md bg-navy-700 px-3 text-caption font-semibold text-on-brand"
                >
                  {chip}
                </li>
              ))}
            </ul>
          )}
          {primary.reasons.length > 0 && (
            <>
              <p className="mt-6 text-overline text-orange-500 uppercase">Why it fits you</p>
              <ol className="mt-4 flex flex-col gap-4">
                {primary.reasons.map((reason, index) => (
                  <li key={reason} className="flex gap-3 text-body-md text-on-brand">
                    <span className="flex size-6 shrink-0 items-center justify-center rounded-full bg-navy-700 text-caption font-bold">
                      {index + 1}
                    </span>
                    {reason}
                  </li>
                ))}
              </ol>
            </>
          )}
        </div>

        <div className="flex flex-col gap-8 rounded-lg bg-navy-800 p-7">
          <div>
            {isPriceLoading ? (
              <div role="status" aria-label="Loading the price">
                <Skeleton tone="brand" className="h-14 w-32" />
                <Skeleton tone="brand" className="mt-2 h-4 w-28 rounded-sm" />
              </div>
            ) : (
              price && (
                <>
                  <p className="text-display text-on-brand">
                    {formatPrice(price.unitAmount, price.currency)}
                  </p>
                  <p className="mt-1 text-body-compact text-on-brand-muted">
                    One-time · {price.currency}
                  </p>
                </>
              )
            )}
          </div>
          <ButtonLink href={copy.cta.href} size="md" isFullWidth className="mt-auto">
            {copy.cta.label}
          </ButtonLink>
        </div>
      </div>
    </section>
  );
}
