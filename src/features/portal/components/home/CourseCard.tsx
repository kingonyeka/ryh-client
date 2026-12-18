import photo from '@/assets/portal/complete-course.jpg';
import { Badge } from '@/components/ui/Badge';
import { ContentImage } from '@/components/ui/ContentImage';
import { PlayIcon } from '@/components/ui/icons';
import { ProgressBar } from '@/components/ui/ProgressBar';
import type { Enrolment } from '@/features/enrollment';
import { courseHref, lessonHref, type ContinueLesson, type MyCourses } from '@/features/learning';
import { tourTarget } from '@/features/tour';

import { UPCOMING_PAGES } from '../../constants';
import { PortalAction } from './PortalAction';

const TITLE_ID = 'your-course-title';
const PERCENT = 100;
const VIDEO = 'video';

/** "Continue where you left off": the next lesson of the course in progress. */
function ContinueRow({ current }: { current: ContinueLesson }) {
  const { lesson } = current;
  const isVideo = lesson.kind === VIDEO;

  return (
    <div className="mt-5 flex flex-col gap-4 rounded-lg bg-surface p-4 md:flex-row md:items-center md:gap-5">
      <div className="relative aspect-video w-full shrink-0 overflow-hidden rounded-lg md:aspect-auto md:h-25 md:w-44">
        {/* The same photo for every lesson: course thumbnails come from hosts we don't allow. */}
        <ContentImage
          src={photo}
          alt=""
          fill
          sizes="(min-width: 768px) 176px, 100vw"
          className="object-cover object-right"
        />
        {isVideo && (
          <span
            aria-hidden="true"
            className="absolute top-1/2 left-1/2 flex size-9 -translate-1/2 items-center justify-center rounded-full bg-background text-primary"
          >
            <PlayIcon className="size-4" fill="currentColor" />
          </span>
        )}
      </div>
      <div className="min-w-0 flex-1">
        <p className="text-overline text-muted uppercase">Continue where you left off</p>
        <p className="mt-1 text-body-lg font-semibold text-heading">{lesson.title}</p>
        <p className="mt-1 text-body text-muted">
          Lesson {lesson.number} · {isVideo ? 'Video' : 'Reading'} · {lesson.minutes} min
        </p>
      </div>
      <PortalAction href={lessonHref(current.course.slug, lesson.id)} className="md:px-5">
        Resume
      </PortalAction>
    </div>
  );
}

function courseProgress(enrolment?: Enrolment | null, current?: ContinueLesson | null) {
  if (enrolment) {
    const { started, week, of, percent } = enrolment.progress;
    return started ? { label: `Week ${week} of ${of}`, percent } : undefined;
  }
  if (!current) return undefined;
  const { completedLessons, totalLessons, percent } = current.progress;
  return { label: `${completedLessons} of ${totalLessons} lessons`, percent };
}

type CourseCardProps = { enrolment?: Enrolment | null; courses?: MyCourses };

/** D·01 / D·02 "Your course": the 12-week program, or the self-paced course in progress. */
export function CourseCard({ enrolment, courses }: CourseCardProps) {
  const current = courses?.continue;
  const course = current?.course ?? courses?.inProgress[0];
  const title = enrolment?.program.title ?? course?.title;
  if (!title) return null;

  const progress = courseProgress(enrolment, current);
  const startsInDays = enrolment?.progress.startsInDays;

  return (
    <section
      aria-labelledby={TITLE_ID}
      {...tourTarget('course-card')}
      className="min-w-0 rounded-lg border border-border bg-background p-5 md:p-8"
    >
      <div className="flex flex-wrap items-center justify-between gap-x-4 gap-y-2">
        <div>
          <p className="text-overline text-accent uppercase">Your course</p>
          <h2 id={TITLE_ID} className="mt-1 text-h3 text-heading md:text-h2">
            {title}
          </h2>
        </div>
        {typeof startsInDays === 'number' ? (
          <Badge tone="info" className="rounded-full px-3 py-1 font-semibold">
            Starts in {startsInDays} {startsInDays === 1 ? 'day' : 'days'}
          </Badge>
        ) : (
          <PortalAction
            href={enrolment ? UPCOMING_PAGES.program : course && courseHref(course.slug)}
            variant="tertiary"
            className="-ml-4 md:ml-0 md:px-5"
          >
            View course
          </PortalAction>
        )}
      </div>
      {progress && (
        <div className="mt-4 flex items-center gap-4">
          <span className="shrink-0 text-label text-heading">{progress.label}</span>
          <ProgressBar
            value={progress.percent}
            max={PERCENT}
            label={`${title} progress`}
            valueText={`${progress.label}, ${progress.percent}%`}
            className="h-2 flex-1 bg-navy-100"
          />
          <span aria-hidden="true" className="shrink-0 text-label text-accent">
            {progress.percent}%
          </span>
        </div>
      )}
      {current && <ContinueRow current={current} />}
    </section>
  );
}
