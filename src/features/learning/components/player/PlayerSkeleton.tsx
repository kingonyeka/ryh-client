import { Skeleton, SkeletonGroup } from '@/components/ui/Skeleton';

const TABS = 4;
const MODULES = 5;

/** The player while the lesson loads: the video, its title, the tabs and the outline. */
export function PlayerSkeleton() {
  return (
    <SkeletonGroup
      label="Loading the lesson"
      className="grid gap-8 lg:grid-cols-[minmax(0,1fr)_24rem] lg:items-start"
    >
      <div>
        <Skeleton tone="brand" className="aspect-video w-full" />
        <Skeleton tone="page" className="mt-6 h-4 w-44 rounded-sm" />
        <Skeleton tone="page" className="mt-3 h-10 w-3/4" />
        <div className="mt-6 flex gap-2">
          {Array.from({ length: TABS }, (_, index) => (
            <Skeleton key={index} tone="page" className="h-10 w-28" />
          ))}
        </div>
        <Skeleton className="mt-6 h-32 w-full" />
      </div>
      <div>
        <Skeleton tone="brand" className="h-26 w-full" />
        <Skeleton tone="page" className="mt-6 h-8 w-48" />
        <div className="mt-4 overflow-hidden rounded-lg border border-border bg-background">
          {Array.from({ length: MODULES }, (_, index) => (
            <div key={index} className="flex items-center gap-3 border-b border-border p-4">
              <Skeleton className="size-6 rounded-full" />
              <Skeleton className="h-5 flex-1" />
            </div>
          ))}
        </div>
      </div>
    </SkeletonGroup>
  );
}
