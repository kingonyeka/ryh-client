import { RADIO_DOT_CLASSES, RADIO_INPUT_CLASSES } from '@/components/ui/Radio';
import { formatPrice } from '@/features/checkout';
import { cn } from '@/lib/utils';

import { planLabel, type CoursePlan } from '../course-plans';

type PlanOptionProps = {
  plan: CoursePlan;
  currency: string;
  isChecked: boolean;
  onPick: () => void;
};

/** BC·01/02: "Pay in full" or "3 monthly payments", the whole card a radio. */
export function PlanOption({ plan, currency, isChecked, onPick }: PlanOptionProps) {
  const isMonthly = plan.installments > 1;
  const amount = formatPrice(plan.amount, currency);
  return (
    <label
      className={cn(
        'flex press items-center gap-4 rounded-md border border-border bg-background p-4',
        'has-checked:border-primary has-checked:bg-orange-50',
        'has-focus-visible:outline-2 has-focus-visible:outline-offset-2 has-focus-visible:outline-focus',
      )}
    >
      <span className="relative flex size-6 shrink-0">
        <input
          type="radio"
          name="plan"
          value={plan.installments}
          checked={isChecked}
          onChange={onPick}
          className={cn(
            RADIO_INPUT_CLASSES,
            'checked:border-primary checked:bg-primary focus-visible:outline-none',
          )}
        />
        <span aria-hidden="true" className={cn(RADIO_DOT_CLASSES, 'top-2 left-2')} />
      </span>
      <span className="min-w-0 flex-1">
        <span className="block text-body font-bold text-heading">
          {planLabel(plan.installments)}
        </span>
        <span className="block text-caption text-muted">
          {isMonthly ? `About ${amount} a month` : 'One payment today'}
        </span>
      </span>
      <span className="text-body font-bold text-heading">{amount}</span>
    </label>
  );
}
