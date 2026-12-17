import Image from 'next/image';
import type { ComponentType } from 'react';

import teaserImage from '@/assets/marketing/coaching-teaser.jpg';
import patternImage from '@/assets/marketing/coaching-pattern.jpg';
import { ButtonLink } from '@/components/ui/ButtonLink';
import {
  CalendarCheckIcon,
  DocumentIcon,
  LayersIcon,
  TargetIcon,
  UsersIcon,
  type IconProps,
} from '@/components/ui/icons';
import { PriceText } from '@/features/checkout';

import { cohortPriceText, formatCapacity, formatCohortDate } from '../../cohort-format';
import { MARKETING_ROUTES } from '../../constants';
import {
  COACHING_FEATURES,
  COACHING_TEASER,
  type CoachingFeature,
} from '../../content/coaching-teaser';
import type { Cohort } from '../../types';
import { SectionHeader } from '../shared/SectionHeader';

const TITLE_ID = 'coaching-teaser-title';
// Metallic streaks under a navy layer; only their highlights show through (A1, user).

const FEATURE_ICONS: Record<CoachingFeature, ComponentType<IconProps>> = {
  'Live group coaching with Dr. Dieter every week': UsersIcon,
  'Cohorts capped at 15, so coaching stays useful': CalendarCheckIcon,
  'The Complete Metabolic Course included: 55 lessons': DocumentIcon,
  'A weekly experiment, reflection prompts and check-ins': LayersIcon,
  'Full-color Participant Workbook and a 90-day Reclaim Roadmap': TargetIcon,
};

/** A1 "A coaching, not a diet." (redrawn): what the 12 weeks include, the price and the next cohort. */
export function CoachingTeaser({ cohort }: { cohort: Cohort }) {
  return (
    <section aria-labelledby={TITLE_ID} className="relative isolate overflow-hidden bg-navy-900">
      <Image
        src={patternImage}
        alt=""
        fill
        sizes="100vw"
        className="-z-10 object-cover brightness-35"
      />
      <div aria-hidden="true" className="absolute inset-0 -z-10 bg-navy-900/85" />
      <div className="mx-auto grid max-w-360 gap-8 px-6 py-16 md:px-10 md:py-20 lg:grid-cols-[minmax(0,1fr)_31rem] lg:px-20 lg:py-24 3xl:max-w-400">
        <div className="flex flex-col">
          <SectionHeader
            eyebrow={COACHING_TEASER.eyebrow}
            title={COACHING_TEASER.title}
            intro={COACHING_TEASER.intro}
            titleId={TITLE_ID}
            tone="dark"
            introClassName="max-w-none"
          />
          <ul className="mt-8 flex flex-col gap-4 lg:mt-12">
            {COACHING_FEATURES.map((feature) => {
              const Icon = FEATURE_ICONS[feature];

              return (
                <li
                  key={feature}
                  data-reveal
                  className="flex min-h-14 items-center gap-3 rounded-lg bg-navy-900 px-5 py-4 text-body-md text-on-brand"
                >
                  <Icon className="size-6 shrink-0 text-primary" />
                  <span>{feature}</span>
                </li>
              );
            })}
          </ul>
          <div
            data-reveal
            className="mt-6 flex flex-col gap-4 rounded-xl border border-navy-500 bg-navy-900 p-5 md:flex-row md:items-center md:gap-6 md:p-6"
          >
            <ButtonLink href={MARKETING_ROUTES.coaching} className="h-14 px-12 text-label">
              {COACHING_TEASER.cta}
            </ButtonLink>
            <p className="text-body-md font-bold text-on-brand">
              <PriceText text={cohortPriceText(cohort)} />
            </p>
          </div>
        </div>

        {/* Photo, then the next cohort in its own card; side by side on tablets. */}
        <div className="grid gap-6 md:grid-cols-2 lg:grid-cols-1 lg:grid-rows-[minmax(0,1fr)_auto]">
          <div
            data-reveal
            className="relative aspect-31/26 overflow-hidden rounded-xl md:aspect-auto md:min-h-72 lg:min-h-0"
          >
            <Image
              placeholder="blur"
              src={teaserImage}
              alt={COACHING_TEASER.imageAlt}
              fill
              sizes="(min-width: 75rem) 31rem, (min-width: 48rem) 50vw, 100vw"
              className="object-cover"
            />
          </div>
          <div data-reveal className="flex flex-col rounded-xl bg-background p-6 md:p-8">
            <p className="text-eyebrow text-orange-800 uppercase">
              {COACHING_TEASER.cohortEyebrow}
            </p>
            <p className="mt-3 text-h2 text-navy-800 md:my-auto md:py-6">
              Starts {formatCohortDate(cohort.startDate)}
            </p>
            <p className="mt-4 border-t border-border pt-4 text-caption text-muted md:mt-0">
              {COACHING_TEASER.cohortCaption} · {formatCapacity(cohort)}
            </p>
          </div>
        </div>
      </div>
    </section>
  );
}
