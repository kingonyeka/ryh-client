'use client';

import { useMutation, useQuery } from '@tanstack/react-query';

import { emailLimitMessage } from '@/lib/email-limit';
import { saveFile } from '@/lib/save-file';

import { downloadReceiptPdf, emailReceipt, getReceipt } from '../api';

type ReceiptRef = { orderId: string; paymentId: string };

/** PY·02: the open row's receipt. */
export function useReceipt(ref: ReceiptRef | null) {
  return useQuery({
    queryKey: ['receipt', ref?.orderId, ref?.paymentId],
    queryFn: () => {
      // istanbul ignore next -- nabled keeps the query off without a row.
      if (!ref) throw new Error('No receipt is open.');
      return getReceipt(ref.orderId, ref.paymentId);
    },
    enabled: ref !== null,
  });
}

/** "Download PDF": saved under the API's file name. */
export function useDownloadReceiptPdf({ orderId, paymentId }: ReceiptRef, receiptNumber: string) {
  return useMutation({
    mutationFn: async () => {
      const { blob, filename } = await downloadReceiptPdf(orderId, paymentId);
      saveFile(blob, filename ?? `receipt-${receiptNumber}.pdf`);
    },
  });
}

/** "Email receipt": to the order's email; answers with where it went. */
export function useEmailReceipt({ orderId, paymentId }: ReceiptRef) {
  return useMutation({ mutationFn: () => emailReceipt(orderId, paymentId) });
}

/** What to say when emailing failed. */
export function receiptEmailErrorMessage(error: unknown) {
  return (
    emailLimitMessage(error, 'this receipt') ??
    "We couldn't send your receipt. Please check your connection and try again."
  );
}
