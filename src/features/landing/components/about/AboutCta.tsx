import { ButtonLink } from '@/components/ui/ButtonLink';
import { cn } from '@/lib/utils';

import { CTA_ROUTES, MARKETING_ROUTES } from '../../constants';
import { ABOUT_CTA } from '../../content/about';
import { CTA_HALF, CtaPair } from '../shared/CtaPair';

const TITLE_ID = 'about-cta-title';

/** "Ready to understand your body?" with the assessment and a way to talk to the team. */
export function AboutCta() {
  return (
    <section aria-labelledby={TITLE_ID} className="bg-surface">
      <div
        data-reveal
        className="flex flex-col gap-8 px-6 py-16 md:px-10 md:py-20 lg:flex-row lg:items-center lg:justify-between lg:px-page lg:py-24"
      >
        <h2 id={TITLE_ID} className="max-w-150 text-h1 text-foreground md:text-display">
          {ABOUT_CTA.title}
        </h2>
        <CtaPair className="md:gap-6">
          <ButtonLink
            href={CTA_ROUTES.assessment}
            size="md"
            className={cn(CTA_HALF, 'text-label md:h-14 md:px-4')}
          >
            {ABOUT_CTA.assessmentCta}
          </ButtonLink>
          <ButtonLink
            href={MARKETING_ROUTES.contact}
            variant="secondary"
            size="lg"
            className={cn(CTA_HALF, 'border-subtle text-label md:h-14 md:w-46 md:px-6')}
          >
            {ABOUT_CTA.contactCta}
          </ButtonLink>
        </CtaPair>
      </div>
    </section>
  );
}
