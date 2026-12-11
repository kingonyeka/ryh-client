'use client';

import Link from 'next/link';

import { ButtonLink } from '@/components/ui/ButtonLink';
import {
  ArrowLeftIcon,
  ArrowRightIcon,
  ChartSquareIcon,
  CheckCircleIcon,
  CheckIcon,
} from '@/components/ui/icons';
import { Skeleton, SkeletonGroup } from '@/components/ui/Skeleton';

import { DONE } from '../content';
import { PROFILE_HREF, questionHref, REVIEW_HREF } from '../questions';

import { AssessmentLoader, type LoadedAssessment } from './AssessmentLoader';

const SECTION_COUNT = 3;

function DoneSkeleton() {
  return (
    <SkeletonGroup label="Loading" className="px-6 pt-6 pb-12 md:px-8 md:pt-18">
      <div className="mx-auto max-w-180 rounded-lg border border-border bg-background px-4 py-6 md:p-12">
        <Skeleton className="size-24 rounded-full md:mx-auto" />
        <Skeleton className="mt-8 h-8 w-4/5 md:mx-auto md:mt-11 md:h-12 md:w-3/4" />
        <Skeleton className="mt-3 h-5 w-full rounded-sm md:mx-auto md:w-2/3" />
        <Skeleton className="mt-2 h-5 w-3/5 rounded-sm md:mx-auto md:w-1/2" />
        <div className="mt-8 grid gap-4 md:grid-cols-3 md:gap-2">
          {Array.from({ length: SECTION_COUNT }, (_, index) => (
            <div key={index}>
              <Skeleton className="h-1.5 rounded-full" />
              <Skeleton className="mt-2 h-3 w-20 rounded-sm" />
              <Skeleton className="mt-2 h-5 w-32 rounded-sm" />
            </div>
          ))}
        </div>
        <div className="mt-8 flex items-center gap-5 rounded-lg bg-slate-100 p-4 md:p-6">
          <Skeleton className="size-14 shrink-0 bg-background" />
          <div className="flex-1">
            <Skeleton className="h-3 w-20 rounded-sm bg-background" />
            <Skeleton className="mt-2 h-5 w-3/5 rounded-sm bg-background" />
          </div>
        </div>
        <div className="mt-8 flex flex-wrap gap-3 border-t border-border pt-6 md:justify-between">
          <Skeleton className="h-12 w-32" />
          <Skeleton className="h-12 flex-1 md:w-48 md:flex-none" />
        </div>
      </div>
    </SkeletonGroup>
  );
}

function DoneCard({ questionList, assessment }: LoadedAssessment) {
  // Only the sections with online questions (the rest are asked on the call).
  const sections = questionList.sections.filter((section) =>
    questionList.questions.some((question) => question.section === section.key),
  );

  return (
    <div className="px-6 pt-6 pb-12 md:px-8 md:pt-18">
      <section
        aria-labelledby="assessment-done-title"
        className="mx-auto max-w-180 rounded-lg border border-border bg-background px-4 py-6 md:px-12 md:pt-14 md:pb-12"
      >
        {/* Placeholder until the designer exports the megaphone (plan.md open question 3). */}
        <span
          aria-hidden="true"
          className="flex size-24 items-center justify-center rounded-full bg-navy-100 text-heading md:mx-auto"
        >
          <CheckIcon strokeWidth={2} className="size-10" />
        </span>
        <h1
          id="assessment-done-title"
          className="mt-8 text-h1-mobile text-heading md:mt-11 md:text-center md:text-display"
        >
          {DONE.title(questionList.total)}
        </h1>
        <p className="mt-3 text-subheading font-normal text-muted md:mx-auto md:max-w-116 md:text-center">
          {DONE.lead}
        </p>

        <ol className="mt-8 grid gap-4 md:grid-cols-3 md:gap-2">
          {sections.map((section) => (
            <li key={section.key}>
              <span aria-hidden="true" className="block h-1.5 rounded-full bg-success-500" />
              <p className="mt-2 flex items-center gap-2 text-caption font-semibold text-success-800">
                <CheckCircleIcon className="size-4 text-success-500" />
                {DONE.done}
                <span className="sr-only">:</span>
              </p>
              <p className="mt-2 text-body-md text-foreground">{section.title}</p>
            </li>
          ))}
        </ol>

        <div className="mt-8 flex flex-col items-start gap-5 rounded-lg bg-slate-100 p-4 md:flex-row md:items-center md:p-6">
          <span className="flex size-14 shrink-0 items-center justify-center rounded-md bg-background text-heading">
            <ChartSquareIcon className="size-7" />
          </span>
          <div className="min-w-0 flex-1">
            <p className="text-eyebrow text-heading uppercase">{DONE.upNext}</p>
            <p className="mt-1 text-body-lg font-bold text-heading">{DONE.upNextTitle}</p>
          </div>
          <p className="inline-flex h-7 shrink-0 items-center rounded-md bg-background px-3 text-caption text-foreground">
            {DONE.upNextChip(assessment.progress.answered)}
          </p>
        </div>

        <div className="mt-8 flex flex-wrap items-center gap-3 border-t border-border pt-6 md:justify-between">
          <ButtonLink
            href={questionHref('emotional_eating')}
            variant="secondary"
            size="md"
            className="px-8"
          >
            <ArrowLeftIcon className="size-5" />
            Back
          </ButtonLink>
          <ButtonLink
            href={REVIEW_HREF}
            size="md"
            // Fills the row on phones; drops under Back when both don't fit.
            className="min-w-fit flex-1 px-8 md:flex-none"
          >
            {DONE.review}
            <ArrowRightIcon className="size-5" />
          </ButtonLink>
        </div>
      </section>

      <p className="mx-auto mt-6 max-w-180 md:text-center">
        <Link
          href={PROFILE_HREF}
          className="rounded-sm text-body-compact font-semibold text-heading hover:underline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-focus"
        >
          {DONE.skipReview}
        </Link>
      </p>
    </div>
  );
}

/** P2·08: all six questions answered; review them next, or go straight to booking. */
export function DoneScreen() {
  return (
    <AssessmentLoader skeleton={<DoneSkeleton />}>
      {(loaded) => <DoneCard {...loaded} />}
    </AssessmentLoader>
  );
}
