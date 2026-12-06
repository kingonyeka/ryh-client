import type { ComponentType } from 'react';

import { ButtonLink } from '@/components/ui/ButtonLink';
import {
  ClockIcon,
  MicIcon,
  NotesIcon,
  PercentSquareIcon,
  PlaySquareIcon,
  VideoIcon,
  type IconProps,
} from '@/components/ui/icons';

import { MARKETING_ROUTES } from '../../constants';
import { COURSE_CARDS } from '../../content/courses';
import {
  COURSE_INCLUSIONS,
  COURSES_TEASER,
  type CourseInclusion,
} from '../../content/courses-teaser';
import { CourseCard } from '../courses/CourseCard';
import { SectionHeader } from '../shared/SectionHeader';

const TITLE_ID = 'courses-teaser-title';

const INCLUSION_ICONS: Record<CourseInclusion, ComponentType<IconProps>> = {
  preview: PlaySquareIcon,
  devices: VideoIcon,
  audio: MicIcon,
  workbook: NotesIcon,
  lifetime: ClockIcon,
  credit: PercentSquareIcon,
};

const COURSES = COURSES_TEASER.courseIds.flatMap((id) => {
  const course = COURSE_CARDS.find((card) => card.id === id);
  return course ? [course] : [];
});

/** A1 "Learn at your own pace.": two self-paced courses and what every course includes. */
export function CoursesTeaser() {
  return (
    <section aria-labelledby={TITLE_ID} className="bg-background">
      <div className="mx-auto max-w-360 px-6 py-16 md:px-10 lg:px-20 lg:py-24">
        <SectionHeader
          eyebrow={COURSES_TEASER.eyebrow}
          title={COURSES_TEASER.title}
          intro={COURSES_TEASER.intro}
          titleId={TITLE_ID}
          introClassName="max-w-208"
        />
        <ul className="mt-12 grid gap-6 md:grid-cols-2 lg:grid-cols-[39fr_39fr_45fr]">
          {COURSES.map((course) => (
            <li key={course.id}>
              <CourseCard course={course} variant="teaser" actionLabel={COURSES_TEASER.action} />
            </li>
          ))}
          <li className="md:col-span-2 lg:col-span-1">
            <div className="flex h-full flex-col rounded-xl bg-navy-900 px-8 pt-9 pb-8">
              <h3 className="text-h1-mobile text-on-brand">{COURSES_TEASER.includesTitle}</h3>
              <ul className="mt-4 flex flex-col gap-3 text-body-compact text-on-brand">
                {COURSE_INCLUSIONS.map(({ id, label }) => {
                  const Icon = INCLUSION_ICONS[id];
                  return (
                    <li key={id} className="flex items-start gap-2">
                      <Icon className="size-6 text-orange-50" />
                      <span className="py-0.5">{label}</span>
                    </li>
                  );
                })}
              </ul>
              <div className="mt-auto pt-10">
                <ButtonLink
                  href={MARKETING_ROUTES.courses}
                  variant="secondary"
                  size="md"
                  isFullWidth
                  className="border-subtle text-label"
                >
                  {COURSES_TEASER.browse}
                </ButtonLink>
              </div>
            </div>
          </li>
        </ul>
      </div>
    </section>
  );
}
