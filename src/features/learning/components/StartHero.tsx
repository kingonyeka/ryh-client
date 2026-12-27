import { ButtonLink } from '@/components/ui/ButtonLink';
import { PlayIcon } from '@/components/ui/icons';

import { courseHref } from '../course-format';
import type { CourseCard } from '../schemas';
import { CourseImage } from './CourseImage';

const TITLE_ID = 'learn-start-title';
export const COURSE_LIST_ID = 'course-list';

/** LV·06: what Learn is, and a free introduction to start with. */
export function StartHero({ featured }: { featured: CourseCard | undefined }) {
  const introHref = featured ? courseHref(featured.slug) : undefined;

  return (
    <section
      aria-labelledby={TITLE_ID}
      className="grid items-center gap-8 rounded-lg bg-brand-deep p-6 md:p-12 lg:grid-cols-2"
    >
      <div>
        <p className="inline-block rounded-md bg-brand-raised px-3 py-1 text-caption font-bold text-on-brand uppercase">
          Learn with Dr. Dieter
        </p>
        <h2 id={TITLE_ID} className="mt-6 text-h1-mobile text-on-brand md:text-display">
          Understand why your weight is stuck,{' '}
          <span className="text-primary">one short lesson at a time.</span>
        </h2>
        <p className="mt-4 max-w-130 text-body-lg text-on-brand-muted">
          Every course opens with a free introduction. Watch it, then unlock the rest with one
          payment and learn at your own pace.
        </p>
        <div className="mt-8 flex flex-col gap-3 md:flex-row">
          {introHref && <ButtonLink href={introHref}>Watch a free intro</ButtonLink>}
          <ButtonLink href={`#${COURSE_LIST_ID}`} variant="secondary">
            Browse courses
          </ButtonLink>
        </div>
      </div>
      {featured && introHref && (
        <div className="relative aspect-video overflow-hidden rounded-lg">
          <CourseImage course={featured} sizes="(min-width: 1200px) 548px, 100vw" priority />
          <span className="absolute top-4 left-4 rounded-md bg-background px-2 py-1 text-caption font-bold text-accent uppercase">
            Free intro
          </span>
          <ButtonLink
            href={introHref}
            size="sm"
            className="absolute top-1/2 left-1/2 -translate-1/2 gap-2"
            aria-label={`Play the free intro to ${featured.title}`}
          >
            <PlayIcon className="size-4" fill="currentColor" />
            Play free intro
          </ButtonLink>
        </div>
      )}
    </section>
  );
}
