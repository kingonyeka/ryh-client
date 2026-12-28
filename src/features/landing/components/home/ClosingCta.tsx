import Image from 'next/image';

import closingImage from '@/assets/marketing/closing-band.jpg';
import { ButtonLink } from '@/components/ui/ButtonLink';
import { cn } from '@/lib/utils';

import { COMMUNITY_URL, CTA_ROUTES } from '../../constants';
import { CLOSING_CTA } from '../../content/closing-cta';
import { CTA_HALF, CtaPair } from '../shared/CtaPair';

const TITLE_ID = 'closing-cta-title';

/** A1 closing band: photo under a navy gradient, the promise again, the assessment and the community. */
export function ClosingCta() {
  return (
    <section aria-labelledby={TITLE_ID} className="relative isolate overflow-hidden">
      <Image
        src={closingImage}
        alt={CLOSING_CTA.imageAlt}
        fill
        sizes="100vw"
        className="-z-10 object-cover"
      />
      {/* Left to right from 1200px; solid below that, where the text spans the photo. */}
      <div className="absolute inset-0 -z-10 bg-navy-950/75 lg:bg-transparent lg:bg-linear-to-r lg:from-navy-950/85 lg:via-navy-950/40 lg:to-navy-950/40" />
      <div
        data-reveal
        className="flex min-h-120 flex-col items-center justify-center px-6 py-16 text-center md:px-10 md:py-20 lg:px-page"
      >
        <h2 id={TITLE_ID} className="max-w-160 text-h1 text-on-brand md:text-display">
          {CLOSING_CTA.title}
        </h2>
        <CtaPair className="mt-12 w-full md:w-auto md:justify-center md:gap-3">
          <ButtonLink
            href={CTA_ROUTES.assessment}
            size="md"
            className={cn(CTA_HALF, 'text-label md:h-14 md:px-4')}
          >
            {CLOSING_CTA.assessmentCta}
          </ButtonLink>
          {/* Another site: a new tab, so the member's place here stays open (user, 2026-12-27). */}
          <ButtonLink
            href={COMMUNITY_URL}
            target="_blank"
            rel="noopener noreferrer"
            variant="secondary"
            size="md"
            className={cn(CTA_HALF, 'border-transparent text-label md:h-14 md:px-4')}
          >
            {CLOSING_CTA.communityCta}
            <span className="sr-only"> {CLOSING_CTA.newTab}</span>
          </ButtonLink>
        </CtaPair>
      </div>
    </section>
  );
}
