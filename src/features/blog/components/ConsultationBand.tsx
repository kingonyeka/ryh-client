import Image from 'next/image';

import photo from '@/assets/marketing/closing-band.jpg';
import { ButtonLink } from '@/components/ui/ButtonLink';
import { PriceText } from '@/features/checkout';
import { bookConsultationHref } from '@/features/landing';
import { cn } from '@/lib/utils';

import { CONSULTATION_BAND } from '../content';

/**
 * BL4·01's navy band across the grid: the Fit Consultation, with the price used across the site.
 * The photo sits on the right from tablets up; phones show the text alone.
 */
export function ConsultationBand({ className }: { className?: string }) {
  return (
    <aside
      aria-labelledby="blog-consultation-title"
      className={cn(
        'grid overflow-hidden rounded-sm bg-brand-deep text-on-brand md:grid-cols-[minmax(0,1fr)_minmax(0,18rem)] lg:grid-cols-[minmax(0,1fr)_minmax(0,25.25rem)]',
        className,
      )}
    >
      <div className="px-6 py-8 md:px-10 md:py-10">
        <p className="inline-block rounded-xs border border-on-brand-muted px-1.5 py-0.5 text-eyebrow text-on-brand-muted uppercase">
          {CONSULTATION_BAND.label}
        </p>
        <h3 id="blog-consultation-title" className="mt-5 text-h2 md:text-h1">
          {CONSULTATION_BAND.title}
        </h3>
        <p className="mt-4 text-body-md text-on-brand-muted">{CONSULTATION_BAND.text}</p>
        <div className="mt-6 flex flex-wrap items-center gap-x-6 gap-y-3">
          <ButtonLink href={bookConsultationHref('fit')} size="sm" className="text-body-compact">
            {CONSULTATION_BAND.button}
          </ButtonLink>
          <p className="text-body-md font-semibold">
            <PriceText text={CONSULTATION_BAND.terms} />
          </p>
        </div>
      </div>
      <div className="relative hidden md:block">
        <Image
          src={photo}
          // Decorative: the band's text says what it offers.
          alt=""
          fill
          sizes="(min-width: 75rem) 25rem, 18rem"
          placeholder="blur"
          className="object-cover"
        />
      </div>
    </aside>
  );
}
