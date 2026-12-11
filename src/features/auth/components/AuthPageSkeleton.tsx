import { Logo } from '@/components/ui/Logo';
import { Skeleton, SkeletonGroup, SkeletonText } from '@/components/ui/Skeleton';

const FIELD_COUNT = 2;

/**
 * Log-in or sign-up on its way (the auth group's loading.tsx), in AuthFrame's shape: navy header
 * below 1200px, the brand panel from 1200px, and the card with its fields and button.
 */
export function AuthPageSkeleton() {
  return (
    <div className="flex min-h-screen flex-col bg-surface lg:h-dvh lg:min-h-0 lg:flex-row lg:overflow-hidden">
      <header className="flex h-18 shrink-0 items-center bg-brand px-6 md:px-8 lg:hidden">
        <Logo className="h-8" />
      </header>
      <aside className="hidden w-130 shrink-0 flex-col bg-brand-deep px-14 pt-11 pb-20 lg:flex">
        <Logo />
        <Skeleton tone="brand" className="mt-23 h-3 w-32 rounded-sm" />
        <Skeleton tone="brand" className="mt-5 h-10 w-4/5" />
        <SkeletonText tone="brand" lines={3} className="mt-12 max-w-90" lineClassName="h-5" />
      </aside>
      <div className="flex flex-1 flex-col px-6 pt-6 pb-10 md:px-8 md:pt-12 lg:px-12">
        <SkeletonGroup label="Loading" className="mx-auto w-full max-w-140 lg:mt-26">
          <Skeleton tone="page" className="h-3 w-40 rounded-sm" />
          <div className="mt-6 rounded-lg border border-border bg-background px-5 py-6 md:p-12">
            <Skeleton className="h-8 w-3/5 md:h-10" />
            <Skeleton className="mt-4 h-4 w-4/5 rounded-sm" />
            {Array.from({ length: FIELD_COUNT }, (_, index) => (
              <div key={index} className="mt-6">
                <Skeleton className="h-4 w-24 rounded-sm" />
                <Skeleton className="mt-2 h-12 w-full" />
              </div>
            ))}
            <Skeleton className="mt-8 h-12 w-full" />
          </div>
        </SkeletonGroup>
      </div>
    </div>
  );
}
