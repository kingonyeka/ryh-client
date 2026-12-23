import { Button } from '@/components/ui/Button';
import { InfoIcon, PencilIcon } from '@/components/ui/icons';

import type { WeightCheck } from '../schemas';
import { formatNumber, fromKg, type WeightUnit } from '../units';

type QuickCheckProps = {
  check: WeightCheck;
  unit: WeightUnit;
  onFix: () => void;
  onConfirm: () => void;
  isConfirming: boolean;
};

/**
 * WJ·03: the API asks about a change over 3 kg since the last entry. "Fix it" goes back to the
 * number; "Yes, it's correct" saves it anyway.
 */
export function QuickCheck({ check, unit, onFix, onConfirm, isConfirming }: QuickCheckProps) {
  const amount = `${fromKg(Math.abs(check.changeKg), unit).toFixed(1)} ${unit}`;
  const last = formatNumber(check.lastWeightKg, unit);

  return (
    <div role="alert" className="flex gap-4 rounded-md border border-warning-400 bg-warning-50 p-5">
      <span
        aria-hidden="true"
        className="flex size-10 shrink-0 items-center justify-center rounded-md bg-warning-400 text-heading"
      >
        <InfoIcon className="size-5" />
      </span>
      <div className="min-w-0">
        <h3 className="text-body-lg font-bold text-heading">Quick check</h3>
        <p className="mt-1 text-body text-foreground">
          That&apos;s {amount} {check.changeKg < 0 ? 'less' : 'more'} than your last entry ({last}{' '}
          {unit}) — did you mean {last}?
        </p>
        <div className="mt-4 flex flex-wrap gap-3">
          <Button size="sm" onClick={onFix} disabled={isConfirming}>
            <PencilIcon className="size-4" />
            Fix it
          </Button>
          <Button
            variant="secondary"
            size="sm"
            onClick={onConfirm}
            isLoading={isConfirming}
            loadingLabel="Saving…"
          >
            Yes, it&apos;s correct
          </Button>
        </div>
      </div>
    </div>
  );
}
