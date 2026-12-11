'use client';

import Image from 'next/image';
import { useId } from 'react';

import doctorImage from '@/assets/marketing/about/dr-dieter.jpg';
import { Button } from '@/components/ui/Button';
import { ButtonLink } from '@/components/ui/ButtonLink';
import { ArrowLeftIcon, ArrowRightIcon, CheckCircleIcon } from '@/components/ui/icons';
import { Skeleton, SkeletonGroup } from '@/components/ui/Skeleton';
import { useAccordion } from '@/hooks/useAccordion';

import { REVIEW } from '../content';
import { DONE_HREF, PROFILE_HREF } from '../questions';
import { buildReview } from '../review';

import { AssessmentLoader, type LoadedAssessment } from './AssessmentLoader';
import { ReviewSection } from './ReviewSection';

const SECTION_COUNT = 3;
// 800px of content as drawn; the side padding sits outside it.
const PAGE_CLASSES = 'mx-auto max-w-200 pt-8 pb-12 md:pt-10';
const GUTTER_CLASSES = 'px-6 md:px-8';

// Rows in each section card while the answers load.
const ROWS_PER_SECTION = 2;

function ReviewSkeleton() {
  return (
    <SkeletonGroup label="Loading your answers" className={GUTTER_CLASSES}>
      <div className={PAGE_CLASSES}>
        <Skeleton tone="page" className="h-10 w-3/4 md:h-12" />
        <Skeleton tone="page" className="mt-3 h-6 w-2/3 rounded-sm" />
        <Skeleton tone="page" className="mt-5 h-8 w-44" />
        <div className="mt-5 flex flex-col gap-3">
          {Array.from({ length: SECTION_COUNT }, (_, index) => (
            <div
              key={index}
              className="rounded-lg border border-border bg-background px-4 py-4 md:px-6"
            >
              <div className="flex items-center justify-between gap-4">
                <Skeleton className="h-6 w-40" />
                <Skeleton className="size-6 rounded-full" />
              </div>
              {index === 0 &&
                Array.from({ length: ROWS_PER_SECTION }, (_, row) => (
                  <div
                    key={row}
                    className="mt-3 flex items-center gap-4 border-t border-border pt-3"
                  >
                    <Skeleton className="h-4 w-32 rounded-sm" />
                    <Skeleton className="h-4 flex-1 rounded-sm" />
                    <Skeleton className="h-4 w-12 rounded-sm" />
                  </div>
                ))}
            </div>
          ))}
        </div>
      </div>
    </SkeletonGroup>
  );
}

function Review({ questionList, assessment }: LoadedAssessment) {
  const sections = buildReview(questionList, assessment);
  const firstSection = sections[0];
  // No reserved height here, so the list needs no ref.
  const { isOpen, toggle, buttonId, panelId } = useAccordion<HTMLDivElement>({
    defaultOpenIds: firstSection ? [firstSection.key] : [],
  });
  const nothingAnsweredId = useId();
  const { answered, total } = assessment.progress;
  const isNothingAnswered = answered === 0;

  return (
    <div className={GUTTER_CLASSES}>
      <div className={PAGE_CLASSES}>
        <div className="flex flex-wrap items-end justify-between gap-x-6 gap-y-3">
          <div className="min-w-0">
            <h1 className="text-h2 text-heading md:text-tagline">{REVIEW.title}</h1>
            <p className="mt-1 text-body-lg text-muted">{REVIEW.lead}</p>
          </div>
          <p className="inline-flex h-8 shrink-0 items-center gap-2 rounded-md bg-success-50 px-3 text-body-compact font-semibold text-success-800">
            <CheckCircleIcon className="size-4 text-success-500" />
            {REVIEW.answered(answered, total)}
          </p>
        </div>

        <div className="mt-5 flex flex-col gap-3">
          {sections.map((section) => (
            <ReviewSection
              key={section.key}
              section={section}
              isOpen={isOpen(section.key)}
              onToggle={() => toggle(section.key)}
              buttonId={buttonId(section.key)}
              panelId={panelId(section.key)}
            />
          ))}
        </div>

        <div className="mt-6 flex flex-col items-start gap-4 md:flex-row md:items-center md:justify-between">
          <ButtonLink href={DONE_HREF} variant="secondary" size="md" className="px-8">
            <ArrowLeftIcon className="size-5" />
            Back
          </ButtonLink>
          <div className="flex w-full flex-col gap-4 md:w-auto md:flex-row md:items-center">
            <p className="flex items-center gap-3 text-body-compact text-muted">
              <Image
                src={doctorImage}
                alt=""
                placeholder="blur"
                sizes="2rem"
                className="size-8 shrink-0 rounded-full object-cover object-top"
              />
              {isNothingAnswered ? (
                <span id={nothingAnsweredId}>{REVIEW.nothingAnswered}</span>
              ) : (
                REVIEW.drDieter
              )}
            </p>
            {isNothingAnswered ? (
              // Nothing to score yet: the API would answer `nothing_answered` (not designed).
              <Button
                size="md"
                disabled
                aria-describedby={nothingAnsweredId}
                className="w-full px-8 md:w-auto"
              >
                {REVIEW.submit}
                <ArrowRightIcon className="size-5" />
              </Button>
            ) : (
              <ButtonLink href={PROFILE_HREF} size="md" className="w-full px-8 md:w-auto">
                {REVIEW.submit}
                <ArrowRightIcon className="size-5" />
              </ButtonLink>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}

/** P2·09: every answer by section, each with Edit; Submit opens the profile, which scores them. */
export function ReviewScreen() {
  return (
    <AssessmentLoader skeleton={<ReviewSkeleton />}>
      {(loaded) => <Review {...loaded} />}
    </AssessmentLoader>
  );
}
