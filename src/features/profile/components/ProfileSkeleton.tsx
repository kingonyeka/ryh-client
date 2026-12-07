import { Skeleton } from '@/components/ui/Skeleton';

/** Profile & settings while the account loads: the summary card and a few fields. */
export function ProfileSkeleton() {
  return (
    <div role="status" aria-label="Loading your account" className="flex flex-col gap-6">
      <div className="flex items-center gap-4 rounded-lg border border-border bg-background p-6">
        <Skeleton className="size-16 rounded-full" />
        <div className="flex flex-1 flex-col gap-2">
          <Skeleton className="h-5 w-48" />
          <Skeleton className="h-4 w-64 max-w-full" />
        </div>
      </div>
      <div className="flex flex-col gap-5 rounded-lg border border-border bg-background p-6">
        {Array.from({ length: 3 }, (_, index) => (
          <div key={index} className="flex flex-col gap-2">
            <Skeleton className="h-4 w-32" />
            <Skeleton className="h-12 w-full" />
          </div>
        ))}
      </div>
    </div>
  );
}
