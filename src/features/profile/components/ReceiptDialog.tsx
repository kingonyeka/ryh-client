'use client';

import Image from 'next/image';
import { useId } from 'react';

import { Alert } from '@/components/ui/Alert';
import { Badge } from '@/components/ui/Badge';
import { Button } from '@/components/ui/Button';
import { Dialog } from '@/components/ui/Dialog';
import { CloseIcon } from '@/components/ui/icons';
import { Skeleton, SkeletonGroup } from '@/components/ui/Skeleton';
import { getErrorCode } from '@/lib/api-client';
import { cn } from '@/lib/utils';

import { useReceipt } from '../hooks/useReceipt';
import type { BillingRecord } from '../types';
import { BILLING_STATUS } from './BillingRow';
import { ReceiptBody } from './ReceiptBody';

// Intrinsic size of public/brand/reclaim-logo-dark.png.
const LOGO_WIDTH = 574;
const LOGO_HEIGHT = 144;
// The API's answers for a receipt that can't be shown: not on this order, or never paid.
const UNAVAILABLE_CODES = new Set(['payment_not_found', 'order_not_found', 'no_receipt']);
// The receipt's line items while it loads: label widths vary like real item names.
const RECEIPT_SKELETON_LINES = ['w-40', 'w-32', 'w-24'] as const;

type ReceiptDialogProps = {
  /** The row whose receipt is open; null when closed. */
  record: BillingRecord | null;
  billedToName: string;
  timeZone: string | null;
  onClose: () => void;
};

/** PY·02: a payment's receipt. Centred on desktop, a bottom sheet on mobile. */
export function ReceiptDialog({ record, onClose, ...props }: ReceiptDialogProps) {
  const headingId = useId();

  return (
    <Dialog
      isOpen={record !== null}
      onClose={onClose}
      labelledBy={headingId}
      className="border-t-6 border-primary md:max-w-150"
    >
      {record && (
        <div className="px-6 pt-8 pb-7 md:px-9 md:pt-15">
          <ReceiptContent record={record} headingId={headingId} onClose={onClose} {...props} />
          <p className="mt-6 text-caption text-muted">
            Reclaim Your Health · New York, NY · Questions? Message your care team.
          </p>
        </div>
      )}
    </Dialog>
  );
}

type ReceiptContentProps = Omit<ReceiptDialogProps, 'record'> & {
  record: BillingRecord;
  headingId: string;
};

function ReceiptHeader({ record, onClose }: { record: BillingRecord; onClose: () => void }) {
  const status = BILLING_STATUS[record.status];
  return (
    <div className="flex items-center justify-between gap-3">
      <Image
        src="/brand/reclaim-logo-dark.png"
        alt="Reclaim Your Health"
        width={LOGO_WIDTH}
        height={LOGO_HEIGHT}
        className="h-9 w-auto"
      />
      <div className="flex items-center gap-3">
        <Badge tone={status.tone}>{status.label}</Badge>
        <button
          type="button"
          aria-label="Close"
          onClick={onClose}
          className="flex size-9 shrink-0 items-center justify-center rounded-md border border-border-field text-foreground hover:bg-action-hover focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-focus"
        >
          <CloseIcon className="size-4" />
        </button>
      </div>
    </div>
  );
}

function ReceiptContent({ record, headingId, onClose, ...props }: ReceiptContentProps) {
  const receipt = useReceipt({ orderId: record.orderId, paymentId: record.id });

  if (receipt.isPending) {
    return (
      <>
        <ReceiptHeader record={record} onClose={onClose} />
        <h2 id={headingId} className="sr-only">
          Receipt
        </h2>
        <SkeletonGroup label="Loading your receipt" className="mt-10">
          <Skeleton className="h-10 w-40" />
          <Skeleton className="mt-3 h-4 w-56 rounded-sm" />
          <div className="mt-8 flex flex-col gap-3 rounded-lg border border-border p-4">
            {RECEIPT_SKELETON_LINES.map((width) => (
              <div key={width} className="flex justify-between gap-6">
                <Skeleton className={cn('h-4 rounded-sm', width)} />
                <Skeleton className="h-4 w-16 rounded-sm" />
              </div>
            ))}
          </div>
          <Skeleton className="mt-6 h-24" />
        </SkeletonGroup>
      </>
    );
  }
  if (receipt.isLoadingError) {
    const isUnavailable = UNAVAILABLE_CODES.has(getErrorCode(receipt.error) ?? '');
    return (
      <>
        <ReceiptHeader record={record} onClose={onClose} />
        <h2 id={headingId} className="sr-only">
          Receipt
        </h2>
        <Alert
          tone="error"
          title={isUnavailable ? "This receipt isn't available" : "We couldn't load this receipt"}
          className="mt-10"
        >
          {isUnavailable ? (
            <p>Message your care team if you need a copy.</p>
          ) : (
            <>
              <p>Please check your connection and try again.</p>
              <Button
                variant="secondary"
                size="sm"
                onClick={() => void receipt.refetch()}
                className="mt-3"
              >
                Try again
              </Button>
            </>
          )}
        </Alert>
      </>
    );
  }
  return (
    <>
      <ReceiptHeader record={record} onClose={onClose} />
      <ReceiptBody record={record} receipt={receipt.data} headingId={headingId} {...props} />
    </>
  );
}
