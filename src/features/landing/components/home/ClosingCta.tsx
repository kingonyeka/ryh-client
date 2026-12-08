import Image from 'next/image';

import closingImage from '@/assets/marketing/closing-band.jpg';
import { ButtonLink } from '@/components/ui/ButtonLink';
import { ComingSoonButton } from '@/components/ui/ComingSoonButton';

import { MARKETING_ROUTES } from '../../constants';
import { CLOSING_CTA } from '../../content/closing-cta';

const TITLE_ID = 'closing-cta-title';

/** A1 closing band: photo under a navy gradient, the promise again, and the two ways in. */
export function ClosingCta() {
  return (
    <section aria-labelledby={TITLE_ID} className="relative isolate overflow-hidden">
      <Image
        placeholder="blur"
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
        className="mx-auto flex min-h-120 max-w-360 flex-col items-center justify-center px-6 py-16 text-center md:px-10 md:py-20 lg:px-20 3xl:max-w-400"
      >
        <h2 id={TITLE_ID} className="max-w-160 text-h1 text-on-brand md:text-display">
          {CLOSING_CTA.title}
        </h2>
        <div className="mt-12 flex flex-wrap justify-center gap-3">
          <ComingSoonButton className="h-14 text-label">
            {CLOSING_CTA.assessmentCta}
          </ComingSoonButton>
          <ButtonLink
            href={MARKETING_ROUTES.coaching}
            variant="secondary"
            size="lg"
            className="border-transparent px-4 text-label"
          >
            {CLOSING_CTA.programCta}
          </ButtonLink>
        </div>
      </div>
    </section>
  );
}
