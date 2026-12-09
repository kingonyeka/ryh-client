import { Skeleton } from '@/components/ui/Skeleton';

const OPTION_COUNT = 4;

/** Stands in for the question card while it loads (not designed). */
export function QuestionSkeleton() {
  return (
    <div role="status" aria-label="Loading question" className="px-6 pt-7 pb-8 md:px-8 md:pt-10">
      <div className="mx-auto max-w-180">
        <Skeleton className="h-5 w-56 bg-slate-200" />
        <Skeleton className="mt-4 h-1.5 w-full bg-slate-200" />
        <div className="mt-5 rounded-lg border border-border bg-background px-4 py-6 md:px-12 md:py-10">
          <Skeleton className="h-8 w-36" />
          <Skeleton className="mt-4 h-10 w-3/4" />
          <Skeleton className="mt-3 h-5 w-2/3" />
          <div className="mt-8 grid gap-4 md:grid-cols-2">
            {Array.from({ length: OPTION_COUNT }, (_, index) => (
              <Skeleton key={index} className="h-40" />
            ))}
          </div>
        </div>
      </div>
    </div>
  );
}
