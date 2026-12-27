import { Skeleton, SkeletonGroup } from '@/components/ui/Skeleton';

const MODULES = 4;
const POINTS = 4;

/** The course page while it loads: the picture, the title, the outline and the side card. */
export function CourseSkeleton() {
  return (
    <SkeletonGroup
      label="Loading the course"
      className="mt-8 grid gap-8 lg:grid-cols-[minmax(0,1fr)_25rem] lg:items-start lg:gap-x-10"
    >
      <div className="min-w-0">
        <Skeleton tone="brand" className="aspect-video w-full" />
        <div className="mt-8 flex gap-3">
          <Skeleton tone="page" className="h-7 w-24 rounded-sm" />
          <Skeleton tone="page" className="h-7 w-44 rounded-sm" />
        </div>
        <Skeleton tone="page" className="mt-4 h-11 w-3/5" />
        <Skeleton tone="page" className="mt-4 h-6 w-full rounded-sm" />
        <Skeleton tone="page" className="mt-3 h-5 w-80 max-w-full rounded-sm" />
        <div className="mt-8 rounded-lg border border-border bg-background p-6">
          <Skeleton className="h-8 w-48" />
          <div className="mt-4 grid gap-4 md:grid-cols-2">
            {Array.from({ length: POINTS }, (_, index) => (
              <Skeleton key={index} className="h-5 w-4/5 rounded-sm" />
            ))}
          </div>
        </div>
        <div className="mt-8 overflow-hidden rounded-lg border border-border bg-background">
          <div className="px-6 py-6">
            <Skeleton className="h-8 w-56" />
          </div>
          {Array.from({ length: MODULES }, (_, index) => (
            <div key={index} className="border-t border-border bg-surface px-6 py-4">
              <Skeleton className="h-6 w-3/5 rounded-sm bg-background" />
            </div>
          ))}
        </div>
      </div>
      <div className="rounded-lg border border-border bg-background p-6">
        <Skeleton className="h-12 w-40" />
        <Skeleton className="mt-6 h-5 w-44 rounded-sm" />
        <Skeleton className="mt-4 h-18 w-full" />
        <Skeleton className="mt-4 h-18 w-full" />
        <Skeleton className="mt-4 h-12 w-full" />
      </div>
    </SkeletonGroup>
  );
}
