'use client';

import Link from 'next/link';
import type { ReactNode } from 'react';

import { Alert } from '@/components/ui/Alert';
import { Button } from '@/components/ui/Button';
import { ArrowLeftIcon, DiscountIcon, LockIcon, ShieldIcon } from '@/components/ui/icons';

import type { usePayment } from '../hooks/usePayment';
import { paymentErrorMessage } from '../payment-errors';
import { DeclinedNotice } from './DeclinedNotice';
import { HoldChip } from './HoldChip';
import { PaymentFrame } from './PaymentFrame';
import { StripeCheckout } from './StripeCheckout';

const PROVIDER_NAMES: Record<string, string> = { stripe: 'Stripe', paystack: 'Paystack' };
const BACK_CLASSES =
  'flex items-center gap-2 self-start rounded-md text-body-md font-bold text-heading hover:underline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-focus';

type PayCardProps = {
  /** "Pay securely" or "Payment declined". */
  title: string;
  subtitle: string;
  /**
   * The held time or place: "Time held" / "Place held", and its countdown (null: ended). None when
   * nothing is held (a course).
   */
  hold?: { label: string; secondsLeft: number | null };
  isDeclined: boolean;
  /** The order summary (or its skeleton or error). */
  summary: ReactNode;
  /** Why paying isn't possible yet (hold ended, details missing…). */
  notices?: ReactNode;
  /** The yellow note: a credit or the refund terms. */
  note?: ReactNode;
  /** "$149": shown on Pay / Retry. */
  price: string;
  /** stripe, paystack, fake: names the provider in the footer. */
  provider?: string;
  payment: ReturnType<typeof usePayment>;
  canPay: boolean;
  /**
   * Back: a link, or a button when leaving must let something go first (S4's place). None for a
   * call the care team booked: there's no earlier step.
   */
  back?: { href: string } | { onClick: () => void };
};

/** 13, 50 and S4: the payment card. Pay opens Stripe's form here, or the provider's page. */
export function PayCard({
  title,
  subtitle,
  hold,
  isDeclined,
  summary,
  notices,
  note,
  price,
  provider,
  payment,
  canPay,
  back,
}: PayCardProps) {
  const providerName = provider ? PROVIDER_NAMES[provider] : undefined;

  return (
    <PaymentFrame>
      <div className="flex flex-col-reverse items-start gap-4 md:flex-row md:justify-between">
        <div>
          <h1 className="text-h2 text-heading md:text-h1">{title}</h1>
          <p className="mt-2 text-body-md text-muted">{subtitle}</p>
        </div>
        {hold && <HoldChip secondsLeft={hold.secondsLeft} label={hold.label} className="h-8" />}
      </div>

      {isDeclined && <DeclinedNotice />}
      {summary}
      {notices}

      {note && (
        <p className="flex items-start gap-3 rounded-md bg-warning-50 px-4 py-3 text-body-compact text-heading">
          <DiscountIcon className="mt-0.5 size-4 shrink-0" />
          <span>{note}</span>
        </p>
      )}

      {payment.isError && (
        <Alert tone="error" title="Your payment didn't start">
          {paymentErrorMessage(payment.error)}
        </Alert>
      )}

      {payment.embedded ? (
        <StripeCheckout {...payment.embedded} />
      ) : (
        <Button
          size="md"
          isFullWidth
          disabled={!canPay}
          isLoading={payment.isBusy}
          loadingLabel="Opening the payment…"
          onClick={() => payment.mutate()}
        >
          <LockIcon className="size-5" />
          {isDeclined ? 'Retry' : 'Pay'} {price}
        </Button>
      )}

      <div className="flex flex-col gap-4 md:flex-row md:items-center md:justify-between">
        {!back ? (
          <span />
        ) : 'href' in back ? (
          <Link href={back.href} className={BACK_CLASSES}>
            <ArrowLeftIcon className="size-5" />
            Back
          </Link>
        ) : (
          <button type="button" onClick={back.onClick} className={BACK_CLASSES}>
            <ArrowLeftIcon className="size-5" />
            Back
          </button>
        )}
        <p className="flex items-center gap-2 text-caption text-muted">
          <ShieldIcon className="size-4 text-success-500" />
          {providerName ? `Processed by ${providerName}` : 'Processed securely'} · encrypted end to
          end
        </p>
      </div>
    </PaymentFrame>
  );
}
