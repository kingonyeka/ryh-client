import { Skeleton, SkeletonGroup, SkeletonText } from '@/components/ui/Skeleton';

const CARD_COUNT = 6;

/** A card in the grid: picture area, then its eyebrow, title, two lines and a button. */
function CardSkeleton() {
  return (
    <div className="flex flex-col overflow-hidden rounded-xl border border-border bg-background">
      <Skeleton className="h-50 rounded-none" />
      <div className="flex flex-col p-5">
        <Skeleton className="h-3 w-1/3 rounded-sm" />
        <Skeleton className="mt-2 h-5 w-3/4 rounded-sm" />
        <SkeletonText lines={2} className="mt-4" lineClassName="h-3" />
        <Skeleton className="mt-6 h-10 w-full" />
      </div>
    </div>
  );
}

/**
 * A website page on its way (the route group's loading.tsx). The header and footer stay real;
 * the page shows a hero (heading, intro, button) and a grid of cards.
 */
export function MarketingPageSkeleton() {
  return (
    <main className="flex-1 bg-surface">
      <SkeletonGroup
        label="Loading the page"
        className="mx-auto max-w-360 px-6 pt-10 pb-16 md:px-10 lg:px-20 lg:pt-14 lg:pb-24 3xl:max-w-400"
      >
        <div className="max-w-180">
          <Skeleton tone="page" className="h-8 w-11/12 md:h-12" />
          <Skeleton tone="page" className="mt-3 h-8 w-3/5 md:h-12" />
          <SkeletonText tone="page" lines={2} className="mt-7 max-w-160" lineClassName="h-5" />
          <Skeleton tone="page" className="mt-6 h-12 w-48" />
        </div>
        <div className="mt-12 grid gap-6 md:grid-cols-2 lg:grid-cols-3">
          {Array.from({ length: CARD_COUNT }, (_, index) => (
            <CardSkeleton key={index} />
          ))}
        </div>
      </SkeletonGroup>
    </main>
  );
}
