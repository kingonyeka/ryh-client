import Image from 'next/image';
import type { ComponentType } from 'react';

import { ButtonLink } from '@/components/ui/ButtonLink';
import { ComingSoonButton } from '@/components/ui/ComingSoonButton';
import { LockIcon, ShieldIcon, StarIcon, type IconProps } from '@/components/ui/icons';
import { SIGNUP_ROUTES } from '@/features/signup';

import { HERO, TRUST_ITEMS, type TrustItem } from '../../content/home';

import { ReviewsCard } from './ReviewsCard';

const HERO_IMAGE = '/marketing/landing-hero.jpg';

const TRUST_ICONS: Record<TrustItem, ComponentType<IconProps>> = {
  'Dual board-certified MD': StarIcon,
  'Physician-reviewed': ShieldIcon,
  'Private & secure': LockIcon,
};

/**
 * A1 hero: photo under a navy gradient, the promise, the two ways in, trust points, and the
 * rotating member reviews (pinned bottom-right from 1200px, under the text below that).
 */
export function LandingHero() {
  return (
    <section className="relative isolate overflow-hidden">
      <Image
        src={HERO_IMAGE}
        alt={HERO.imageAlt}
        fill
        priority
        sizes="100vw"
        className="-z-10 object-cover 2xl:object-top"
      />
      {/* Left to right on desktop, where the text sits on the left; solid below that, where the
          text spans the photo. */}
      <div className="absolute inset-0 -z-10 bg-navy-950/75 lg:bg-transparent lg:bg-linear-to-r lg:from-navy-950/88 lg:via-navy-950/55 lg:to-navy-950/0" />

      <div className="relative mx-auto max-w-360 px-6 py-16 md:px-10 lg:flex lg:min-h-195 lg:items-center lg:px-20 lg:py-24">
        <div className="max-w-160">
          <p className="inline-flex h-8 items-center rounded-md border border-on-brand/30 bg-on-brand/8 px-4 text-caption font-medium text-on-brand">
            {HERO.badge}
          </p>
          <h1 className="mt-6 text-display text-on-brand md:text-display-xl">{HERO.title}</h1>
          <p className="mt-6 max-w-140 text-body-md text-navy-100">{HERO.intro}</p>
          <div className="mt-10 flex flex-wrap gap-6">
            <ComingSoonButton className="text-label">{HERO.assessmentCta}</ComingSoonButton>
            <ButtonLink
              href={SIGNUP_ROUTES.details}
              variant="secondary"
              size="md"
              className="border-on-brand/50 bg-on-brand/15 text-label text-on-brand hover:bg-on-brand/25 active:bg-on-brand/30"
            >
              {HERO.signupCta}
            </ButtonLink>
          </div>
          <ul className="mt-10 flex flex-wrap gap-x-6 gap-y-2">
            {TRUST_ITEMS.map((item) => {
              const Icon = TRUST_ICONS[item];

              return (
                <li
                  key={item}
                  className="flex items-center gap-1 text-caption font-medium text-on-brand"
                >
                  <Icon className="size-4" />
                  {item}
                </li>
              );
            })}
          </ul>
        </div>
        <ReviewsCard className="mt-12 max-w-90 lg:absolute lg:right-20 lg:bottom-22 lg:mt-0 lg:w-90" />
      </div>
    </section>
  );
}
