import { Skeleton } from '@/components/ui/Skeleton';

/** D·00 while the account loads: the intro line, the assessment card and the two product cards. */
export function PortalHomeSkeleton() {
  return (
    <div role="status" aria-label="Loading your account">
      <Skeleton className="mt-3 h-5 w-full max-w-120" />
      <Skeleton className="mt-7 h-56 w-full rounded-2xl" />
      <div className="mt-7 grid gap-6 lg:grid-cols-2">
        <Skeleton className="h-64 rounded-2xl" />
        <Skeleton className="h-64 rounded-2xl" />
      </div>
    </div>
  );
}
