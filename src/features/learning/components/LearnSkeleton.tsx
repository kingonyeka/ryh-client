import { Skeleton, SkeletonGroup } from '@/components/ui/Skeleton';

const CARDS = 3;

function Tiles() {
  return (
    <div className="mt-6 grid gap-6 md:grid-cols-2 lg:grid-cols-3 lg:gap-10">
      {Array.from({ length: CARDS }, (_, index) => (
        <div key={index} className="overflow-hidden rounded-lg border border-border bg-background">
          <Skeleton className="h-45 rounded-none" />
          <div className="p-5">
            <Skeleton className="h-3 w-24 rounded-sm" />
            <Skeleton className="mt-3 h-6 w-4/5" />
            <Skeleton className="mt-2 h-4 w-3/5 rounded-sm" />
            <Skeleton className="mt-2 h-4 w-1/2 rounded-sm" />
            <div className="mt-6 flex justify-between gap-4">
              <Skeleton className="h-10 w-30" />
              <Skeleton className="h-10 w-46" />
            </div>
          </div>
        </div>
      ))}
    </div>
  );
}

function Heading() {
  return (
    <div className="mt-10">
      <Skeleton tone="page" className="h-4 w-32 rounded-sm" />
      <Skeleton tone="page" className="mt-3 h-9 w-80 max-w-full" />
    </div>
  );
}

/** Learn while its parts load: the streak bar, the coaching band, the tabs and course tiles (LV·01). */
export function LearnSkeleton() {
  return (
    <SkeletonGroup label="Loading your courses">
      <div className="mt-8 flex flex-wrap items-center gap-6 rounded-lg border border-border bg-background px-6 py-5">
        <Skeleton className="size-10" />
        <Skeleton className="h-10 w-48" />
        <Skeleton className="h-7 w-60 rounded-full" />
        <Skeleton className="ml-auto h-10 w-40" />
        <Skeleton className="h-10 w-40" />
      </div>
      <Heading />
      <div className="mt-8 grid gap-7 rounded-lg bg-brand-deep p-6 md:p-7 lg:grid-cols-[auto_minmax(0,1fr)_17.5rem]">
        <Skeleton tone="brand" className="hidden h-45 w-55 md:block" />
        <div>
          <Skeleton tone="brand" className="h-6 w-44 rounded-full" />
          <Skeleton tone="brand" className="mt-4 h-9 w-3/4" />
          <Skeleton tone="brand" className="mt-4 h-5 w-full rounded-sm" />
          <Skeleton tone="brand" className="mt-6 h-12 w-96 max-w-full" />
        </div>
        <div className="flex flex-col gap-2">
          <Skeleton tone="brand" className="h-14" />
          <Skeleton tone="brand" className="h-14" />
          <Skeleton tone="brand" className="h-14" />
        </div>
      </div>
      <Heading />
      <Skeleton tone="page" className="mt-6 h-8 w-96 max-w-full" />
      <Tiles />
    </SkeletonGroup>
  );
}
