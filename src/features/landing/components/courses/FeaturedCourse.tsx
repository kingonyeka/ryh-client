import Image from 'next/image';
import type { ComponentType } from 'react';

import {
  ClockIcon,
  PlayCircleIcon,
  PlayIcon,
  StarIcon,
  type IconProps,
} from '@/components/ui/icons';
import { PriceText } from '@/features/checkout';
import { cn } from '@/lib/utils';

import { FEATURED_COURSE } from '../../content/courses';
import { CTA_HALF, CtaPair } from '../shared/CtaPair';

import { CoursePreviewButton } from './CoursePreviewButton';

const FACT_ICONS: readonly ComponentType<IconProps>[] = [PlayCircleIcon, ClockIcon, StarIcon];

/** The Complete Metabolic Course, featured: photo with a free preview, details and price. */
export function FeaturedCourse() {
  const course = FEATURED_COURSE;

  return (
    <article
      aria-labelledby="featured-course-title"
      data-reveal
      className="mt-12 grid overflow-hidden rounded-xl lg:mt-14 lg:grid-cols-2"
    >
      <div className="relative aspect-4/3 lg:aspect-auto">
        <Image
          placeholder="blur"
          src={course.image.src}
          alt={course.image.alt}
          fill
          loading="eager"
          sizes="(min-width: 75rem) 40rem, 100vw"
          className="object-cover"
        />
        <span className="absolute top-6 left-6 flex h-8 items-center rounded-md bg-background px-3 text-caption font-semibold text-action-text">
          {course.badge}
        </span>
        <CoursePreviewButton
          slug={course.slug}
          className="absolute inset-0 m-auto size-18 rounded-full px-0"
        >
          <PlayIcon className="size-7" />
          <span className="sr-only">{course.playLabel}</span>
        </CoursePreviewButton>
      </div>
      <div className="bg-brand-deep px-6 py-10 md:px-12 md:py-12">
        <p className="text-eyebrow text-primary uppercase">{course.eyebrow}</p>
        <h2 id="featured-course-title" className="mt-5 text-h1 text-on-brand md:text-display-d7">
          {course.title}
        </h2>
        <p className="mt-6 text-body-md text-on-brand-muted">{course.description}</p>
        <ul className="mt-3 flex flex-wrap gap-x-6 gap-y-2">
          {course.facts.map((fact, index) => {
            const Icon = FACT_ICONS[index] ?? PlayCircleIcon;

            return (
              <li key={fact} className="flex items-center gap-2 text-body-compact text-on-brand">
                <Icon className="size-4 text-primary" />
                {fact}
              </li>
            );
          })}
        </ul>
        <p className="mt-8 flex items-baseline gap-6 text-on-brand">
          <span className="text-body-md font-semibold">Price:</span>
          <span className="text-tagline">
            <PriceText text={`{${course.price}}`} />
          </span>
        </p>
        <CtaPair className="mt-8 md:gap-4">
          <CoursePreviewButton
            slug={course.slug}
            isPageOnly
            className={cn(CTA_HALF, 'min-h-12 text-label md:h-10 md:w-46 md:px-4')}
          >
            {course.startCta}
          </CoursePreviewButton>
          <CoursePreviewButton
            slug={course.slug}
            variant="secondary"
            className={cn(
              CTA_HALF,
              'min-h-12 border-transparent text-label md:h-10 md:w-46 md:px-4',
            )}
          >
            {course.previewCta}
          </CoursePreviewButton>
        </CtaPair>
      </div>
    </article>
  );
}
