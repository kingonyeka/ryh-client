import { Skeleton, SkeletonGroup } from '@/components/ui/Skeleton';

/** OrderSummary's shape while the price loads: the calendar tile, the title and the details line. */
export function OrderSummarySkeleton() {
  return (
    <SkeletonGroup
      label="Loading the price"
      className="flex items-center gap-3 rounded-md bg-surface px-4 py-3"
    >
      <Skeleton className="size-9 shrink-0 bg-background" />
      <div className="flex-1">
        <Skeleton className="h-4 w-3/5 rounded-sm bg-background" />
        <Skeleton className="mt-2 h-3 w-4/5 rounded-sm bg-background" />
      </div>
    </SkeletonGroup>
  );
}

/** PayCard's shape (inside PaymentFrame) while the booking or account loads. */
export function PaymentCardSkeleton() {
  return (
    <SkeletonGroup label="Loading your payment" className="flex flex-col gap-6">
      <div className="flex flex-col-reverse items-start gap-4 md:flex-row md:justify-between">
        <div className="w-full">
          <Skeleton className="h-8 w-56 md:h-10" />
          <Skeleton className="mt-3 h-5 w-4/5 rounded-sm" />
        </div>
        <Skeleton className="h-8 w-32 shrink-0 rounded-full" />
      </div>
      <div className="flex items-center gap-3 rounded-md bg-surface px-4 py-3">
        <Skeleton className="size-9 shrink-0 bg-background" />
        <div className="flex-1">
          <Skeleton className="h-4 w-3/5 rounded-sm bg-background" />
          <Skeleton className="mt-2 h-3 w-4/5 rounded-sm bg-background" />
        </div>
      </div>
      <Skeleton className="h-12 w-full" />
      <div className="flex flex-col gap-4 md:flex-row md:items-center md:justify-between">
        <Skeleton className="h-5 w-24 rounded-sm" />
        <Skeleton className="h-4 w-48 rounded-sm" />
      </div>
    </SkeletonGroup>
  );
}
