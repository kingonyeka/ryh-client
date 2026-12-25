import Link from 'next/link';
import type { ReactNode } from 'react';

import doctorImage from '@/assets/marketing/about/dr-dieter.jpg';
import { ButtonLink } from '@/components/ui/ButtonLink';
import { ContentImage } from '@/components/ui/ContentImage';
import {
  ArrowLeftIcon,
  ArrowRightIcon,
  CheckCircleIcon,
  ClockIcon,
  DocumentIcon,
  ShieldIcon,
} from '@/components/ui/icons';

import { BACK_TO_OPTIONS, logInFirstHref, SAFETY_CHECK, safetyStepHref } from '../content';
import { SEX_STEP } from '../safety-steps';

const TILE_CLASSES = 'flex size-12 shrink-0 items-center justify-center rounded-lg';

const MEDIA: Record<(typeof SAFETY_CHECK.points)[number]['id'], ReactNode> = {
  questions: (
    <span className={`${TILE_CLASSES} bg-orange-100 text-orange-600`}>
      <DocumentIcon />
    </span>
  ),
  privacy: (
    <span className={`${TILE_CLASSES} bg-slate-200 text-heading`}>
      <ShieldIcon />
    </span>
  ),
  doctor: (
    <span className="relative size-12 shrink-0 overflow-hidden rounded-full">
      <ContentImage
        src={doctorImage}
        alt=""
        fill
        sizes="3rem"
        className="object-cover object-top"
      />
    </span>
  ),
};

type SafetyIntroProps = {
  isGuest: boolean;
  /** The page that opened the check (`?from=`): Back returns there, else to Choose. */
  from: string | null;
};

/** SC2·01: what the check covers, before it starts. */
export function SafetyIntro({ isGuest, from }: SafetyIntroProps) {
  return (
    <div className="px-6 pt-6 pb-12 md:px-8 md:pt-16 md:pb-16">
      <section
        aria-labelledby="safety-title"
        className="mx-auto max-w-180 rounded-lg border border-border bg-background p-5 md:p-12"
      >
        <p className="inline-flex h-8 items-center gap-2 rounded-md bg-accent-subtle px-3 text-body-compact font-medium text-orange-700">
          <ClockIcon className="size-4" />
          {SAFETY_CHECK.badge}
        </p>
        <h1 id="safety-title" className="mt-4 text-h2 text-heading md:text-tagline">
          {SAFETY_CHECK.title}
        </h1>
        <p className="mt-4 text-subheading font-normal text-muted">{SAFETY_CHECK.lead}</p>
        <ul className="mt-10 divide-y divide-border border-b border-border">
          {SAFETY_CHECK.points.map(({ id, title, detail }) => (
            <li key={id} className="flex items-center gap-5 py-5 first:pt-0">
              {MEDIA[id]}
              <div>
                <p className="text-body-md font-bold text-heading">{title}</p>
                <p className="text-body-compact text-muted">{detail}</p>
              </div>
            </li>
          ))}
        </ul>
        <div className="mt-6 flex flex-col-reverse gap-3 md:flex-row md:justify-between">
          <ButtonLink href={from ?? BACK_TO_OPTIONS} variant="secondary" size="md" className="px-8">
            <ArrowLeftIcon className="size-5" />
            Back
          </ButtonLink>
          <ButtonLink href={safetyStepHref(SEX_STEP, from)} size="md" className="px-8">
            {SAFETY_CHECK.start}
            <ArrowRightIcon className="size-5" />
          </ButtonLink>
        </div>
      </section>
      {isGuest && (
        <p className="mx-auto mt-5 flex max-w-180 items-center justify-center gap-2 text-body-sm text-muted">
          <CheckCircleIcon className="size-4 text-success-500" />
          <span>
            Already have an account?{' '}
            <Link
              href={logInFirstHref(from)}
              className="rounded-sm font-semibold text-heading hover:underline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-focus"
            >
              Log in{' '}
              <span aria-hidden="true" className="ml-1">
                →
              </span>
            </Link>
          </span>
        </p>
      )}
    </div>
  );
}
