'use client';

import Image from 'next/image';
import { useId } from 'react';

import { Alert } from '@/components/ui/Alert';
import { Badge } from '@/components/ui/Badge';
import { ComingSoonButton } from '@/components/ui/ComingSoonButton';
import { Dialog } from '@/components/ui/Dialog';
import { CloseIcon } from '@/components/ui/icons';
import { formatMoney } from '@/lib/format-money';

import { formatChargedAt, formatMethodLong } from '../billing-format';
import type { BillingRecord, Receipt } from '../types';
import { BILLING_STATUS } from './BillingRow';
import { ReceiptLines } from './ReceiptLines';

// Intrinsic size of public/brand/reclaim-logo-dark.png.
const LOGO_WIDTH = 478;
const LOGO_HEIGHT = 120;

type ReceiptDialogProps = {
  /** The row whose receipt is open; null when closed. */
  record: BillingRecord | null;
  billedToName: string;
  timeZone: string | null;
  onClose: () => void;
};

/** PY·02: a receipt, or a failed charge's details. Centred on desktop, a bottom sheet on mobile. */
export function ReceiptDialog({ record, onClose, ...props }: ReceiptDialogProps) {
  const headingId = useId();

  return (
    <Dialog
      isOpen={record !== null}
      onClose={onClose}
      labelledBy={headingId}
      className="border-t-6 border-primary md:max-w-150"
    >
      {record?.receipt && (
        <ReceiptBody
          record={record}
          receipt={record.receipt}
          headingId={headingId}
          onClose={onClose}
          {...props}
        />
      )}
    </Dialog>
  );
}

type ReceiptBodyProps = Omit<ReceiptDialogProps, 'record'> & {
  record: BillingRecord;
  receipt: Receipt;
  headingId: string;
};

function ReceiptBody({
  record,
  receipt,
  headingId,
  billedToName,
  timeZone,
  onClose,
}: ReceiptBodyProps) {
  const isPaid = record.status === 'paid';
  const status = BILLING_STATUS[record.status];
  const details = [
    { label: 'Billed to', lines: [billedToName, receipt.billedToLocation] },
    {
      label: isPaid ? 'Paid with' : 'Payment method',
      lines: [record.method ? formatMethodLong(record.method) : '—'],
    },
    { label: 'Order', lines: [receipt.orderNumber] },
  ];

  return (
    <div className="px-6 pt-8 pb-7 md:px-9 md:pt-15">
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

      <h2 id={headingId} className="mt-10 text-caption font-semibold text-foreground md:mt-13">
        Receipt · {receipt.number}
      </h2>
      <p className="mt-2 text-h2 font-bold text-heading">
        {formatMoney(record.amountCents, record.currency)}
      </p>
      <p className="mt-1 text-body text-muted">
        {isPaid ? 'Paid' : 'Failed'} {formatChargedAt(record.chargedAt, timeZone)}
      </p>

      {receipt.declineReason && (
        <Alert tone="error" title="Payment declined" className="mt-5">
          {receipt.declineReason}
        </Alert>
      )}

      <dl className="mt-5 grid gap-4 rounded-lg bg-surface p-4 md:grid-cols-3">
        {details.map(({ label, lines }) => (
          <div key={label}>
            <dt className="text-caption font-semibold text-foreground">{label}</dt>
            {lines.map((line) => (
              <dd key={line} className="text-body font-medium text-heading">
                {line}
              </dd>
            ))}
          </div>
        ))}
      </dl>

      <ReceiptLines receipt={receipt} currency={record.currency} isPaid={isPaid} />

      {isPaid && receipt.isHsaEligible && (
        <p className="mt-8 rounded-md bg-info-subtle px-4 py-3 text-caption text-info-strong">
          HSA/FSA eligible. Need a superbill with diagnosis and provider codes? Request it and
          we&apos;ll email it within 2 business days.
        </p>
      )}

      {isPaid && (
        <div className="mt-5 flex flex-col gap-4 md:flex-row md:items-center">
          {receipt.isHsaEligible && (
            <ComingSoonButton
              variant="tertiary"
              className="self-start px-0 text-orange-700 md:mr-auto"
            >
              Request superbill
            </ComingSoonButton>
          )}
          <ComingSoonButton variant="tertiary" className="md:ml-auto">
            Email receipt
          </ComingSoonButton>
          <ComingSoonButton className="px-6">Download PDF</ComingSoonButton>
        </div>
      )}

      <p className="mt-6 text-caption text-muted">
        Reclaim Your Health · New York, NY · Questions? Message your care team.
      </p>
    </div>
  );
}
