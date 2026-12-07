import Image from 'next/image';

import { ComingSoonButton } from '@/components/ui/ComingSoonButton';
import { formatMoney } from '@/lib/format-money';

import {
  formatCohortFullPrice,
  formatCohortMonth,
  formatCohortStartLong,
  formatInstalments,
  formatCapacity,
} from '../../cohort-format';
import { FIT_CONSULTATION_PRICE_CENTS, COACHING_HERO } from '../../content/coaching';
import type { Cohort } from '../../types';

const IMAGE = '/marketing/coaching/hero.jpg';

function NextCohortCard({ cohort }: { cohort: Cohort }) {
  return (
    <aside
      aria-label="Next cohort"
      className="w-full max-w-90 shrink-0 rounded-2xl bg-background px-7 pt-7 pb-6 shadow-raised lg:mt-15"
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
      <ComingSoonButton className="mt-3 h-14 w-full text-label">
        {COACHING_HERO.reserveCta}
      </ComingSoonButton>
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
        src={IMAGE}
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
          <p className="text-overline text-primary uppercase">{COACHING_HERO.eyebrow}</p>
          <h1 className="mt-6 text-display text-on-brand md:text-display-xl">
            {COACHING_HERO.title}
          </h1>
          <p className="mt-6 max-w-145 text-body-md text-navy-100">{COACHING_HERO.intro}</p>
          <ul className="mt-5 flex flex-wrap gap-2">
            {COACHING_HERO.tags.map((tag) => (
              <li
                key={tag}
                className="flex h-8 items-center rounded-md border border-on-brand/40 bg-on-brand/10 px-4 text-caption font-medium text-on-brand"
              >
                {tag}
              </li>
            ))}
          </ul>
          <div className="mt-10 flex flex-wrap gap-3">
            <ComingSoonButton className="h-14 text-label">
              Join the {formatCohortMonth(cohort)} cohort
            </ComingSoonButton>
            <ComingSoonButton variant="secondary" className="h-14 border-transparent text-label">
              {COACHING_HERO.consultationCta} · {consultationPrice}
            </ComingSoonButton>
          </div>
        </div>
        <NextCohortCard cohort={cohort} />
      </div>
    </section>
  );
}
