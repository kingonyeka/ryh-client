import Image from 'next/image';

import { ButtonLink } from '@/components/ui/ButtonLink';
import { ComingSoonButton } from '@/components/ui/ComingSoonButton';

import { ABOUT_HERO, PHYSICIAN_SECTION_ID } from '../../content/about';

const DOCTOR_IMAGE = '/marketing/about/dr-dieter.jpg';
const GROUP_IMAGE = '/marketing/about/group.jpg';

/** Frame 02 hero: the promise on the left; Dr. Dieter's photo with a group photo set into it. */
export function AboutHero() {
  return (
    <section className="bg-surface">
      <div className="mx-auto flex max-w-360 flex-col gap-12 px-6 pt-16 pb-20 md:px-10 lg:flex-row lg:items-end lg:justify-between lg:px-20 lg:pt-24 lg:pb-28 3xl:max-w-400">
        <div className="max-w-148">
          <p className="text-overline text-primary uppercase">{ABOUT_HERO.eyebrow}</p>
          <h1 className="mt-6 text-display text-foreground md:text-display-d3">
            {ABOUT_HERO.title}
          </h1>
          <p className="mt-6 max-w-143 text-body-md text-muted">{ABOUT_HERO.intro}</p>
          <div className="mt-10 flex flex-wrap gap-3">
            <ComingSoonButton className="text-label">{ABOUT_HERO.assessmentCta}</ComingSoonButton>
            <ButtonLink
              href={`#${PHYSICIAN_SECTION_ID}`}
              variant="secondary"
              size="md"
              className="w-46 border-subtle text-label"
            >
              {ABOUT_HERO.physicianCta}
            </ButtonLink>
          </div>
        </div>

        <div className="relative aspect-28/27 w-full max-w-140 shrink-0 self-center lg:max-w-110 xl:max-w-140">
          <div className="absolute top-0 right-0 aspect-21/26 w-3/4 overflow-hidden rounded-3xl">
            <Image
              src={DOCTOR_IMAGE}
              alt={ABOUT_HERO.doctorImageAlt}
              fill
              preload
              sizes="(min-width: 75rem) 26rem, 75vw"
              className="object-cover object-top"
            />
            <p className="absolute right-6 bottom-6 flex flex-col rounded-lg bg-background px-4 py-4">
              <span className="text-body-md font-semibold text-foreground">
                {ABOUT_HERO.doctorName}
              </span>
              <span className="mt-1 text-caption text-muted">{ABOUT_HERO.doctorRole}</span>
            </p>
          </div>
          {/* Framed in the page colour, so it looks cut into the photo behind it. */}
          <div className="absolute -bottom-2 -left-2 aspect-4/3 w-1/2 overflow-hidden rounded-3xl border-8 border-surface">
            <Image
              src={GROUP_IMAGE}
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
