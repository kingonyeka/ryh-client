import { Skeleton, SkeletonGroup } from '@/components/ui/Skeleton';

import { TAB_GRID } from './shared/TabLayout';

const ROWS = 5;

/** A tab's two columns while it loads: a list card and a side card. */
export function TabSkeletonBody() {
  return (
    <div className={TAB_GRID}>
      <div className="rounded-lg border border-border bg-background p-6">
        <Skeleton className="h-7 w-56" />
        <Skeleton className="mt-3 h-4 w-80 max-w-full rounded-sm" />
        {Array.from({ length: ROWS }, (_, index) => (
          <div key={index} className="mt-6 flex items-center gap-4">
            <Skeleton className="size-11 shrink-0" />
            <div className="min-w-0 flex-1">
              <Skeleton className="h-5 w-3/5" />
              <Skeleton className="mt-2 h-4 w-2/5 rounded-sm" />
            </div>
            <Skeleton className="hidden h-10 w-46 md:block" />
          </div>
        ))}
      </div>
      <div className="rounded-lg border border-border bg-background p-6">
        <Skeleton className="size-10" />
        <Skeleton className="mt-5 h-6 w-3/4" />
        <Skeleton className="mt-3 h-4 w-full rounded-sm" />
        <Skeleton className="mt-6 h-11 w-full" />
        <Skeleton className="mt-3 h-11 w-full" />
      </div>
    </div>
  );
}

/** One tab loading (the program's card is already there). */
export function TabSkeleton() {
  return (
    <SkeletonGroup label="Loading">
      <TabSkeletonBody />
    </SkeletonGroup>
  );
}

/** The coaching place loading: the program's card with its tabs, then a tab. */
export function CoachingSkeleton() {
  return (
    <SkeletonGroup label="Loading your coaching" className="mt-8">
      <div className="rounded-lg border border-border bg-background px-5 pt-5 md:px-7 md:pt-6">
        <div className="flex gap-4">
          <Skeleton className="size-14 shrink-0" />
          <div className="flex-1">
            <Skeleton className="h-7 w-72 max-w-full" />
            <Skeleton className="mt-3 h-5 w-96 max-w-full rounded-sm" />
          </div>
        </div>
        <div className="mt-4 flex gap-7 py-4">
          <Skeleton className="h-5 w-18 rounded-sm" />
          <Skeleton className="h-5 w-18 rounded-sm" />
          <Skeleton className="h-5 w-24 rounded-sm" />
        </div>
      </div>
      <div className="mt-6">
        <TabSkeletonBody />
      </div>
    </SkeletonGroup>
  );
}
