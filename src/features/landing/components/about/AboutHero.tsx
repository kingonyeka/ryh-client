import Image from 'next/image';

import doctorImage from '@/assets/marketing/about/dr-dieter.jpg';
import groupImage from '@/assets/marketing/about/group.jpg';
import { ButtonLink } from '@/components/ui/ButtonLink';
import { cn } from '@/lib/utils';

import { CTA_ROUTES } from '../../constants';
import { ABOUT_HERO, PHYSICIAN_SECTION_ID } from '../../content/about';
import { CTA_HALF, CtaPair } from '../shared/CtaPair';
import { ENTRANCE_CLASS, entrance } from '../shared/hero-entrance';

/** Frame 02 hero: the promise on the left; Dr. Dieter's photo with a group photo set into it. */
export function AboutHero() {
  return (
    <section className="bg-surface">
      <div className="flex flex-col gap-12 px-6 pt-16 pb-20 md:px-10 lg:flex-row lg:items-end lg:justify-between lg:px-page lg:pt-24 lg:pb-28">
        <div className="max-w-148">
          <p
            style={entrance(0)}
            className={cn('text-overline text-primary uppercase', ENTRANCE_CLASS)}
          >
            {ABOUT_HERO.eyebrow}
          </p>
          <h1
            style={entrance(1)}
            className={cn('mt-6 text-display text-foreground md:text-display-d3', ENTRANCE_CLASS)}
          >
            {ABOUT_HERO.title}
          </h1>
          <p
            style={entrance(2)}
            className={cn('mt-6 max-w-143 text-body-md text-muted', ENTRANCE_CLASS)}
          >
            {ABOUT_HERO.intro}
          </p>
          <CtaPair style={entrance(3)} className={cn('mt-10 md:gap-3', ENTRANCE_CLASS)}>
            <ButtonLink
              href={CTA_ROUTES.assessment}
              size="md"
              className={cn(CTA_HALF, 'text-label md:h-12 md:px-4')}
            >
              {ABOUT_HERO.assessmentCta}
            </ButtonLink>
            <ButtonLink
              href={`#${PHYSICIAN_SECTION_ID}`}
              variant="secondary"
              size="md"
              className={cn(CTA_HALF, 'border-subtle text-label md:h-12 md:w-46 md:px-4')}
            >
              {ABOUT_HERO.physicianCta}
            </ButtonLink>
          </CtaPair>
        </div>

        <div
          style={entrance(4)}
          className={cn(
            'relative aspect-28/27 w-full max-w-140 shrink-0 self-center lg:max-w-110 xl:max-w-140',
            ENTRANCE_CLASS,
          )}
        >
          <div className="absolute top-0 right-0 aspect-21/26 w-3/4">
            <div className="absolute inset-0 overflow-hidden rounded-3xl">
              <Image
                placeholder="blur"
                src={doctorImage}
                alt={ABOUT_HERO.doctorImageAlt}
                fill
                preload
                sizes="(min-width: 75rem) 26rem, 75vw"
                className="object-cover object-top"
              />
            </div>
            {/* Above the group photo, so the name is never covered. On phones the card is wider
                than the room beside that photo: it's a little smaller and sits further right, just
                past the photo's edge; from 640px it's inside the photo's corner as drawn. */}
            <p className="absolute -right-3 bottom-6 z-10 flex flex-col rounded-lg bg-background px-3 py-2 sm:right-6 sm:p-4">
              <span className="text-body-compact font-semibold whitespace-nowrap text-foreground sm:text-body-md">
                {ABOUT_HERO.doctorName}
              </span>
              <span className="text-caption whitespace-nowrap text-muted sm:mt-1">
                {ABOUT_HERO.doctorRole}
              </span>
            </p>
          </div>
          {/* Framed in the page colour, so it looks cut into the photo behind it. */}
          <div className="absolute -bottom-2 -left-2 aspect-4/3 w-1/2 overflow-hidden rounded-3xl border-8 border-surface">
            <Image
              placeholder="blur"
              src={groupImage}
              alt={ABOUT_HERO.groupImageAlt}
              fill
              sizes="(min-width: 75rem) 17rem, 50vw"
              className="object-cover"
            />
          </div>
        </div>
      </div>
    </section>
  );
}
