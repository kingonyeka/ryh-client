import Image from 'next/image';
import type { ComponentType } from 'react';

import { ButtonLink } from '@/components/ui/ButtonLink';
import {
  CalendarCheckIcon,
  DocumentIcon,
  LayersIcon,
  TargetIcon,
  UsersIcon,
  type IconProps,
} from '@/components/ui/icons';

import { formatCohortDate, formatCohortPrice, formatPlacesTaken } from '../../cohort-format';
import { MARKETING_ROUTES } from '../../constants';
import { NEXT_COHORT } from '../../content/cohort';
import {
  COACHING_FEATURES,
  COACHING_PHASES,
  COACHING_TEASER,
  type CoachingFeature,
} from '../../content/coaching-teaser';
import { SectionHeader } from '../shared/SectionHeader';

const TITLE_ID = 'coaching-teaser-title';
const IMAGE = '/marketing/coaching-teaser.jpg';
// Metallic streaks under a navy layer; only their highlights show through (A1, user).
const PATTERN = '/marketing/coaching-pattern.jpg';

const FEATURE_ICONS: Record<CoachingFeature, ComponentType<IconProps>> = {
  'Live group coaching with Dr. Dieter every week': UsersIcon,
  'Cohorts capped at 12, so coaching stays useful': CalendarCheckIcon,
  'The Complete Metabolic Course included: 55 lessons': DocumentIcon,
  'A weekly experiment, reflection prompts and check-ins': LayersIcon,
  'Full-color Participant Workbook and a 90-day Reclaim Roadmap': TargetIcon,
};

/** A1 "A coaching, not a diet.": what the 12 weeks include, the next cohort and the 3 phases. */
export function CoachingTeaser() {
  return (
    <section aria-labelledby={TITLE_ID} className="relative isolate overflow-hidden bg-navy-900">
      <Image src={PATTERN} alt="" fill sizes="100vw" className="-z-10 object-cover brightness-35" />
      <div aria-hidden="true" className="absolute inset-0 -z-10 bg-navy-900/85" />
      <div className="mx-auto max-w-360 px-6 py-16 md:px-10 lg:px-20 lg:py-20">
        <div className="flex flex-col gap-12 lg:flex-row lg:items-center lg:justify-between">
          <div className="max-w-140">
            <SectionHeader
              eyebrow={COACHING_TEASER.eyebrow}
              title={COACHING_TEASER.title}
              intro={COACHING_TEASER.intro}
              titleId={TITLE_ID}
              tone="dark"
            />
            <ul className="mt-11 flex flex-col gap-7">
              {COACHING_FEATURES.map((feature) => {
                const Icon = FEATURE_ICONS[feature];

                return (
                  <li key={feature} className="flex items-center gap-3 text-body-md text-on-brand">
                    <Icon className="size-6 text-primary" />
                    {feature}
                  </li>
                );
              })}
            </ul>
            <div className="mt-10 flex flex-wrap items-center gap-4">
              <ButtonLink href={MARKETING_ROUTES.coaching} size="md" className="px-5 text-label">
                {COACHING_TEASER.cta}
              </ButtonLink>
              <p className="text-body-md font-bold text-on-brand">
                {formatCohortPrice(NEXT_COHORT)}
              </p>
            </div>
          </div>

          <div className="relative aspect-9/10 w-full shrink-0 overflow-hidden rounded-lg lg:w-120 xl:w-140">
            <Image
              src={IMAGE}
              alt={COACHING_TEASER.imageAlt}
              fill
              sizes="(min-width: 80rem) 35rem, (min-width: 75rem) 30rem, 100vw"
              className="object-cover"
            />
            <div className="absolute inset-x-6 bottom-9 rounded-lg bg-background px-5 pt-5 pb-4 md:right-auto md:w-75">
              <p className="text-eyebrow text-primary uppercase">{COACHING_TEASER.cohortEyebrow}</p>
              <p className="mt-2 text-body-md font-semibold text-foreground">
                Starts {formatCohortDate(NEXT_COHORT.startDate)}
              </p>
              <p className="mt-1 text-caption text-muted">
                {COACHING_TEASER.cohortCaption} · {formatPlacesTaken(NEXT_COHORT)}
              </p>
            </div>
          </div>
        </div>

        <ul className="mt-14 grid gap-6 md:grid-cols-3">
          {COACHING_PHASES.map((phase) => (
            <li key={phase.title} className="rounded-xl bg-brand p-7">
              <p className="text-caption font-bold text-primary">{phase.weeks}</p>
              <h3 className="mt-3 text-h1-mobile text-on-brand">{phase.title}</h3>
              <p className="mt-3 text-body-compact text-on-brand-muted">{phase.description}</p>
            </li>
          ))}
        </ul>
      </div>
    </section>
  );
}
