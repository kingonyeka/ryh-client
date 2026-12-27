import type { ReactNode } from 'react';

import { Skeleton, SkeletonGroup } from '@/components/ui/Skeleton';

import { ChooseBack } from './ChooseBack';

export const ASSESSMENT_HREF = '/assessment';
const SKELETON_CARDS = 2;

/** Where each part of Choose sits: the side card starts level with the back link (BK·01). */
export const CHOOSE_AREAS = {
  intro: 'lg:col-start-1 lg:row-start-1',
  options: 'mt-6 min-w-0 lg:col-start-1 lg:row-start-2',
  aside:
    'mt-8 lg:sticky lg:top-24 lg:col-start-2 lg:row-span-2 lg:row-start-1 lg:mt-0 lg:self-start',
} as const;

/** The consultation cards while they load. */
export function OptionsSkeleton() {
  return (
    <SkeletonGroup label="Loading the consultations" className="flex flex-col gap-5">
      {Array.from({ length: SKELETON_CARDS }, (_, index) => (
        <div key={index} className="flex gap-4 rounded-lg border border-border bg-background p-6">
          <Skeleton className="size-6 shrink-0 rounded-full" />
          <Skeleton className="hidden size-11 shrink-0 sm:block" />
          <div className="flex-1">
            <Skeleton className="h-6 w-1/2" />
            <div className="mt-2 flex gap-2">
              <Skeleton className="h-6 w-16 rounded-sm" />
              <Skeleton className="h-6 w-20 rounded-sm" />
              <Skeleton className="h-6 w-24 rounded-sm" />
            </div>
            <Skeleton className="mt-3 h-4 w-full rounded-sm" />
            <Skeleton className="mt-2 h-4 w-3/5 rounded-sm" />
          </div>
          <Skeleton className="h-9 w-16 shrink-0" />
        </div>
      ))}
    </SkeletonGroup>
  );
}

/** The side card while the consultations load. */
export function SelectionSkeleton() {
  return (
    <SkeletonGroup
      label="Loading your selection"
      className="rounded-lg border border-border bg-background p-6"
    >
      <Skeleton className="h-4 w-28 rounded-sm" />
      <Skeleton className="mt-3 h-8 w-3/4" />
      <Skeleton className="mt-4 h-5 w-full rounded-sm" />
      <Skeleton className="mt-6 h-5 w-full rounded-sm" />
      <Skeleton className="mt-6 h-24 w-full" />
      <Skeleton className="mt-6 h-12 w-full" />
    </SkeletonGroup>
  );
}

/**
 * /book's frame: the back link, heading and lead come from the server and stay the same element
 * while the options load in the browser (`?option=`). PageSpeed times the main text when it is
 * painted, so swapping it for a new copy after the scripts ran made the page look slow.
 */
export function ChooseFrame({ children }: { children: ReactNode }) {
  return (
    <div className="px-6 pt-8 pb-32 md:px-8 md:pt-10 lg:pb-16">
      <div className="mx-auto grid max-w-280 lg:grid-cols-[minmax(0,1fr)_23.75rem] lg:gap-x-10">
        <div className={CHOOSE_AREAS.intro}>
          <ChooseBack />
          <h1 className="mt-8 text-h2 text-heading md:text-tagline">Choose a consultation</h1>
          <p className="mt-4 text-body-lg text-muted">
            Pick the type of call first. The price you see here is the price you pay at checkout.
          </p>
        </div>
        {children}
      </div>
    </div>
  );
}

/** The options while the browser reads `?option=`. */
export function ChooseOptionsFallback() {
  return (
    <>
      <div className={CHOOSE_AREAS.options}>
        <OptionsSkeleton />
      </div>
      <div className={CHOOSE_AREAS.aside}>
        <SelectionSkeleton />
      </div>
    </>
  );
}
