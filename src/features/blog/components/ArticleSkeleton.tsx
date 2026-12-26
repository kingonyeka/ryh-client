import { Skeleton, SkeletonGroup, SkeletonText } from '@/components/ui/Skeleton';

import { ARTICLE } from '../content';

import { ARTICLE_COLUMNS } from './ArticlePage';

const OUTLINE_ITEMS = 5;

/** A post on its way: breadcrumb, title, byline, cover, then the outline and the text. */
export function ArticleSkeleton() {
  return (
    <main className="flex-1 bg-background">
      <SkeletonGroup
        label={ARTICLE.loading}
        className="mx-auto max-w-300 px-6 pt-8 pb-16 md:px-10 lg:box-content lg:px-page lg:pt-12 lg:pb-18"
      >
        <div className="flex flex-col items-center">
          <Skeleton className="h-4 w-32 rounded-sm" />
          <Skeleton className="mt-5 h-10 w-11/12 max-w-200 md:h-14 lg:h-20" />
          <Skeleton className="mt-3 h-10 w-1/2 max-w-120 md:h-14 lg:h-20" />
          <Skeleton className="mt-5 h-5 w-4/5 max-w-160 rounded-sm" />
          <div className="mt-5 flex items-center gap-3">
            <Skeleton className="size-10 rounded-full" />
            <SkeletonText lines={2} className="w-36" lineClassName="h-3" />
          </div>
        </div>
        <Skeleton className="mt-8 aspect-3/2 rounded-sm md:aspect-30/13" />
        <div className={`mt-10 grid gap-10 lg:mt-14 ${ARTICLE_COLUMNS}`}>
          <div className="hidden flex-col gap-3 lg:flex">
            <Skeleton className="h-3 w-24 rounded-sm" />
            {Array.from({ length: OUTLINE_ITEMS }, (_, index) => (
              <Skeleton key={index} className="h-4 w-4/5 rounded-sm" />
            ))}
          </div>
          <div className="mx-auto w-full max-w-156 lg:max-w-none">
            <Skeleton className="h-36 rounded-sm" />
            <Skeleton className="mt-8 h-10 w-3/4" />
            <SkeletonText lines={4} className="mt-6" lineClassName="h-5" />
            <Skeleton className="mt-8 h-10 w-2/3" />
            <SkeletonText lines={3} className="mt-6" lineClassName="h-5" />
          </div>
          <div className="hidden lg:block">
            <Skeleton className="h-3 w-12 rounded-sm" />
            <div className="mt-3 flex gap-2">
              <Skeleton className="size-10 rounded-sm" />
              <Skeleton className="size-10 rounded-sm" />
              <Skeleton className="size-10 rounded-sm" />
            </div>
          </div>
        </div>
      </SkeletonGroup>
    </main>
  );
}
