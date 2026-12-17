'use client';

import { useId, useState, type ReactNode } from 'react';

import { Alert } from '@/components/ui/Alert';
import { Button } from '@/components/ui/Button';
import { Skeleton, SkeletonGroup } from '@/components/ui/Skeleton';
import { ComingSoonButton } from '@/components/ui/ComingSoonButton';
import { DocumentIcon, ReportIcon } from '@/components/ui/icons';
import { useAccount } from '@/hooks/useAccount';
import { cn } from '@/lib/utils';

import { useBillingHistory } from '../hooks/useBillingHistory';
import type { BillingRecord } from '../types';
import { BILLING_COLUMNS, BillingRow } from './BillingRow';
import { ReceiptDialog } from './ReceiptDialog';

const HEADINGS = [
  ['Date', BILLING_COLUMNS.date],
  ['Item', BILLING_COLUMNS.item],
  ['Method', BILLING_COLUMNS.method],
  ['Amount', BILLING_COLUMNS.amount],
  ['Status', BILLING_COLUMNS.status],
] as const;

const SKELETON_ROWS = 3;

function BillingBody({ children }: { children: ReactNode }) {
  return <div className="border-t border-border px-4 py-6 md:px-6">{children}</div>;
}

/** PY·01 Payments & receipts: billing history, newest first, with each receipt (PY·02). */
export function BillingHistory() {
  const titleId = useId();
  const { data: account } = useAccount();
  const history = useBillingHistory();
  const [openRecord, setOpenRecord] = useState<BillingRecord | null>(null);
  const timeZone = account?.timeZone ?? null;

  function renderContent() {
    if (history.isPending) {
      return (
        <BillingBody>
          <SkeletonGroup
            label="Loading your billing history"
            className="@container -mx-4 -my-6 md:-mx-6"
          >
            {Array.from({ length: SKELETON_ROWS }, (_, index) => (
              <div
                key={index}
                className="flex flex-col gap-3 border-t border-border px-4 py-5 first:border-t-0 md:px-6 @3xl:flex-row @3xl:items-center @3xl:gap-6"
              >
                <Skeleton className="h-4 w-24 rounded-sm" />
                <div className="flex-1">
                  <Skeleton className="h-4 w-44 rounded-sm" />
                  <Skeleton className="mt-2 h-3 w-60 max-w-full rounded-sm" />
                </div>
                <Skeleton className="h-4 w-20 rounded-sm" />
                <Skeleton className="h-4 w-16 rounded-sm" />
                <Skeleton className="h-10 w-28" />
              </div>
            ))}
          </SkeletonGroup>
        </BillingBody>
      );
    }
    if (history.isLoadingError) {
      return (
        <BillingBody>
          <Alert tone="error" title="We couldn't load your billing history">
            <p>Please check your connection and try again.</p>
            <Button
              variant="secondary"
              size="sm"
              onClick={() => history.refetch()}
              isLoading={history.isFetching}
              loadingLabel="Loading…"
              className="mt-3"
            >
              Try again
            </Button>
          </Alert>
        </BillingBody>
      );
    }
    if (history.data.length === 0) {
      return (
        <BillingBody>
          <p className="text-label font-semibold text-heading">No payments yet</p>
          <p className="text-caption text-muted">
            Receipts will appear here after your first payment.
          </p>
        </BillingBody>
      );
    }
    return (
      <table
        aria-labelledby={titleId}
        className="w-full border-collapse text-left @3xl:table-fixed"
      >
        <thead className="sr-only bg-surface @3xl:not-sr-only @3xl:table-header-group">
          <tr className="text-caption font-semibold text-foreground">
            {HEADINGS.map(([heading, column]) => (
              <th key={heading} scope="col" className={cn('h-10 font-semibold', column)}>
                {heading}
              </th>
            ))}
            <th scope="col" className={BILLING_COLUMNS.action}>
              <span className="sr-only">Receipt</span>
            </th>
          </tr>
        </thead>
        <tbody>
          {history.data.map((record) => (
            <BillingRow
              key={record.id}
              record={record}
              timeZone={timeZone}
              onOpenReceipt={setOpenRecord}
            />
          ))}
        </tbody>
      </table>
    );
  }

  return (
    <section
      aria-labelledby={titleId}
      className="@container overflow-hidden rounded-lg border border-border bg-background"
    >
      <div className="flex flex-col items-start gap-2 px-4 py-5 md:flex-row md:items-center md:px-6">
        <div className="flex flex-1 items-center gap-4">
          <span
            aria-hidden="true"
            className="flex size-10 shrink-0 items-center justify-center rounded-md bg-surface text-foreground"
          >
            <DocumentIcon className="size-5" />
          </span>
          <div>
            <h2 id={titleId} className="text-subheading font-medium text-heading">
              Billing history
            </h2>
            <p className="text-caption text-muted">
              Receipts are emailed after every payment and kept here
            </p>
          </div>
        </div>
        <ComingSoonButton variant="tertiary" className="-ml-4 md:ml-0">
          Download all
        </ComingSoonButton>
      </div>

      {renderContent()}

      <p className="flex items-start gap-3 border-t border-border bg-surface px-4 py-4 text-caption text-muted md:items-center md:px-6">
        <ReportIcon className="size-4 shrink-0" />
        Questions about a charge? Message the care team and we&apos;ll reply within a day. Refunds
        go back to the original card in 5 to 10 days.
      </p>

      {account && (
        <ReceiptDialog
          record={openRecord}
          billedToName={account.fullName}
          timeZone={timeZone}
          onClose={() => setOpenRecord(null)}
        />
      )}
    </section>
  );
}
