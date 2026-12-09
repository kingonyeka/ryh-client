import Image from 'next/image';
import Link from 'next/link';
import type { ReactNode } from 'react';

import doctorImage from '@/assets/marketing/about/dr-dieter.jpg';
import { ComingSoonButton } from '@/components/ui/ComingSoonButton';
import { HistoryBackButton } from '@/components/ui/HistoryBackButton';
import {
  ArrowRightIcon,
  CheckCircleIcon,
  ClockIcon,
  DocumentIcon,
  ShieldIcon,
} from '@/components/ui/icons';
import { BOOK_HREF } from '@/features/checkout';
import { cn } from '@/lib/utils';

import { INTRO, INTRO_POINTS, type IntroPointId } from '../content';

const TILE_CLASSES = 'flex size-12 shrink-0 items-center justify-center rounded-lg';

// The tile or photo beside each point (P2·01).
const POINT_MEDIA: Record<IntroPointId, ReactNode> = {
  questions: (
    <span className={cn(TILE_CLASSES, 'bg-orange-100 text-orange-600')}>
      <DocumentIcon />
    </span>
  ),
  privacy: (
    <span className={cn(TILE_CLASSES, 'bg-slate-200 text-heading')}>
      <ShieldIcon />
    </span>
  ),
  doctor: (
    <Image
      src={doctorImage}
      alt=""
      placeholder="blur"
      sizes="3rem"
      className="size-12 shrink-0 rounded-full object-cover object-top"
    />
  ),
};

/** P2·01: what the assessment involves, before it starts. */
export function AssessmentIntro() {
  return (
    <div className="px-6 pt-6 pb-12 md:px-8 md:pt-16 md:pb-16">
      <section
        aria-labelledby="assessment-intro-title"
        className="mx-auto max-w-180 rounded-lg border border-border bg-background p-5 md:p-12"
      >
        <p className="inline-flex h-8 items-center gap-2 rounded-md bg-accent-subtle px-3 text-body-compact font-medium text-orange-700">
          <ClockIcon className="size-4" />
          {INTRO.badge}
        </p>
        <h1 id="assessment-intro-title" className="mt-4 text-h2 text-heading md:text-tagline">
          {INTRO.title}
        </h1>
        <p className="mt-4 text-subheading font-normal text-muted">{INTRO.lead}</p>

        <ul className="mt-12 divide-y divide-border">
          {INTRO_POINTS.map((point) => (
            <li key={point.id} className="flex items-center gap-5 py-5 first:pt-0">
              {POINT_MEDIA[point.id]}
              <div>
                <p className="text-body-md font-bold text-heading">{point.title}</p>
                <p className="text-body-compact text-muted">{point.description}</p>
              </div>
            </li>
          ))}
        </ul>

        <div className="mt-3 flex flex-col items-start gap-3 border-t border-border pt-6 md:flex-row md:items-center md:justify-between">
          <HistoryBackButton fallbackHref="/" size="md" className="px-8" />
          {/* Creating the assessment is wired in slice 2 (references/assessment/plan.md). */}
          <ComingSoonButton className="w-full px-8 md:w-auto">
            {INTRO.start}
            <ArrowRightIcon className="size-5" />
          </ComingSoonButton>
        </div>
      </section>

      <p className="mx-auto mt-10 flex max-w-180 items-center gap-2 text-body-sm text-muted md:mt-5 md:justify-center">
        <CheckCircleIcon className="size-4 text-success-500" />
        <span>
          {INTRO.skipPrompt}{' '}
          <Link
            href={BOOK_HREF}
            className="rounded-sm whitespace-nowrap hover:text-heading hover:underline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-focus"
          >
            {INTRO.skipLink} <span aria-hidden="true">→</span>
          </Link>
        </span>
      </p>
    </div>
  );
}
