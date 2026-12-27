import type { ReactNode } from 'react';

import { CheckIcon } from '@/components/ui/icons';
import { cn } from '@/lib/utils';

export type ResultRow = { label: string; value: string; isError?: boolean };

type PaymentResultCardProps = {
  /** pending: still confirming (a turning ring); success: done; error: didn't go through. */
  tone: 'pending' | 'success' | 'error';
  title: string;
  text: ReactNode;
  /** What was paid for: Course, Plan, Amount. */
  rows?: ResultRow[];
  /** Under the rows: "Receipt sent to…", "Don't refresh…". */
  footnote?: ReactNode;
  /** The buttons. */
  children?: ReactNode;
};

function Mark({ tone }: { tone: PaymentResultCardProps['tone'] }) {
  if (tone === 'pending') {
    return (
      // The designed processing ring (CLAUDE.local.md: spinners on processing screens only).
      <span aria-hidden="true" className="relative block size-16">
        <span className="absolute inset-1 rounded-full border-4 border-orange-100" />
        <span className="absolute inset-1 animate-spin rounded-full border-4 border-transparent border-t-primary border-r-primary motion-reduce:animate-none" />
      </span>
    );
  }
  const isSuccess = tone === 'success';
  return (
    <span
      aria-hidden="true"
      className={cn(
        'flex size-16 items-center justify-center rounded-full',
        isSuccess ? 'bg-success-50 text-success-800' : 'bg-error-50 text-error-700',
      )}
    >
      <span className="flex size-7 items-center justify-center rounded-md border-2 border-current">
        {isSuccess ? (
          <CheckIcon className="size-4" strokeWidth={2.5} />
        ) : (
          <span className="text-body leading-none font-bold">!</span>
        )}
      </span>
    </span>
  );
}

/** BC·07–09: the card after paying, centred in the checkout frame. */
export function PaymentResultCard({
  tone,
  title,
  text,
  rows,
  footnote,
  children,
}: PaymentResultCardProps) {
  return (
    <div className="flex flex-1 items-center justify-center px-6 py-10 md:px-8 md:py-16">
      <section
        aria-labelledby="result-title"
        aria-live={tone === 'pending' ? 'polite' : undefined}
        className="flex w-full max-w-140 flex-col items-center rounded-lg border border-border bg-background px-6 py-12 text-center md:px-12"
      >
        <Mark tone={tone} />
        <h1 id="result-title" className="mt-6 text-h3 text-heading">
          {title}
        </h1>
        <p className="mt-4 text-body-lg text-muted">{text}</p>
        {rows && rows.length > 0 && (
          <dl className="mt-6 flex w-full flex-col gap-2 rounded-md bg-surface px-5 py-4 text-left">
            {rows.map((row) => (
              <div key={row.label} className="flex justify-between gap-4 text-body">
                <dt className="text-muted">{row.label}</dt>
                <dd
                  className={cn(
                    'text-right font-bold',
                    row.isError ? 'text-error-700' : 'text-heading',
                  )}
                >
                  {row.value}
                </dd>
              </div>
            ))}
          </dl>
        )}
        {footnote && <p className="mt-6 text-caption text-muted">{footnote}</p>}
        {children && <div className="mt-6 flex w-full flex-col gap-4">{children}</div>}
      </section>
    </div>
  );
}
