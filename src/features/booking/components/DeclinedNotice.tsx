import { AlertTriangleIcon, ShieldIcon } from '@/components/ui/icons';

/** 50: the bank said no. Nothing was charged; the time is still held. */
export function DeclinedNotice() {
  return (
    <div role="alert" className="flex gap-4 rounded-md border border-error-600 bg-error-50 p-4">
      <span className="flex size-10 shrink-0 items-center justify-center rounded-md bg-error-600 text-on-primary">
        <AlertTriangleIcon className="size-5" />
      </span>
      <div className="min-w-0">
        <p className="text-body-md font-bold text-heading">Your bank declined this payment</p>
        <p className="mt-1 text-body-compact text-foreground">
          This usually means a security hold or a spending limit. You can retry, or use another card
          or method.
        </p>
        <p className="mt-2 flex items-center gap-2 text-body-compact font-semibold text-success-800">
          <ShieldIcon className="size-4" />
          You were not charged
        </p>
      </div>
    </div>
  );
}
