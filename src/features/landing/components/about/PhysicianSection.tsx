import Image from 'next/image';
import Link from 'next/link';
import type { ComponentType } from 'react';

import doctorImage from '@/assets/marketing/about/dr-dieter.jpg';
import patternImage from '@/assets/marketing/coaching-pattern.jpg';
import { ButtonLink } from '@/components/ui/ButtonLink';
import {
  ClockIcon,
  MapPinIcon,
  PlayCircleIcon,
  ShieldIcon,
  UsersIcon,
  type IconProps,
} from '@/components/ui/icons';
import { StarRating } from '@/components/ui/StarRating';

import { CTA_ROUTES, MARKETING_ROUTES } from '../../constants';
import { ABOUT_PHYSICIAN, PHYSICIAN_SECTION_ID, type PhysicianStat } from '../../content/about';

const TITLE_ID = 'physician-title';

const STAT_ICONS: Record<PhysicianStat['icon'], ComponentType<IconProps>> = {
  shield: ShieldIcon,
  clock: ClockIcon,
  group: UsersIcon,
  place: MapPinIcon,
};

/** The photo, with the members' rating and "The Stubborn Weight Doctor" laid over its edges. */
function PhysicianPhoto() {
  const { rating, badge } = ABOUT_PHYSICIAN;
  return (
    <div data-reveal className="relative w-full max-w-105 shrink-0">
      <div className="relative aspect-21/25 overflow-hidden rounded-2xl">
        <Image
          placeholder="blur"
          src={doctorImage}
          alt={ABOUT_PHYSICIAN.imageAlt}
          fill
          sizes="(min-width: 48rem) 26.25rem, 100vw"
          className="object-cover object-top"
        />
      </div>
      {/* Inside the photo on small screens; over its edges where there's room around it. */}
      <p className="absolute top-8 right-4 flex items-center gap-3 rounded-lg bg-background px-4 py-2 shadow-raised lg:-right-6">
        <StarRating rating={rating.stars} className="text-primary" />
        <span className="text-caption font-medium text-foreground">{rating.text}</span>
      </p>
      <p className="absolute bottom-9 left-4 flex items-center gap-3 rounded-lg bg-background px-4 py-3 shadow-raised lg:-left-7">
        <span
          aria-hidden="true"
          className="flex size-10 shrink-0 items-center justify-center rounded-md bg-primary text-on-primary"
        >
          <ShieldIcon />
        </span>
        <span>
          <span className="block text-body-compact font-medium text-foreground">{badge.title}</span>
          <span className="block text-caption text-muted">{badge.detail}</span>
        </span>
      </p>
    </div>
  );
}

/** "Meet your physician" on navy: photo, who Dr. Dieter is, four facts, his approach and CTAs. */
export function PhysicianSection() {
  return (
    <section
      id={PHYSICIAN_SECTION_ID}
      aria-labelledby={TITLE_ID}
      className="relative isolate overflow-hidden bg-navy-900"
    >
      {/* The coaching section's metallic streaks, under a navy layer. */}
      <Image
        src={patternImage}
        alt=""
        fill
        sizes="100vw"
        className="-z-10 object-cover brightness-35"
      />
      <div aria-hidden="true" className="absolute inset-0 -z-10 bg-navy-900/85" />

      <div className="flex flex-col gap-12 px-6 py-16 md:px-10 md:py-20 lg:flex-row lg:items-center lg:gap-18 lg:px-page lg:py-24">
        <PhysicianPhoto />
        <div data-reveal className="@container min-w-0 flex-1">
          <p className="text-overline text-primary uppercase">{ABOUT_PHYSICIAN.eyebrow}</p>
          <h2 id={TITLE_ID} className="mt-3 text-h1 text-on-brand md:text-tagline">
            {ABOUT_PHYSICIAN.title}
          </h2>
          <p className="mt-5 text-body-md text-on-brand-muted">{ABOUT_PHYSICIAN.description}</p>

          {/* By the column's width: one card a row on the narrowest phones, four from 48rem. */}
          <ul className="mt-6 grid grid-cols-1 gap-4 @xs:grid-cols-2 @3xl:grid-cols-4">
            {ABOUT_PHYSICIAN.stats.map((stat) => {
              const Icon = STAT_ICONS[stat.icon];
              return (
                <li
                  key={stat.label}
                  className="rounded-lg border border-on-brand/15 bg-on-brand/5 p-4 @md:p-5"
                >
                  <span
                    aria-hidden="true"
                    className="flex size-9 items-center justify-center rounded-md bg-on-brand/10 text-orange-100"
                  >
                    <Icon />
                  </span>
                  <p className="mt-5 text-title text-on-brand @md:text-h1-mobile">
                    {stat.spokenValue ? (
                      <>
                        <span aria-hidden="true">{stat.value}</span>
                        <span className="sr-only">{stat.spokenValue}</span>
                      </>
                    ) : (
                      stat.value
                    )}
                  </p>
                  <p className="mt-3 text-body-compact font-semibold text-on-brand">{stat.label}</p>
                  <p className="mt-1 text-caption text-navy-300">{stat.detail}</p>
                </li>
              );
            })}
          </ul>

          <p className="mt-6 rounded-r-lg border-l-4 border-primary bg-on-brand/8 px-4 py-2 text-body-md text-on-brand">
            {ABOUT_PHYSICIAN.approach}
          </p>

          <div className="mt-6 flex flex-wrap items-center gap-x-6 gap-y-4">
            <ButtonLink href={CTA_ROUTES.book}>{ABOUT_PHYSICIAN.bookCta}</ButtonLink>
            <Link
              href={MARKETING_ROUTES.courses}
              className="flex items-center gap-2 rounded-md text-body font-medium text-on-brand hover:underline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-focus"
            >
              <PlayCircleIcon />
              {ABOUT_PHYSICIAN.lessonCta}
            </Link>
          </div>
        </div>
      </div>
    </section>
  );
}
