import { Skeleton } from '@/components/ui/Skeleton';

import { PortalHomeSkeleton } from './PortalHomeSkeleton';

/**
 * A portal page on its way (the route group's loading.tsx). The header and tabs stay real; the
 * page area shows the usual shape: date, heading, then the cards.
 */
export function PortalPageSkeleton() {
  return (
    <main className="flex-1 px-6 pt-8 pb-10 md:px-8 lg:px-20 lg:pt-10">
      <div className="mx-auto w-full max-w-7xl">
        {/* Announced by the cards' group below. */}
        <div className="motion-safe:animate-skeleton-in">
          <Skeleton tone="page" className="h-5 w-40 rounded-sm" />
          <Skeleton tone="page" className="mt-2 h-8 w-64 max-w-full md:h-10 md:w-80" />
        </div>
        <PortalHomeSkeleton />
      </div>
    </main>
  );
}
