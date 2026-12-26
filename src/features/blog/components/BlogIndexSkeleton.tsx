import { Skeleton, SkeletonGroup, SkeletonText } from '@/components/ui/Skeleton';

import { BLOG_INDEX } from '../content';

import { BlogHero } from './BlogHero';

const CHIP_WIDTHS = ['w-26', 'w-30', 'w-20', 'w-28', 'w-32', 'w-28'] as const;
const CARD_COUNT = 6;

/** A post card: cover, topic line, two-line title, byline. */
export function PostCardSkeleton({ tone }: { tone?: 'page' }) {
  return (
    <div>
      <Skeleton tone={tone} className="aspect-27/20 rounded-sm" />
      <Skeleton tone={tone} className="mt-5 h-4 w-1/3 rounded-sm" />
      <SkeletonText tone={tone} lines={2} className="mt-3" lineClassName="h-6" />
      <Skeleton tone={tone} className="mt-3 h-4 w-1/2 rounded-sm" />
    </div>
  );
}

/**
 * BL4·01 on its way: the hero is real (it's the same for everyone), then the topics, the top band
 * and the grid in their shapes.
 */
export function BlogIndexSkeleton() {
  return (
    <main className="flex-1">
      <div className="bg-surface px-6 pt-12 pb-16 md:px-10 lg:px-page lg:pt-20 lg:pb-18">
        <BlogHero />
        <SkeletonGroup label={BLOG_INDEX.loading}>
          <div className="mt-8 flex justify-center gap-2 overflow-hidden">
            {CHIP_WIDTHS.map((width, index) => (
              <Skeleton key={index} tone="page" className={`h-10 shrink-0 rounded-full ${width}`} />
            ))}
          </div>
          <div className="mt-12 grid gap-10 lg:grid-cols-[minmax(0,1fr)_minmax(0,26.5rem)] lg:gap-6">
            <div>
              <Skeleton tone="page" className="aspect-video rounded-sm" />
              <Skeleton tone="page" className="mt-5 h-4 w-40 rounded-sm" />
              <Skeleton tone="page" className="mt-3 h-9 w-4/5 rounded-sm" />
              <SkeletonText tone="page" lines={2} className="mt-3" lineClassName="h-5" />
            </div>
            <div className="hidden gap-6 lg:grid lg:content-start">
              <PostCardSkeleton tone="page" />
              <PostCardSkeleton tone="page" />
            </div>
          </div>
        </SkeletonGroup>
      </div>
      <div
        aria-hidden="true"
        className="bg-background px-6 pt-12 pb-16 md:px-10 lg:px-page lg:pt-16 lg:pb-24"
      >
        <Skeleton className="h-10 w-64" />
        <div className="mt-10 grid gap-x-8 gap-y-10 md:grid-cols-2 lg:grid-cols-3">
          {Array.from({ length: CARD_COUNT }, (_, index) => (
            <PostCardSkeleton key={index} />
          ))}
        </div>
      </div>
    </main>
  );
}
