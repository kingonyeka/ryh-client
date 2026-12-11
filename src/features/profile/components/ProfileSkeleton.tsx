import { Skeleton, SkeletonGroup } from '@/components/ui/Skeleton';

const FIELD_COUNT = 4;

/** P2·45 while the account loads: the summary card, then Personal details with its four fields. */
export function ProfileSkeleton() {
  return (
    <SkeletonGroup label="Loading your account" className="flex flex-col gap-6">
      <div className="flex flex-col items-start gap-5 rounded-lg bg-navy-200 px-4 py-5 md:flex-row md:items-center md:px-6">
        <Skeleton className="size-18 rounded-full border-4 border-background" />
        <div className="flex w-full flex-col gap-2">
          <Skeleton tone="page" className="h-7 w-56 max-w-full" />
          <Skeleton tone="page" className="h-5 w-72 max-w-full rounded-sm" />
        </div>
      </div>
      <div className="rounded-lg border border-border bg-background px-4 pt-3 pb-5 md:px-5">
        <Skeleton className="mt-1 h-6 w-44" />
        <Skeleton className="mt-2 h-5 w-60 max-w-full rounded-sm" />
        <div className="mt-4 grid gap-6 md:grid-cols-2 md:px-1">
          {Array.from({ length: FIELD_COUNT }, (_, index) => (
            <div key={index}>
              <Skeleton className="h-5 w-28 rounded-sm" />
              <Skeleton className="mt-2 h-12 w-full" />
            </div>
          ))}
        </div>
        <Skeleton className="mt-11 h-4 w-64 max-w-full rounded-sm md:ml-1" />
      </div>
    </SkeletonGroup>
  );
}
