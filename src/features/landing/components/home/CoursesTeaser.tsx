import type { ComponentType } from 'react';

import { ButtonLink } from '@/components/ui/ButtonLink';
import {
  BookIcon,
  CardIcon,
  ClockIcon,
  HeadphonesIcon,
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
import { SectionHeader } from '../shared/SectionHeader';

import { CourseTeaserCard } from './CourseTeaserCard';

const TITLE_ID = 'courses-teaser-title';

const INCLUSION_ICONS: Record<CourseInclusion, ComponentType<IconProps>> = {
  preview: PlaySquareIcon,
  devices: VideoIcon,
  audio: HeadphonesIcon,
  workbook: BookIcon,
  lifetime: ClockIcon,
  credit: CardIcon,
};

const COURSES = COURSES_TEASER.courseIds.flatMap((id) => {
  const course = COURSE_CARDS.find((card) => card.id === id);
  return course ? [course] : [];
});

/** A1 "Learn at your own pace.": two self-paced courses and what every course includes. */
export function CoursesTeaser() {
  return (
    <section aria-labelledby={TITLE_ID} className="bg-surface">
      <div className="mx-auto max-w-360 px-6 py-16 md:px-10 md:py-20 lg:px-20 lg:py-24 3xl:max-w-400">
        <SectionHeader
          eyebrow={COURSES_TEASER.eyebrow}
          title={COURSES_TEASER.title}
          intro={COURSES_TEASER.intro}
          titleId={TITLE_ID}
          eyebrowClassName="text-orange-800"
          titleClassName="text-navy-800"
          introClassName="max-w-260"
        />
        <ul className="mt-8 grid gap-6 md:grid-cols-2 lg:grid-cols-3">
          {COURSES.map((course) => (
            <li key={course.id} data-reveal>
              <CourseTeaserCard course={course} actionLabel={COURSES_TEASER.action} />
            </li>
          ))}
          <li data-reveal className="md:col-span-2 lg:col-span-1">
            <div className="flex h-full flex-col rounded-2xl bg-navy-900 p-6 shadow-raised md:p-8">
              <h3 className="text-h1-mobile text-on-brand">{COURSES_TEASER.includesTitle}</h3>
              {/* Two columns on tablets, as drawn. */}
              <ul className="mt-5 grid gap-x-8 gap-y-3 text-body-compact text-on-brand md:grid-cols-2 lg:grid-cols-1">
                {COURSE_INCLUSIONS.map(({ id, label }) => {
                  const Icon = INCLUSION_ICONS[id];
                  return (
                    <li key={id} className="flex items-start gap-3">
                      <Icon className="size-5 shrink-0 text-on-brand" />
                      <span>{label}</span>
                    </li>
                  );
                })}
              </ul>
              <div className="mt-auto pt-8">
                {/* Navy text on the orange, as drawn (better contrast than white). */}
                <ButtonLink
                  href={MARKETING_ROUTES.courses}
                  size="md"
                  isFullWidth
                  className="text-label text-navy-950"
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
