import Link from 'next/link';
import type { ReactNode } from 'react';

import { ArrowLeftIcon } from '@/components/ui/icons';
import { Skeleton, SkeletonGroup } from '@/components/ui/Skeleton';

export const ASSESSMENT_HREF = '/assessment';
const SKELETON_CARDS = 3;

/** The back link, heading and lead; with `isConsultationsOnly`, for "Book a consultation". */
function ChooseIntro({ isConsultationsOnly }: { isConsultationsOnly: boolean }) {
  return (
    <>
      <Link
        href={ASSESSMENT_HREF}
        className="inline-flex items-center gap-2 rounded-sm text-body-compact font-semibold text-heading hover:underline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-focus"
      >
        <ArrowLeftIcon className="size-5" />
        Back to assessment
      </Link>
      <h1 className="mt-3 text-h2 text-heading md:text-tagline">
        {isConsultationsOnly ? 'Choose your consultation' : 'How would you like to start?'}
      </h1>
      <p className="mt-2 text-body-lg text-muted">
        {isConsultationsOnly
          ? 'A 1-to-1 video call with Dr. Dieter. Pick the one that fits, then a time.'
          : 'Book a consultation with Dr. Dieter, join the live program or start a course. No assessment needed.'}
      </p>
    </>
  );
}

/** The option cards while they load. */
export function OptionsSkeleton() {
  return (
    <SkeletonGroup label="Loading the options" className="flex flex-col gap-3">
      <Skeleton tone="page" className="h-4 w-56 rounded-sm" />
      {Array.from({ length: SKELETON_CARDS }, (_, index) => (
        <div
          key={index}
          className="flex gap-4 rounded-lg border border-border bg-background p-5 md:px-6"
        >
          <Skeleton className="size-6 shrink-0 rounded-full md:mt-3" />
          <Skeleton className="hidden size-12 shrink-0 sm:block" />
          <div className="flex-1">
            <Skeleton className="h-6 w-1/2" />
            <div className="mt-2 flex gap-2">
              <Skeleton className="h-6 w-20 rounded-full" />
              <Skeleton className="h-6 w-24 rounded-full" />
            </div>
            <Skeleton className="mt-3 h-4 w-full rounded-sm" />
            <Skeleton className="mt-2 h-4 w-3/5 rounded-sm" />
          </div>
        </div>
      ))}
    </SkeletonGroup>
  );
}

/**
 * /book's frame: the back link, heading and lead come from the server and stay the same element
 * while the options load in the browser (`?option=`). PageSpeed times the main text when it is
 * painted, so swapping it for a new copy after the scripts ran made the page look slow.
 */
export function ChooseFrame({
  isConsultationsOnly = false,
  children,
}: {
  isConsultationsOnly?: boolean;
  children: ReactNode;
}) {
  return (
    <div className="px-6 pt-8 pb-32 md:px-8 md:pt-10 lg:pb-16">
      <div className="mx-auto max-w-280">
        <ChooseIntro isConsultationsOnly={isConsultationsOnly} />
        {children}
      </div>
    </div>
  );
}

/** The options while the browser reads `?option=`. */
export function ChooseOptionsFallback() {
  return (
    <div className="mt-8 lg:max-w-180">
      <OptionsSkeleton />
    </div>
  );
}
