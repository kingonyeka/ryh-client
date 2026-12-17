import { Button } from '@/components/ui/Button';
import { ShieldIcon } from '@/components/ui/icons';
import { Skeleton } from '@/components/ui/Skeleton';
import { formatPrice, type Quote } from '@/features/checkout';

import { REFUND_NOTE } from '../content';
import { formatShortStartDate } from '../format';
import type { Cohort } from '../schemas';
import { PLANS, type Plan } from './PlanChoice';

type ProgramSelectionProps = {
  title: string;
  cohort: Cohort | undefined;
  plan: Plan;
  quote: Quote | undefined;
  saving: number;
  canContinue: boolean;
  isHolding: boolean;
  onContinue: () => void;
};

/** S3's sidebar: the chosen start date and plan, what's paid today, and Continue. */
export function ProgramSelection({
  title,
  cohort,
  plan,
  quote,
  saving,
  canContinue,
  isHolding,
  onContinue,
}: ProgramSelectionProps) {
  const price = (amount: number) => (quote ? formatPrice(amount, quote.currency) : '');
  const credit = quote?.credit?.applied ?? 0;
  const rows = [
    ['Cohort', cohort ? `Starts ${formatShortStartDate(cohort.startsOn)}` : '—'],
    ['Live sessions', cohort?.schedule ?? '—'],
    ['Payment', plan === PLANS.full ? 'Pay in full' : '3 monthly payments'],
  ];

  return (
    <aside
      aria-label="Your selection"
      className="rounded-lg border border-border bg-background p-6 lg:sticky lg:top-24"
    >
      <p className="text-overline text-muted uppercase">Your selection</p>
      <h2 className="mt-1 text-subheading text-heading">{title}</h2>
      <p className="mt-1 text-body-compact text-muted">Live group coaching with Dr. Dieter</p>
      <dl className="mt-5 border-t border-border pt-4 text-body-compact">
        {rows.map(([label, value]) => (
          <div key={label} className="flex justify-between gap-4 py-1">
            <dt className="text-muted">{label}</dt>
            <dd className="text-right font-semibold text-heading">{value}</dd>
          </div>
        ))}
        {plan === PLANS.full && saving > 0 && (
          <div className="flex justify-between gap-4 py-1">
            <dt className="text-muted">Saving</dt>
            <dd className="font-semibold text-success-800">{price(-saving)}</dd>
          </div>
        )}
        {credit > 0 && (
          <div className="flex justify-between gap-4 py-1">
            <dt className="text-muted">Consultation credit</dt>
            <dd className="font-semibold text-success-800">{price(-credit)}</dd>
          </div>
        )}
      </dl>
      <div className="mt-4 flex items-center justify-between gap-4 border-t border-border pt-4">
        <p className="text-body-md font-bold text-heading">Total today</p>
        {quote ? (
          <p className="text-subheading text-heading">{price(quote.dueToday)}</p>
        ) : (
          <Skeleton className="h-7 w-20" />
        )}
      </div>
      <Button
        size="md"
        isFullWidth
        className="mt-5"
        disabled={!canContinue}
        isLoading={isHolding}
        loadingLabel="Holding your place…"
        onClick={onContinue}
      >
        Continue
      </Button>
      <p className="mt-4 flex items-center justify-center gap-2 text-caption text-muted">
        <ShieldIcon className="size-4 text-success-500" />
        {REFUND_NOTE}
      </p>
    </aside>
  );
}
