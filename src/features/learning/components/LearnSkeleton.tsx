import { Skeleton, SkeletonGroup } from '@/components/ui/Skeleton';

const CARDS = 3;

/** Learn while its parts load: a hero, then a row of course cards. */
export function LearnSkeleton() {
  return (
    <SkeletonGroup label="Loading your courses" className="mt-8">
      <div className="grid gap-8 rounded-lg bg-brand-deep p-6 md:p-12 lg:grid-cols-2">
        <div>
          <Skeleton tone="brand" className="h-7 w-44" />
          <Skeleton tone="brand" className="mt-6 h-12 w-full" />
          <Skeleton tone="brand" className="mt-3 h-12 w-3/4" />
          <Skeleton tone="brand" className="mt-6 h-5 w-full rounded-sm" />
          <Skeleton tone="brand" className="mt-8 h-14 w-56" />
        </div>
        <Skeleton tone="brand" className="aspect-video w-full" />
      </div>
      <Skeleton tone="page" className="mt-10 h-9 w-64" />
      <div className="mt-6 grid gap-6 md:grid-cols-2 lg:grid-cols-3">
        {Array.from({ length: CARDS }, (_, index) => (
          <div
            key={index}
            className="overflow-hidden rounded-lg border border-border bg-background"
          >
            <Skeleton className="h-42 rounded-none" />
            <div className="p-5">
              <Skeleton className="h-4 w-28 rounded-sm" />
              <Skeleton className="mt-3 h-6 w-4/5" />
              <Skeleton className="mt-2 h-4 w-1/2 rounded-sm" />
              <div className="mt-6 flex justify-between">
                <Skeleton className="h-9 w-20" />
                <Skeleton className="h-10 w-30" />
              </div>
            </div>
          </div>
        ))}
      </div>
    </SkeletonGroup>
  );
}
