import { RADIO_DOT_CLASSES, RADIO_INPUT_CLASSES } from '@/components/ui/Radio';
import { Skeleton } from '@/components/ui/Skeleton';
import { formatPrice, type Quote } from '@/features/checkout';
import { cn } from '@/lib/utils';

export const PLANS = { full: 1, monthly: 3 } as const;
export type Plan = (typeof PLANS)[keyof typeof PLANS];

/** What paying in full saves over the monthly plan (before any credit). */
export function savingOf(full: Quote | undefined, monthly: Quote | undefined) {
  return full && monthly ? Math.max(0, monthly.subtotal - full.subtotal) : 0;
}

/** One monthly payment: the second in the schedule (the first may have a credit off). */
export function monthlyAmount(monthly: Quote) {
  return monthly.schedule?.[1]?.amount ?? Math.round(monthly.subtotal / PLANS.monthly);
}

type PlanChoiceProps = {
  plan: Plan;
  onSelect: (plan: Plan) => void;
  full: Quote | undefined;
  monthly: Quote | undefined;
};

const CARD_CLASSES = cn(
  'flex gap-3 rounded-lg border border-border bg-background p-5',
  'has-checked:border-primary has-checked:ring-1 has-checked:ring-primary',
  'has-focus-visible:outline-2 has-focus-visible:outline-offset-2 has-focus-visible:outline-focus',
);

function Radio({
  plan,
  checked,
  onSelect,
}: {
  plan: Plan;
  checked: boolean;
  onSelect: () => void;
}) {
  return (
    <span className="relative flex size-6 shrink-0">
      <input
        type="radio"
        name="plan"
        value={plan}
        checked={checked}
        onChange={onSelect}
        className={cn(
          RADIO_INPUT_CLASSES,
          'checked:border-primary checked:bg-primary focus-visible:outline-none',
        )}
      />
      <span aria-hidden="true" className={cn(RADIO_DOT_CLASSES, 'top-2 left-2')} />
    </span>
  );
}

/** S3 "How would you like to pay?": in full (with what it saves) or three monthly payments. */
export function PlanChoice({ plan, onSelect, full, monthly }: PlanChoiceProps) {
  const saving = savingOf(full, monthly);

  return (
    <fieldset>
      <legend className="text-overline text-muted uppercase">How would you like to pay?</legend>
      <div className="mt-3 grid gap-3 md:grid-cols-2">
        <label className={CARD_CLASSES}>
          <Radio
            plan={PLANS.full}
            checked={plan === PLANS.full}
            onSelect={() => onSelect(PLANS.full)}
          />
          <span className="min-w-0">
            <span className="flex flex-wrap items-center gap-2 text-body-compact font-semibold text-muted">
              Pay in full
              {saving > 0 && full && (
                <span className="inline-flex h-6 items-center rounded-full bg-success-50 px-2 text-caption font-semibold text-success-800">
                  Save {formatPrice(saving, full.currency)}
                </span>
              )}
            </span>
            {full ? (
              <span className="mt-1 block text-subheading text-heading">
                {formatPrice(full.subtotal, full.currency)}
              </span>
            ) : (
              <Skeleton className="mt-2 h-7 w-24" />
            )}
            <span className="mt-1 block text-caption text-muted">One payment today</span>
          </span>
        </label>
        <label className={CARD_CLASSES}>
          <Radio
            plan={PLANS.monthly}
            checked={plan === PLANS.monthly}
            onSelect={() => onSelect(PLANS.monthly)}
          />
          <span className="min-w-0">
            <span className="block text-body-compact font-semibold text-muted">
              3 monthly payments
            </span>
            {monthly ? (
              <>
                <span className="mt-1 block text-subheading text-heading">
                  {formatPrice(monthlyAmount(monthly), monthly.currency)} / month
                </span>
                <span className="mt-1 block text-caption text-muted">
                  Total {formatPrice(monthly.subtotal, monthly.currency)} · first payment today
                </span>
              </>
            ) : (
              <Skeleton className="mt-2 h-7 w-32" />
            )}
          </span>
        </label>
      </div>
    </fieldset>
  );
}
