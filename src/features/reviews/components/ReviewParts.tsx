import type { ReactNode } from 'react';

import doctorPhoto from '@/assets/marketing/about/dr-dieter.jpg';
import { ContentImage } from '@/components/ui/ContentImage';
import { CalendarIcon, ClockIcon, LockIcon, StarIcon, VideoIcon } from '@/components/ui/icons';
import { ProgressBar } from '@/components/ui/ProgressBar';
import { Skeleton, SkeletonGroup } from '@/components/ui/Skeleton';
import type { MemberBooking } from '@/features/consultations';
import { formatDay } from '@/lib/dates';
import { cn } from '@/lib/utils';

import { MAX_STARS } from '../draft';

const STEPS = 2;

type StepHeaderProps = { step: number; note: string; privacy: string };

/** "Step 1 of 2 · About 1 min", the privacy chip, and the bar under them (RV·01, RV·02). */
export function StepHeader({ step, note, privacy }: StepHeaderProps) {
  return (
    <div>
      <div className="flex flex-wrap items-center justify-between gap-3">
        <p className="text-body-sm text-muted">
          <span className="font-semibold text-heading">
            Step {step} of {STEPS}
          </span>{' '}
          · {note}
        </p>
        <p className="flex items-center gap-2 rounded-md bg-slate-200 px-3 py-1.5 text-caption text-foreground">
          <LockIcon className="size-4" />
          {privacy}
        </p>
      </div>
      <ProgressBar
        value={step}
        max={STEPS}
        label="Rating progress"
        valueText={`Step ${step} of ${STEPS}`}
        className="mt-3"
      />
    </div>
  );
}

function Fact({ icon, children }: { icon: ReactNode; children: ReactNode }) {
  return (
    <li className="flex items-center gap-1.5 text-body-sm text-foreground sm:border-l sm:border-border-field sm:pl-3">
      {icon}
      {children}
    </li>
  );
}

/** RV·01's visit chip: who, when, how long, and that it was a video call. */
export function VisitChip({ booking }: { booking: MemberBooking }) {
  return (
    <ul
      aria-label="Your consultation"
      className="flex w-fit max-w-full flex-wrap items-center gap-x-3 gap-y-2 rounded-md bg-surface py-1.5 pr-4 pl-1.5"
    >
      <li className="flex items-center gap-3 text-body-sm font-semibold text-heading">
        <span className="relative size-9 shrink-0 overflow-hidden rounded-full">
          <ContentImage src={doctorPhoto} alt="" fill sizes="36px" className="object-cover" />
        </span>
        {booking.visitType.shortName}
      </li>
      <Fact icon={<CalendarIcon className="size-4 text-muted" />}>
        {formatDay(booking.startsAt)}
      </Fact>
      <Fact icon={<ClockIcon className="size-4 text-muted" />}>
        {booking.visitType.minutes} min
      </Fact>
      <Fact icon={<VideoIcon className="size-4 text-muted" />}>Video</Fact>
    </ul>
  );
}

/** Orange tiles with a star each, for the preview and the summaries (RV·02, RV·03, RV·05). */
export function StarTiles({ rating, className }: { rating: number; className?: string }) {
  return (
    <span
      role="img"
      aria-label={`${rating} out of ${MAX_STARS} stars`}
      className={cn('flex gap-1', className)}
    >
      {Array.from({ length: MAX_STARS }, (_, index) => (
        <span
          key={index}
          className={cn(
            'flex size-6 items-center justify-center rounded-sm',
            index < rating
              ? 'bg-primary text-on-primary'
              : 'border border-border-field text-subtle',
          )}
        >
          <StarIcon className="size-3.5" />
        </span>
      ))}
    </span>
  );
}

/** Shaped like RV·01, so nothing jumps when it loads. */
export function ReviewSkeleton() {
  return (
    <SkeletonGroup label="Loading your rating" className="mx-auto w-full max-w-200">
      <Skeleton tone="page" className="h-8 w-full max-w-120 rounded-sm" />
      <Skeleton tone="page" className="mt-3 h-2 w-full rounded-full" />
      <div className="mt-4 rounded-lg border border-border bg-background p-6 md:p-12">
        <Skeleton className="h-12 w-full max-w-118" />
        <Skeleton className="mt-6 h-9 w-full max-w-142" />
        <Skeleton className="mt-8 h-10 w-72 max-w-full" />
        <Skeleton className="mt-10 h-6 w-40" />
        <Skeleton className="mt-6 h-16 w-full" />
        <Skeleton className="mt-8 h-26 w-full" />
      </div>
    </SkeletonGroup>
  );
}

/** "Your rating goes to the care team…" under the cards. */
export function CareNote({ children, className }: { children: ReactNode; className?: string }) {
  return <p className={cn('text-caption text-muted', className)}>{children}</p>;
}
