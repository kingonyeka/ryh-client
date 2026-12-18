import { Skeleton, SkeletonGroup } from '@/components/ui/Skeleton';

const MODULES = 4;

/** The course page while it loads: the player, the title, the outline and the side card. */
export function CourseSkeleton() {
  return (
    <SkeletonGroup
      label="Loading the course"
      className="mt-6 grid gap-8 lg:grid-cols-[minmax(0,1fr)_23.75rem] lg:items-start"
    >
      <div>
        <Skeleton tone="brand" className="aspect-video w-full" />
        <Skeleton tone="page" className="mt-8 h-4 w-32 rounded-sm" />
        <Skeleton tone="page" className="mt-3 h-11 w-4/5" />
        <Skeleton tone="page" className="mt-3 h-5 w-full rounded-sm" />
        <div className="mt-10 overflow-hidden rounded-lg border border-border bg-background">
          {Array.from({ length: MODULES }, (_, index) => (
            <div key={index} className="flex items-center gap-4 border-b border-border px-5 py-4">
              <Skeleton className="size-5" />
              <div className="flex-1">
                <Skeleton className="h-5 w-3/5" />
                <Skeleton className="mt-2 h-4 w-28 rounded-sm" />
              </div>
            </div>
          ))}
        </div>
      </div>
      <div className="rounded-lg border border-border bg-background p-7">
        <Skeleton className="h-7 w-44 rounded-full" />
        <Skeleton className="mt-5 h-12 w-36" />
        <Skeleton className="mt-4 h-5 w-full rounded-sm" />
        <Skeleton className="mt-5 h-14 w-full" />
        <Skeleton className="mt-4 h-14 w-full" />
      </div>
    </SkeletonGroup>
  );
}
