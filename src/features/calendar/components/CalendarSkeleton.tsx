import { Skeleton, SkeletonGroup } from '@/components/ui/Skeleton';

export const CALENDAR_GRID_CLASSES =
  'mt-6 grid items-start gap-6 lg:grid-cols-[minmax(0,1fr)_22.5rem]';
const ROWS = 5;

/** The month and the two side cards, while the dates load. */
export function CalendarSkeleton() {
  return (
    <SkeletonGroup label="Loading your calendar" className={CALENDAR_GRID_CLASSES}>
      <div className="rounded-lg border border-border bg-background p-4 md:p-6">
        <div className="flex items-center justify-between gap-4">
          <Skeleton className="h-9 w-48" />
          <Skeleton className="hidden h-9 w-44 md:block" />
        </div>
        <div className="mt-5 overflow-hidden rounded-lg border border-border">
          <div className="h-10 bg-surface" />
          {Array.from({ length: ROWS }, (_, index) => (
            <div
              key={index}
              className="flex h-14 items-start border-t border-border p-2 md:h-24 lg:h-28"
            >
              <Skeleton className="h-4 w-full rounded-sm" />
            </div>
          ))}
        </div>
      </div>
      <div className="flex flex-col gap-6">
        {['h-32', 'h-48'].map((height) => (
          <div key={height} className="rounded-lg border border-border bg-background p-5 md:p-6">
            <Skeleton className="h-6 w-40" />
            <Skeleton className={`mt-4 ${height}`} />
          </div>
        ))}
      </div>
    </SkeletonGroup>
  );
}
