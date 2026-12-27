'use client';

import { useState, type FormEvent, type ReactNode } from 'react';

import { Button } from '@/components/ui/Button';
import { InfoIcon, LockIcon } from '@/components/ui/icons';
import { Skeleton, SkeletonGroup } from '@/components/ui/Skeleton';
import { TextField } from '@/components/ui/TextField';
import { formatExactPrice, type Charge } from '@/features/checkout';

import { listDates, monthlyDates, planLabel } from '../../course-plans';
import type { CourseDetail } from '../../schemas';
import { CourseImage } from '../CourseImage';

/** "Your 2 preview lessons are already marked as watched." (BC·05) */
function previewNote(watched: number) {
  if (watched === 0) return undefined;
  return watched === 1
    ? 'Your preview lesson is already marked as watched.'
    : `Your ${watched} preview lessons are already marked as watched.`;
}

function Row({ label, value, tone }: { label: string; value: string; tone?: 'credit' }) {
  return (
    <div className="flex justify-between gap-4">
      <dt className="text-muted">{label}</dt>
      <dd className={tone === 'credit' ? 'text-success-800' : 'text-heading'}>{value}</dd>
    </div>
  );
}

function PromoCode({
  onApply,
  isApplying,
  error,
}: Pick<CourseOrderSummaryProps, 'onApply' | 'isApplying' | 'error'>) {
  const [value, setValue] = useState('');
  const [isEmpty, setIsEmpty] = useState(false);
  function submit(event: FormEvent) {
    event.preventDefault();
    setIsEmpty(!value.trim());
    if (value.trim()) onApply(value.trim());
  }
  return (
    <form onSubmit={submit} className="mt-4 flex items-start gap-2" noValidate>
      <TextField
        label="Promo code"
        labelClassName="sr-only"
        placeholder="Promo code"
        value={value}
        onChange={(event) => setValue(event.target.value)}
        error={isEmpty ? 'Enter a promo code.' : error}
        autoComplete="off"
        className="min-w-0 flex-1"
      />
      <Button
        type="submit"
        variant="secondary"
        size="md"
        className="mt-2 h-12 shrink-0"
        isLoading={isApplying}
        loadingLabel="Checking the code…"
      >
        Apply
      </Button>
    </form>
  );
}

type CourseOrderSummaryProps = {
  course: CourseDetail;
  /** What's charged; undefined while it loads. */
  charge: Charge | undefined;
  /** In the charge's place when there's no price to show. */
  problem?: ReactNode;
  installments: number;
  /** For the later payments' dates; unknown until the page is in the browser. */
  today: Date | undefined;
  onApply: (code: string) => void;
  isApplying: boolean;
  /** Why the code wasn't taken. */
  error: string | undefined;
};

/** BC·05/06 "Order summary": the course, a promo code, the plan and what's due today. */
export function CourseOrderSummary({
  course,
  charge,
  problem,
  installments,
  today,
  onApply,
  isApplying,
  error,
}: CourseOrderSummaryProps) {
  const note = previewNote(course.progress?.completedLessons ?? 0);
  const money = (cents: number) => formatExactPrice(cents, charge?.currency ?? 'USD');
  const later = charge?.later ?? [];

  return (
    <section
      aria-labelledby="summary-title"
      className="rounded-lg border border-border bg-background p-6 md:p-7"
    >
      <h2 id="summary-title" className="text-h3 text-heading">
        Order summary
      </h2>
      <div className="mt-4 flex items-center gap-4">
        <div className="relative h-14 w-24 shrink-0 overflow-hidden rounded-md">
          <CourseImage course={course} sizes="96px" />
        </div>
        <div className="min-w-0">
          <p className="text-body font-bold text-heading">{course.title}</p>
          <p className="text-caption text-muted">Lifetime access · {course.lessons} lessons</p>
        </div>
      </div>
      <PromoCode onApply={onApply} isApplying={isApplying} error={error} />

      <div className="mt-4 border-t border-border pt-4">
        {problem ??
          (charge ? (
            <>
              <dl className="flex flex-col gap-4 text-body">
                <Row label="Plan" value={planLabel(installments)} />
                <Row label="Subtotal" value={money(charge.subtotal)} />
                {charge.discount && (
                  <Row
                    label={`Code ${charge.discount.code}`}
                    value={`−${money(charge.discount.amount)}`}
                    tone="credit"
                  />
                )}
                {charge.credit > 0 && (
                  <Row label="Credit" value={`−${money(charge.credit)}`} tone="credit" />
                )}
                {later.length > 0 && today && (
                  <Row
                    label={`Then ${listDates(monthlyDates(today, later.length))}`}
                    value={later.map(money).join(' + ')}
                  />
                )}
              </dl>
              <p className="mt-6 flex items-center justify-between gap-4">
                <span className="text-title text-heading">Total today ({charge.currency})</span>
                <span className="text-h2 text-heading">{money(charge.dueToday)}</span>
              </p>
            </>
          ) : (
            <SkeletonGroup label="Loading the price" className="flex flex-col gap-4">
              <Skeleton className="h-5 w-full rounded-sm" />
              <Skeleton className="h-5 w-full rounded-sm" />
              <Skeleton className="mt-2 h-9 w-full" />
            </SkeletonGroup>
          ))}
      </div>

      <p className="mt-6 flex items-start gap-3 rounded-md bg-surface p-3 text-caption text-muted">
        <InfoIcon className="mt-0.5 size-4 shrink-0" />
        Prices on our pages are in USD. The card form shows the amount in your local currency where
        available.
      </p>
      {note && (
        <p className="mt-4 rounded-md bg-success-50 p-4 text-caption font-semibold text-success-800">
          {note}
        </p>
      )}
      <p className="mt-6 flex items-center justify-center gap-2 text-caption text-muted">
        <LockIcon className="size-4" />
        Secure payment by Stripe
      </p>
    </section>
  );
}
