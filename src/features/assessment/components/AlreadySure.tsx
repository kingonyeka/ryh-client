import { ButtonLink } from '@/components/ui/ButtonLink';
import { HeartPulseIcon } from '@/components/ui/icons';
import { formatPrice, priceOf, type Product } from '@/features/checkout';

import { ENROLL_HREF, RESET_SLUG } from '../offers';

const FULL = 1;
const INSTALMENTS = 3;

type AlreadySureProps = {
  products?: readonly Product[];
  /** What to show prices in (useDisplayCurrency). */
  currency: string;
  /** Places per cohort, from the program (15 today). */
  maxPeople?: number;
};

/** "$1,497 paid in full, or 3 payments of $549 · 15 places per cohort", from what's known. */
function terms({ products, currency, maxPeople }: AlreadySureProps) {
  const program = priceOf(products, RESET_SLUG, currency);
  const plans = program?.plans ?? [];
  const money = (amount: number) => formatPrice(amount, program?.currency ?? currency);
  const full = plans.find((plan) => plan.installments === FULL);
  const split = plans.find((plan) => plan.installments === INSTALMENTS);
  const price = [
    full && `${money(full.amount)} paid in full`,
    split && `${INSTALMENTS} payments of ${money(split.amount)}`,
  ]
    .filter(Boolean)
    .join(', or ');
  return [price, maxPeople && `${maxPeople} places per cohort`].filter(Boolean).join(' · ');
}

/** P2·10: straight to the 12-week program for people who've already decided. */
export function AlreadySure(props: AlreadySureProps) {
  const details = terms(props);

  return (
    <section className="flex flex-col items-start gap-4 rounded-lg bg-slate-200 px-6 py-5 md:flex-row md:items-center">
      <span className="flex size-12 shrink-0 items-center justify-center rounded-md bg-background text-navy-900">
        <HeartPulseIcon className="size-6" />
      </span>
      <div className="min-w-0 flex-1">
        <h2 className="text-body-md font-bold text-heading">
          Already sure? Go straight to the 12-Week Metabolic Reset
        </h2>
        {details && <p className="text-body-sm text-muted">{details}</p>}
      </div>
      <ButtonLink href={ENROLL_HREF} variant="secondary" size="md">
        Enroll in the Reset
      </ButtonLink>
    </section>
  );
}
