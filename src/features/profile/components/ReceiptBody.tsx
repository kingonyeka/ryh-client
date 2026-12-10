'use client';

import { Button } from '@/components/ui/Button';
import { ComingSoonButton } from '@/components/ui/ComingSoonButton';
import { useToast } from '@/components/ui/ToastProvider';
import { formatMoney } from '@/lib/format-money';

import { formatChargedAt } from '../billing-format';
import {
  receiptEmailErrorMessage,
  useDownloadReceiptPdf,
  useEmailReceipt,
} from '../hooks/useReceipt';
import type { Receipt } from '../schemas';
import type { BillingRecord } from '../types';
import { ReceiptLines } from './ReceiptLines';
type ReceiptBodyProps = {
  record: BillingRecord;
  receipt: Receipt;
  headingId: string;
  billedToName: string;
  timeZone: string | null;
};

/** PY·02's receipt: amount, who and how it was paid, the items, and the receipt's actions. */
export function ReceiptBody({
  record,
  receipt,
  headingId,
  billedToName,
  timeZone,
}: ReceiptBodyProps) {
  const toast = useToast();
  const ref = { orderId: record.orderId, paymentId: record.id };
  const pdf = useDownloadReceiptPdf(ref, receipt.receiptNumber);
  const email = useEmailReceipt(ref);
  const installment = receipt.installment
    ? `Payment ${receipt.installment.number} of ${receipt.installment.count}`
    : null;
  const details = [
    { label: 'Billed to', lines: [billedToName, receipt.billedTo] },
    { label: 'Paid with', lines: [receipt.paymentMethod] },
    {
      label: 'Order',
      lines: installment ? [receipt.orderReference, installment] : [receipt.orderReference],
    },
  ];

  function sendEmail() {
    email.mutate(undefined, {
      onSuccess: ({ sentTo }) => toast.show({ title: `We've sent it to ${sentTo}` }),
      onError: (error) =>
        toast.show({
          title: "Your receipt wasn't sent",
          description: receiptEmailErrorMessage(error),
        }),
    });
  }

  function downloadPdf() {
    pdf.mutate(undefined, {
      onError: () =>
        toast.show({
          title: "We couldn't download your receipt",
          description: 'Please check your connection and try again.',
        }),
    });
  }

  return (
    <>
      <h2 id={headingId} className="mt-10 text-caption font-semibold text-foreground md:mt-13">
        Receipt · {receipt.receiptNumber}
      </h2>
      <p className="mt-2 text-h2 font-bold text-heading">
        {formatMoney(receipt.amount, receipt.currency)}
      </p>
      <p className="mt-1 text-body text-muted">Paid {formatChargedAt(receipt.paidAt, timeZone)}</p>

      <dl className="mt-5 grid gap-4 rounded-lg bg-surface p-4 md:grid-cols-3">
        {details.map(({ label, lines }) => (
          <div key={label} className="min-w-0">
            <dt className="text-caption font-semibold text-foreground">{label}</dt>
            {lines.map((line) => (
              <dd key={line} className="text-body font-medium break-words text-heading">
                {line}
              </dd>
            ))}
          </div>
        ))}
      </dl>

      <ReceiptLines receipt={receipt} />

      <div className="mt-5 flex flex-col gap-4 md:flex-row md:items-center">
        <ComingSoonButton variant="tertiary" className="self-start px-0 text-orange-700 md:mr-auto">
          Request superbill
        </ComingSoonButton>
        <Button
          variant="tertiary"
          onClick={sendEmail}
          isLoading={email.isPending}
          loadingLabel="Sending your receipt…"
          className="md:ml-auto"
        >
          Email receipt
        </Button>
        <Button
          onClick={downloadPdf}
          isLoading={pdf.isPending}
          loadingLabel="Downloading your receipt…"
          className="px-6"
        >
          Download PDF
        </Button>
      </div>
    </>
  );
}
