import { Skeleton, SkeletonGroup } from '@/components/ui/Skeleton';

const OPTION_COUNT = 4;

/** Stands in for QuestionFrame while the question loads: step line, progress, card, options, buttons. */
export function QuestionSkeleton() {
  return (
    <SkeletonGroup label="Loading question" className="px-6 pt-7 pb-8 md:px-8 md:pt-10">
      <div className="mx-auto max-w-180">
        <div className="flex items-center justify-between gap-4">
          <Skeleton tone="page" className="h-5 w-40 rounded-sm" />
          <Skeleton tone="page" className="h-4 w-16 rounded-sm" />
        </div>
        <Skeleton tone="page" className="mt-3 h-1.5 w-full rounded-full" />
        <div className="mt-5 rounded-lg border border-border bg-background px-4 py-6 md:px-12 md:py-10">
          <Skeleton className="h-8 w-36" />
          <Skeleton className="mt-4 h-8 w-11/12 md:h-10 md:w-3/4" />
          <Skeleton className="mt-3 h-5 w-2/3 rounded-sm" />
          <div className="mt-8 grid gap-4 md:grid-cols-2">
            {Array.from({ length: OPTION_COUNT }, (_, index) => (
              <div key={index} className="rounded-lg border border-border p-4 md:p-5">
                <Skeleton className="size-10" />
                <Skeleton className="mt-4 h-5 w-3/4 rounded-sm" />
                <Skeleton className="mt-2 h-4 w-1/2 rounded-sm" />
              </div>
            ))}
          </div>
          <div className="mt-8 flex flex-wrap items-center gap-3 border-t border-border pt-6 md:justify-between">
            <Skeleton className="h-12 w-28" />
            <Skeleton className="h-12 flex-1 md:w-44 md:flex-none" />
          </div>
        </div>
      </div>
    </SkeletonGroup>
  );
}
