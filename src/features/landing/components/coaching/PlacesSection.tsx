import Image from 'next/image';

import placesImage from '@/assets/marketing/coaching/hero.jpg';
import { ButtonLink } from '@/components/ui/ButtonLink';
import { PriceText } from '@/features/checkout';
import { cn } from '@/lib/utils';

import { cohortPriceText, formatCapacity, formatCohortStartLong } from '../../cohort-format';
import { COACHING_PLACES, MODULES_SECTION_ID } from '../../content/coaching';
import type { Cohort } from '../../types';
import { CountUpText } from '../shared/CountUp';

import { CohortDots } from './CohortDots';

const TITLE_ID = 'places-title';

/** "15 places. 12 weeks. One physician.": the photo with the cohort, the 4 steps and the price. */
export function PlacesSection({ cohort }: { cohort: Cohort }) {
  return (
    <section aria-labelledby={TITLE_ID} className="bg-background">
      <div className="mx-auto flex max-w-360 flex-col gap-12 px-6 pb-16 md:px-10 lg:flex-row lg:items-center lg:gap-18 lg:px-20 lg:pt-20 lg:pb-20 3xl:max-w-400">
        <div
          data-reveal
          className="relative aspect-29/36 w-full max-w-145 shrink-0 overflow-hidden rounded-lg"
        >
          <Image
            placeholder="blur"
            src={placesImage}
            alt={COACHING_PLACES.imageAlt}
            fill
            sizes="(min-width: 75rem) 36rem, 100vw"
            className="object-cover"
          />
          <div className="absolute inset-x-6 bottom-6 rounded-lg bg-background p-5 md:right-auto md:w-75">
            <p className="text-body-md font-semibold text-action-text">
              {COACHING_PLACES.cardTitle}
            </p>
            <p className="mt-2 text-caption text-action-text">{COACHING_PLACES.cardCaption}</p>
            <CohortDots cohort={cohort} className="mt-2" />
          </div>
        </div>

        <div data-reveal className="flex-1">
          <h2 id={TITLE_ID} className="text-h1 text-action-text md:text-display-d4">
            {/* The page's headline numbers count up as they come into view (user). */}
            <CountUpText text={COACHING_PLACES.title} />
          </h2>
          <p className="mt-8 max-w-140 text-body-md text-action-text">{COACHING_PLACES.intro}</p>
          <ol className="mt-10 divide-y divide-border">
            {COACHING_PLACES.steps.map((step, index) => (
              <li key={step.title} className="flex gap-5 pt-4 pb-5 first:pt-0 last:pb-0">
                <span
                  aria-hidden="true"
                  className={cn(
                    'flex size-11 shrink-0 items-center justify-center rounded-full text-body-md font-semibold text-on-brand',
                    index === 0 ? 'bg-primary' : 'bg-brand-deep',
                  )}
                >
                  {index + 1}
                </span>
                <div>
                  <h3 className="text-subheading font-semibold text-action-text">{step.title}</h3>
                  <p className="max-w-128 text-body-compact text-action-text">{step.description}</p>
                </div>
              </li>
            ))}
          </ol>
          <div className="mt-10 flex flex-col gap-4 rounded-xl bg-surface p-6 md:flex-row md:items-center md:justify-between">
            <div>
              <p className="text-caption font-medium text-primary">
                Next cohort begins {formatCohortStartLong(cohort)} · {formatCapacity(cohort)}
              </p>
              <p className="mt-1 text-h2 text-action-text">
                <PriceText text={cohortPriceText(cohort)} />
              </p>
            </div>
            <ButtonLink
              href={`#${MODULES_SECTION_ID}`}
              size="lg"
              className="text-center text-label leading-5 md:w-46"
            >
              {COACHING_PLACES.programCta}
            </ButtonLink>
          </div>
        </div>
      </div>
    </section>
  );
}
