'use client';

import type { ReactNode } from 'react';

import partyImage from '@/assets/marketing/party-cone.png';
import { ButtonLink } from '@/components/ui/ButtonLink';
import { ContentImage } from '@/components/ui/ContentImage';
import {
  ArrowLeftIcon,
  ArrowRightIcon,
  CalendarIcon,
  CheckCircleIcon,
} from '@/components/ui/icons';

import { withFrom } from '@/lib/next-path';

import { ENROLL_ROUTES, SAFETY_CHECK, safetyStepHref, signUpFirstHref } from '../content';
import { joinCohortLabel, nextOpenCohort, placesLeftLabel } from '../cohorts';
import { formatShortStartDate } from '../format';
import { useCohorts } from '../hooks/useEnrollment';
import { SEX_STEP } from '../safety-steps';

type ResultCardProps = {
  picture: ReactNode;
  title: string;
  body: string;
  /** What's next: an icon, a line or two, and a chip. */
  next: { icon: ReactNode; eyebrow: string; title: string; detail?: string; chip?: string };
  backHref: string;
  /** "Change my answers" starts the check again from here. */
  changeHref: string;
  action: { label: string; href: string };
  children?: ReactNode;
};

function ResultCard({
  picture,
  title,
  body,
  next,
  backHref,
  changeHref,
  action,
  children,
}: ResultCardProps) {
  return (
    <div className="px-6 pt-6 pb-12 md:px-8 md:pt-18 md:pb-16">
      <section
        aria-labelledby="safety-result"
        className="mx-auto max-w-180 rounded-lg border border-border bg-background p-5 md:p-12"
      >
        <div className="flex flex-col items-center text-center">
          {picture}
          <h1 id="safety-result" className="mt-8 text-h2 text-heading md:text-tagline">
            {title}
          </h1>
          <p className="mt-3 max-w-90 text-body-lg text-muted md:text-subheading md:font-normal">
            {body}
          </p>
        </div>
        {children}
        <div className="mt-8 flex flex-wrap items-center gap-x-5 gap-y-3 rounded-md bg-slate-100 p-5">
          <span className="flex size-14 shrink-0 items-center justify-center rounded-md bg-background text-heading">
            {next.icon}
          </span>
          <div className="min-w-0 flex-1 basis-44">
            <p className="text-caption font-semibold text-foreground uppercase">{next.eyebrow}</p>
            <p className="text-body-lg font-bold text-heading">{next.title}</p>
            {next.detail && <p className="text-body-sm text-foreground">{next.detail}</p>}
          </div>
          {next.chip && (
            <p className="rounded-md bg-background px-3 py-1.5 text-body-sm font-semibold whitespace-nowrap text-heading">
              {next.chip}
            </p>
          )}
        </div>
        <div className="mt-8 flex flex-col-reverse gap-3 border-t border-border pt-6 md:flex-row md:justify-between">
          <ButtonLink href={backHref} variant="secondary" size="md" className="px-8">
            <ArrowLeftIcon className="size-5" />
            Back
          </ButtonLink>
          <ButtonLink href={action.href} size="md" className="px-4 whitespace-nowrap md:px-8">
            {action.label}
            <ArrowRightIcon className="size-5" />
          </ButtonLink>
        </div>
      </section>
      <p className="mt-5 text-center">
        <ButtonLink href={changeHref} variant="tertiary" size="md">
          {SAFETY_CHECK.change}
        </ButtonLink>
      </p>
    </div>
  );
}

type SafetyPassedProps = {
  /** "Sex", "Age"… as asked. */
  sections: readonly string[];
  isGuest: boolean;
  backHref: string;
  /** The page that opened the check (`?from=`), kept for the start dates' Back. */
  from: string | null;
};

/** SC2·07: nothing stops them joining. Guests sign up before they pick a date. */
export function SafetyPassed({ sections, isGuest, backHref, from }: SafetyPassedProps) {
  // The date is set: they join the next open cohort (user, 2026-12-24).
  const next = nextOpenCohort(useCohorts().data);
  const join = joinCohortLabel(next);
  const starts = next && `Starts ${formatShortStartDate(next.startsOn)}`;

  return (
    <ResultCard
      picture={
        <span className="relative size-30">
          <ContentImage
            src={partyImage}
            alt=""
            fill
            sizes="7.5rem"
            preview="skeleton"
            skeletonClassName="rounded-full"
          />
        </span>
      }
      title={SAFETY_CHECK.passedTitle}
      body={SAFETY_CHECK.passedBody}
      next={{
        icon: <CalendarIcon className="size-7" />,
        eyebrow: 'Up next',
        title: join,
        detail:
          [starts, isGuest && SAFETY_CHECK.signUpNote].filter(Boolean).join('. ') || undefined,
        chip: next && placesLeftLabel(next),
      }}
      backHref={backHref}
      changeHref={safetyStepHref(SEX_STEP, from)}
      action={{
        label: join,
        href: isGuest ? signUpFirstHref(from) : withFrom(ENROLL_ROUTES.cohort, from),
      }}
    >
      {sections.length > 0 && (
        <ul
          aria-label="What you answered"
          className="mt-8 grid grid-cols-2 gap-x-2 gap-y-4 md:auto-cols-fr md:grid-flow-col md:grid-cols-none"
        >
          {sections.map((section) => (
            <li key={section} className="border-t-8 border-success-500 pt-2">
              <p className="flex items-center gap-1.5 text-caption font-semibold text-success-800">
                <CheckCircleIcon className="size-4" />
                Done
              </p>
              <p className="mt-2 text-body-sm font-semibold text-heading">{section}</p>
            </li>
          ))}
        </ul>
      )}
    </ResultCard>
  );
}
