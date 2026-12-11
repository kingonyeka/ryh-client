import Image from 'next/image';

import heroImage from '@/assets/marketing/coaching/hero.jpg';
import { ButtonLink } from '@/components/ui/ButtonLink';
import { formatMoney } from '@/lib/format-money';
import { cn } from '@/lib/utils';

import {
  formatCohortFullPrice,
  formatCohortMonth,
  formatCohortStartLong,
  formatInstalments,
  formatCapacity,
} from '../../cohort-format';
import { CTA_ROUTES, bookConsultationHref } from '../../constants';
import { FIT_CONSULTATION_PRICE_CENTS, COACHING_HERO } from '../../content/coaching';
import type { Cohort } from '../../types';
import { ENTRANCE_CLASS, entrance } from '../shared/hero-entrance';

function NextCohortCard({ cohort }: { cohort: Cohort }) {
  return (
    <aside
      aria-label="Next cohort"
      style={entrance(5)}
      className={cn(
        'w-full max-w-90 shrink-0 rounded-2xl bg-background px-7 pt-7 pb-6 shadow-raised lg:mt-15',
        ENTRANCE_CLASS,
      )}
    >
      <p className="text-eyebrow text-primary uppercase">{COACHING_HERO.cardEyebrow}</p>
      <p className="mt-3 text-body-md font-semibold text-foreground">
        Begins {formatCohortStartLong(cohort)}
      </p>
      <p className="mt-3 text-tagline text-foreground">{formatCohortFullPrice(cohort)}</p>
      <p className="mt-3 text-body-compact text-muted">or {formatInstalments(cohort)}</p>
      <p className="mt-3 flex h-8 items-center rounded-md bg-orange-100 px-3 text-caption font-bold text-orange-700">
        {formatCapacity(cohort)}
      </p>
      <ButtonLink href={CTA_ROUTES.program} size="md" className="mt-3 h-14 w-full text-label">
        {COACHING_HERO.reserveCta}
      </ButtonLink>
      <p className="mt-3 text-caption text-muted">{COACHING_HERO.creditNote}</p>
    </aside>
  );
}

/** Frame 03 hero: photo under a navy gradient, the program in a line, and the next cohort. */
export function CoachingHero({ cohort }: { cohort: Cohort }) {
  const consultationPrice = formatMoney(FIT_CONSULTATION_PRICE_CENTS, 'USD', {
    isTrimmingWholeAmounts: true,
  });

  return (
    <section className="relative isolate overflow-hidden">
      <Image
        src={heroImage}
        alt={COACHING_HERO.imageAlt}
        fill
        preload
        sizes="100vw"
        className="-z-10 object-cover"
      />
      {/* Left to right from 1200px; solid below that, where the text spans the photo. */}
      <div className="absolute inset-0 -z-10 bg-navy-950/75 lg:bg-transparent lg:bg-linear-to-r lg:from-navy-950/92 lg:via-navy-950/50 lg:to-navy-950/15" />
      <div className="mx-auto flex max-w-360 flex-col gap-12 px-6 py-16 md:px-10 md:py-20 lg:flex-row lg:items-start lg:justify-between lg:px-20 lg:pt-30 lg:pb-40 3xl:max-w-400">
        <div className="max-w-160">
          <p
            style={entrance(0)}
            className={cn('text-overline text-primary uppercase', ENTRANCE_CLASS)}
          >
            {COACHING_HERO.eyebrow}
          </p>
          <h1
            style={entrance(1)}
            className={cn('mt-6 text-display text-on-brand md:text-display-xl', ENTRANCE_CLASS)}
          >
            {COACHING_HERO.title}
          </h1>
          <p
            style={entrance(2)}
            className={cn('mt-6 max-w-145 text-body-md text-navy-100', ENTRANCE_CLASS)}
          >
            {COACHING_HERO.intro}
          </p>
          <ul style={entrance(3)} className={cn('mt-5 flex flex-wrap gap-2', ENTRANCE_CLASS)}>
            {COACHING_HERO.tags.map((tag) => (
              <li
                key={tag}
                className="flex h-8 items-center rounded-md border border-on-brand/40 bg-on-brand/10 px-4 text-caption font-medium text-on-brand"
              >
                {tag}
              </li>
            ))}
          </ul>
          <div style={entrance(4)} className={cn('mt-10 flex flex-wrap gap-3', ENTRANCE_CLASS)}>
            <ButtonLink href={CTA_ROUTES.program} size="md" className="h-14 text-label">
              Join the {formatCohortMonth(cohort)} cohort
            </ButtonLink>
            <ButtonLink
              href={bookConsultationHref('fit')}
              variant="secondary"
              size="md"
              className="h-14 border-transparent text-label"
            >
              {COACHING_HERO.consultationCta} · {consultationPrice}
            </ButtonLink>
          </div>
        </div>
        <NextCohortCard cohort={cohort} />
      </div>
    </section>
  );
}
