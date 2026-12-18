'use client';

import { Badge } from '@/components/ui/Badge';
import { ButtonLink } from '@/components/ui/ButtonLink';
import { CalendarIcon, ShieldIcon } from '@/components/ui/icons';
import { ProgressBar } from '@/components/ui/ProgressBar';
import { formatPrice, priceOf, useDisplayCurrency, useProducts } from '@/features/checkout';
import { FEW_PLACES, PROGRAM_SLUG, REFUND_NOTE, type Cohort } from '@/features/enrollment';

import { COACHING_QUOTE } from '../../content';
import { COACHING_HREFS } from '../../links';
import { Card } from '../shared/parts';
import { startDay } from './CoachingHero';

const MONTHLY = 3;

/** "$1,497", "or 3 × $549 a month" and what paying in full saves, from the program's product. */
function usePlanPrices() {
  const products = useProducts();
  const currency = useDisplayCurrency();
  const price = priceOf(products.data, PROGRAM_SLUG, currency);
  if (!price) return undefined;
  const monthly = price.plans?.find((plan) => plan.installments === MONTHLY);
  return {
    full: formatPrice(price.unitAmount, price.currency),
    monthly: monthly && formatPrice(monthly.amount, price.currency),
    saving:
      monthly && monthly.total > price.unitAmount
        ? formatPrice(monthly.total - price.unitAmount, price.currency)
        : undefined,
  };
}

/** "4 places left" in orange when few are left, grey otherwise (as S3 draws them). */
function PlacesLeft({ count }: { count: number }) {
  return (
    <Badge tone={count <= FEW_PLACES ? 'error' : 'neutral'} className="rounded-full px-2 py-1">
      {count} {count === 1 ? 'place' : 'places'} left
    </Badge>
  );
}

/** CE·01's orange-edged card: the next cohort, its price and "Choose your start date". */
export function NextCohortCard({ cohort }: { cohort: Cohort }) {
  const prices = usePlanPrices();
  const taken = cohort.capacity - cohort.placesLeft;

  return (
    <section
      aria-labelledby="next-cohort-title"
      className="rounded-lg border-2 border-primary bg-background p-6"
    >
      <div className="flex items-center justify-between gap-3">
        <p className="text-overline text-muted uppercase">Next cohort</p>
        <PlacesLeft count={cohort.placesLeft} />
      </div>
      <h2 id="next-cohort-title" className="mt-4 text-h3 text-heading">
        Starts {startDay(cohort.startsOn)}
      </h2>
      <p className="mt-4 text-caption text-muted">
        {[cohort.schedule, `${cohort.classCount} live sessions`].filter(Boolean).join(' · ')}
      </p>
      <ProgressBar
        value={taken}
        max={cohort.capacity}
        label="Places taken"
        valueText={`${taken} of ${cohort.capacity} places taken`}
        className="mt-5 h-2 bg-navy-100"
      />
      <p className="mt-2 text-caption text-muted">
        {taken} of {cohort.capacity} places taken
      </p>
      {prices && (
        <div className="mt-4 flex flex-wrap items-center justify-between gap-3 rounded-lg bg-surface p-4">
          <div>
            <p className="text-h2 text-heading">{prices.full}</p>
            {prices.monthly && (
              <p className="mt-1 text-caption text-muted">
                or {MONTHLY} × {prices.monthly} a month
              </p>
            )}
          </div>
          {prices.saving && (
            <Badge tone="success" className="px-2 py-1">
              Save {prices.saving} paying in full
            </Badge>
          )}
        </div>
      )}
      <ButtonLink
        href={COACHING_HREFS.join}
        variant="primary"
        size="md"
        isFullWidth
        className="mt-4"
      >
        Choose your start date
      </ButtonLink>
      <p className="mt-4 flex items-center gap-2 text-caption text-muted">
        <ShieldIcon className="size-4 text-success-strong" />
        {REFUND_NOTE}
      </p>
    </section>
  );
}

/** "Other start dates" (CE·01): the dates after the next one, with places left. */
export function OtherDates({ cohorts }: { cohorts: readonly Cohort[] }) {
  return (
    <Card labelledBy="other-dates-title">
      <h2 id="other-dates-title" className="text-title text-heading">
        Other start dates
      </h2>
      <ul className="mt-4 flex flex-col gap-4">
        {cohorts.map((cohort) => (
          <li key={cohort.id} className="flex items-center gap-3">
            <CalendarIcon className="size-5 text-muted" />
            <div className="min-w-0 flex-1">
              <p className="text-body font-semibold text-heading">{startDay(cohort.startsOn)}</p>
              {cohort.schedule && <p className="mt-1 text-caption text-muted">{cohort.schedule}</p>}
            </div>
            <Badge tone="neutral" className="rounded-md px-2 py-1">
              {cohort.placesLeft} left
            </Badge>
          </li>
        ))}
      </ul>
    </Card>
  );
}

/** A member's words about coaching (CE·01). */
export function CoachingQuote() {
  return (
    <figure className="rounded-lg border border-border bg-background p-6">
      <blockquote className="text-body-lg text-heading">“{COACHING_QUOTE.text}”</blockquote>
      <figcaption className="mt-4 text-caption text-muted">{COACHING_QUOTE.by}</figcaption>
    </figure>
  );
}
