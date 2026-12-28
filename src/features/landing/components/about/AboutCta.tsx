import Image from 'next/image';

import patternImage from '@/assets/marketing/coaching-pattern.jpg';
import { ButtonLink } from '@/components/ui/ButtonLink';
import { ArrowRightIcon } from '@/components/ui/icons';
import { cn } from '@/lib/utils';

import { CTA_ROUTES, MARKETING_ROUTES } from '../../constants';
import { ABOUT_CTA } from '../../content/about';
import { CTA_HALF, CtaPair } from '../shared/CtaPair';

const TITLE_ID = 'about-cta-title';

/** "Ready to understand your body?" on orange: the assessment, or a word with the care team. */
export function AboutCta() {
  return (
    <section aria-labelledby={TITLE_ID} className="relative isolate overflow-hidden bg-orange-700">
      {/* The coaching section's streaks, lightening the orange as drawn. */}
      <Image
        src={patternImage}
        alt=""
        fill
        sizes="100vw"
        className="-z-10 object-cover opacity-30 mix-blend-soft-light"
      />
      <div
        data-reveal
        className="flex flex-col items-center px-6 py-16 text-center md:px-10 md:py-20 lg:px-page"
      >
        <h2 id={TITLE_ID} className="text-h1 text-on-brand md:text-display">
          {ABOUT_CTA.title}
        </h2>
        <p className="mt-4 max-w-170 text-body-lg text-on-brand/90">{ABOUT_CTA.description}</p>
        <CtaPair className="mt-10 w-full md:mt-16 md:w-auto md:justify-center md:gap-5">
          <ButtonLink
            href={CTA_ROUTES.assessment}
            variant="secondary"
            size="md"
            className={cn(CTA_HALF, 'border-transparent text-label md:h-14 md:px-4')}
          >
            {ABOUT_CTA.assessmentCta}
          </ButtonLink>
          <ButtonLink
            href={MARKETING_ROUTES.contact}
            variant="tertiary"
            size="md"
            className={cn(
              CTA_HALF,
              // Outlined in white so it reads as a button beside the filled one (user, 2026-12-27).
              'border border-on-brand text-label text-on-brand hover:bg-on-brand/10 active:bg-on-brand/15 md:h-14 md:px-4',
            )}
          >
            {ABOUT_CTA.contactCta}
            <ArrowRightIcon className="size-5 shrink-0" />
          </ButtonLink>
        </CtaPair>
      </div>
    </section>
  );
}
