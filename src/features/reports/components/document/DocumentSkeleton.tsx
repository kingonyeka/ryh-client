import { Skeleton, SkeletonGroup, SkeletonText } from '@/components/ui/Skeleton';

/** The first page's shape. */
export function DocumentSkeleton() {
  return (
    <SkeletonGroup label="Loading your report" className="rounded-lg bg-background p-5 md:p-14">
      <div className="flex justify-between">
        <Skeleton className="h-10 w-36" />
        <Skeleton className="h-8 w-40" />
      </div>
      <Skeleton className="mt-8 h-11 w-120 max-w-full" />
      <Skeleton className="mt-3 h-5 w-80 max-w-full rounded-sm" />
      <Skeleton className="mt-8 h-16" />
      <Skeleton className="mt-6 h-24 rounded-lg" />
      <SkeletonText lines={5} className="mt-8" />
      <Skeleton className="mt-8 h-64 rounded-lg" />
    </SkeletonGroup>
  );
}
