import { Skeleton, SkeletonGroup } from '@/components/ui/Skeleton';

const ROWS = 3;

/** BC·05's shape while the course and its price load: the card form and the order summary. */
export function UnlockSkeleton() {
  return (
    <SkeletonGroup
      label="Loading your payment"
      className="px-6 pt-8 pb-16 md:px-8 lg:px-page lg:pt-10"
    >
      <Skeleton tone="page" className="h-6 w-36 rounded-sm" />
      <Skeleton tone="page" className="mt-6 h-12 w-80 max-w-full" />
      <div className="mt-6 grid items-start gap-6 lg:grid-cols-[minmax(0,1fr)_25rem] lg:gap-8">
        <div className="rounded-lg border border-border bg-background p-6 md:p-8 lg:order-1">
          <Skeleton className="h-8 w-52" />
          <Skeleton className="mt-4 h-7 w-64 max-w-full" />
          <div className="mt-6 flex flex-col gap-5">
            <Skeleton className="h-12" />
            <Skeleton className="h-12" />
            <Skeleton className="h-12" />
          </div>
        </div>
        <div className="rounded-lg border border-border bg-background p-6 md:p-7 lg:order-2">
          <Skeleton className="h-8 w-48" />
          <div className="mt-4 flex items-center gap-4">
            <Skeleton className="h-14 w-24 shrink-0" />
            <Skeleton className="h-5 flex-1 rounded-sm" />
          </div>
          <Skeleton className="mt-4 h-12" />
          <div className="mt-4 flex flex-col gap-4 border-t border-border pt-4">
            {Array.from({ length: ROWS }, (_, index) => (
              <Skeleton key={index} className="h-5 rounded-sm" />
            ))}
          </div>
        </div>
      </div>
    </SkeletonGroup>
  );
}
