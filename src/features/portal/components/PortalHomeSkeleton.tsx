import { Skeleton, SkeletonGroup } from '@/components/ui/Skeleton';

import { ASSESSMENT_STEPS } from '../constants';

const PRODUCT_CARD_COUNT = 2;

/** One Consultations / Courses card while it loads: icon and title, the empty box, price and button. */
function ProductCardSkeleton() {
  return (
    <div className="flex flex-col rounded-lg border border-border bg-background p-5 md:p-7">
      <div className="flex items-center gap-3">
        <Skeleton className="size-11 rounded-lg" />
        <Skeleton className="h-3 w-28 rounded-sm" />
      </div>
      <div className="mt-4 flex flex-col items-center rounded-lg bg-surface px-5 pt-5 pb-4">
        <Skeleton tone="page" className="h-6 w-3/5 rounded-sm" />
        <Skeleton tone="page" className="mt-3 h-4 w-11/12 rounded-sm" />
        <Skeleton tone="page" className="mt-2 h-4 w-2/3 rounded-sm" />
      </div>
      <div className="mt-4 flex flex-col gap-4 md:flex-row md:items-center md:justify-between">
        <Skeleton className="h-4 w-40 rounded-sm" />
        <Skeleton className="h-12 w-full md:w-48" />
      </div>
    </div>
  );
}

/** Home while the account and what's next load: the greeting, the navy card and two cards. */
export function PortalHomeSkeleton() {
  return (
    <SkeletonGroup label="Loading your account">
      <Skeleton tone="page" className="mt-3 h-9 w-72 max-w-full md:h-11" />
      <Skeleton tone="page" className="mt-3 h-5 w-full max-w-120 rounded-sm" />
      <div className="mt-6 flex flex-col gap-8 rounded-lg bg-brand-deep p-6 md:p-10 lg:flex-row lg:items-center lg:justify-between">
        <div className="flex-1 lg:max-w-156">
          <Skeleton tone="brand" className="h-8 w-32" />
          <Skeleton tone="brand" className="mt-5 h-8 w-11/12 md:h-10" />
          <Skeleton tone="brand" className="mt-5 h-5 w-full rounded-sm" />
          <Skeleton tone="brand" className="mt-2 h-5 w-3/4 rounded-sm" />
          <Skeleton tone="brand" className="mt-4 h-12 w-full md:w-60" />
        </div>
        <div className="flex flex-col gap-3 lg:w-105">
          {ASSESSMENT_STEPS.map((step) => (
            <div
              key={step.number}
              className="flex min-h-17 items-center gap-3 rounded-lg bg-brand px-4 py-3"
            >
              <Skeleton tone="brand" className="size-8 shrink-0 rounded-full" />
              <div className="flex-1">
                <Skeleton tone="brand" className="h-4 w-2/5 rounded-sm" />
                <Skeleton tone="brand" className="mt-2 h-3 w-4/5 rounded-sm" />
              </div>
            </div>
          ))}
        </div>
      </div>
      <div className="mt-7 grid gap-6 lg:grid-cols-2">
        {Array.from({ length: PRODUCT_CARD_COUNT }, (_, index) => (
          <ProductCardSkeleton key={index} />
        ))}
      </div>
    </SkeletonGroup>
  );
}
