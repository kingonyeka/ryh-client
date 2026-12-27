import {
  CertificateIcon,
  CheckCircleIcon,
  ClockIcon,
  LayersIcon,
  LockIcon,
} from '@/components/ui/icons';

import { courseKindLabel, formatMinutes, lessonCounts } from '../course-format';
import type { CourseDetail } from '../schemas';

/** "Locked · 2 free preview lessons", or "Included with your program" (BC·01, BC·04). */
function accessTag(course: CourseDetail) {
  if (course.access.source === 'program') return { text: 'Included with your program' };
  if (course.access.hasAccess) return undefined;
  const previews = course.freePreviews;
  return {
    text: previews
      ? `Locked · ${previews} free preview ${previews === 1 ? 'lesson' : 'lessons'}`
      : 'Locked',
    isLocked: true,
  };
}

/** Under the picture (BC·01–04): the kind, the title, what it's about and what it takes. */
export function CourseAbout({ course }: { course: CourseDetail }) {
  const tag = accessTag(course);
  return (
    <>
      <div className="mt-8 flex flex-wrap items-center gap-3">
        <span className="rounded-sm bg-orange-50 px-2 py-1 text-overline text-accent uppercase">
          {courseKindLabel(course)}
        </span>
        {tag && (
          <span
            className={
              tag.isLocked
                ? 'inline-flex items-center gap-1 rounded-sm border border-border bg-background px-2 py-1 text-caption font-semibold text-heading'
                : 'text-caption font-semibold text-heading'
            }
          >
            {tag.isLocked && <LockIcon aria-hidden="true" className="size-3" />}
            {tag.text}
          </span>
        )}
      </div>
      <h1 className="mt-4 text-h1-mobile text-heading md:text-h1">{course.title}</h1>
      {(course.description ?? course.subtitle) && (
        <p className="mt-4 text-body-lg text-muted">{course.description ?? course.subtitle}</p>
      )}
      <ul className="mt-2 flex flex-wrap gap-x-6 gap-y-2 text-body text-muted">
        <li className="flex items-center gap-2">
          <LayersIcon aria-hidden="true" className="size-4" />
          {lessonCounts({ modules: course.modules.length, lessons: course.lessons })}
        </li>
        <li className="flex items-center gap-2">
          <ClockIcon aria-hidden="true" className="size-4" />
          {formatMinutes(course.minutes)}
        </li>
        {course.includes.certificate && (
          <li className="flex items-center gap-2">
            <CertificateIcon aria-hidden="true" className="size-4" />
            Certificate when you finish
          </li>
        )}
      </ul>
      {course.learnPoints.length > 0 && (
        <section
          aria-labelledby="learn-points"
          className="mt-8 rounded-lg border border-border bg-background p-6"
        >
          <h2 id="learn-points" className="text-h3 text-heading">
            What you&apos;ll learn
          </h2>
          <ul className="mt-4 grid gap-x-8 gap-y-4 md:grid-cols-2">
            {course.learnPoints.map((point) => (
              <li key={point} className="flex items-start gap-3 text-body text-foreground">
                <CheckCircleIcon className="mt-0.5 size-5 shrink-0 text-success-800" />
                {point}
              </li>
            ))}
          </ul>
        </section>
      )}
    </>
  );
}
