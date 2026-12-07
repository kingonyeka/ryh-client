import { ButtonLink } from '@/components/ui/ButtonLink';
import { ComingSoonButton } from '@/components/ui/ComingSoonButton';

import { MARKETING_ROUTES } from '../../constants';
import { ABOUT_CTA } from '../../content/about';

const TITLE_ID = 'about-cta-title';

/** "Ready to understand your body?" with the assessment and a way to talk to the team. */
export function AboutCta() {
  return (
    <section aria-labelledby={TITLE_ID} className="bg-surface">
      <div
        data-reveal
        className="mx-auto flex max-w-360 flex-col gap-8 px-6 py-16 md:px-10 md:py-20 lg:flex-row lg:items-center lg:justify-between lg:px-20 lg:py-24 3xl:max-w-400"
      >
        <h2 id={TITLE_ID} className="max-w-150 text-h1 text-foreground md:text-display">
          {ABOUT_CTA.title}
        </h2>
        <div className="flex flex-wrap gap-6">
          <ComingSoonButton className="h-14 text-label">{ABOUT_CTA.assessmentCta}</ComingSoonButton>
          <ButtonLink
            href={MARKETING_ROUTES.contact}
            variant="secondary"
            size="lg"
            className="w-46 border-subtle text-label"
          >
            {ABOUT_CTA.contactCta}
          </ButtonLink>
        </div>
      </div>
    </section>
  );
}
