import Link from 'next/link';

import { Alert } from '@/components/ui/Alert';
import { Button } from '@/components/ui/Button';
import { ButtonLink } from '@/components/ui/ButtonLink';
import { getErrorCode } from '@/lib/api-client';

import { courseHref, unlockHref } from '../../course-format';

type LessonProblemProps = { slug: string; error: unknown; onRetry: () => void };

/** A lesson that can't be shown: locked, gone, its video not ready, or no connection. */
export function LessonProblem({ slug, error, onRetry }: LessonProblemProps) {
  const back = (
    <Link href={courseHref(slug)} className="font-bold underline">
      Back to the course
    </Link>
  );

  switch (getErrorCode(error)) {
    case 'course_locked':
      return (
        <div className="mx-auto max-w-140 rounded-lg border border-border bg-background p-8 text-center">
          <h1 className="text-h2 text-heading">This lesson is part of the full course</h1>
          <p className="mt-3 text-body text-muted">
            Unlock the course to watch it, with every other lesson, for good.
          </p>
          <div className="mt-6 flex flex-col justify-center gap-3 md:flex-row">
            <ButtonLink href={unlockHref(slug)}>Unlock the course</ButtonLink>
            <ButtonLink href={courseHref(slug)} variant="secondary">
              Back to the course
            </ButtonLink>
          </div>
        </div>
      );
    case 'video_not_ready':
      return (
        <Alert
          tone="info"
          title="This lesson's video is still being prepared"
          className="mx-auto max-w-140"
        >
          Please try again later. {back}
        </Alert>
      );
    case 'lesson_not_found':
    case 'course_not_found':
      return (
        <Alert tone="warning" title="We couldn't find this lesson" className="mx-auto max-w-140">
          It may have moved. {back}
        </Alert>
      );
    default:
      return (
        <Alert tone="error" title="We couldn't load this lesson" className="mx-auto max-w-140">
          Please check your connection and try again.
          <Button variant="secondary" size="md" className="mt-3 flex" onClick={onRetry}>
            Try again
          </Button>
        </Alert>
      );
  }
}
