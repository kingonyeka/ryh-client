'use client';

import Link from 'next/link';
import { useRouter, useSearchParams } from 'next/navigation';
import { useRef } from 'react';

import { Alert } from '@/components/ui/Alert';
import { Button } from '@/components/ui/Button';
import { CheckIcon } from '@/components/ui/icons';
import { CHECKOUT_CURRENCY, useProducts } from '@/features/checkout';
import { PROGRAM_SLUG } from '@/features/enrollment';
import { useRequireAccount } from '@/hooks/useRequireAccount';
import { getErrorCode } from '@/lib/api-client';
import { BackLink } from '@/components/ui/BackLink';
import { useBackTarget } from '@/hooks/usePageHistory';

import {
  courseHref,
  courseKindLabel,
  courseMeta,
  lessonHref,
  outlineCounts,
} from '../course-format';
import { courseProduct, coursePrice } from '../course-price';
import { useCourse, useLesson } from '../hooks/useLearning';
import { useProgressSaver } from '../hooks/useLessonWork';
import { useVimeoPlayer } from '../hooks/useVimeoPlayer';
import type { CourseDetail } from '../schemas';
import { CourseOutline } from './CourseOutline';
import { isPlayable } from './OutlineLessonRow';
import { CourseSidebar } from './CourseSidebar';
import { CourseSkeleton } from './CourseSkeleton';
import { ContinuePanel } from './ContinuePanel';
import { CourseVideo } from './CourseVideo';

const LESSON_PARAM = 'lesson';
const NOT_FOUND = 'course_not_found';

/**
 * The preview to play at the top: the one asked for, else the first not yet watched. Someone who
 * has the course gets the lesson player instead.
 */
function pickPreview(course: CourseDetail, asked: string | null) {
  if (course.access.hasAccess) return undefined;
  const playable = course.modules.flatMap((module) => module.lessons).filter(isPlayable);
  return (
    playable.find((lesson) => lesson.id === asked) ??
    playable.find((lesson) => !lesson.completed) ??
    playable[0]
  );
}

/** L·A2: a course, its free previews playing at the top, and what it takes to unlock it. */
export function CourseScreen({ slug }: { slug: string }) {
  // Learn, Home, a certificate or a report can open a course: Back returns there (newest fixes).
  const back = useBackTarget({ href: '/learn', label: 'Learn' });
  const router = useRouter();
  const asked = useSearchParams().get(LESSON_PARAM);
  const account = useRequireAccount(courseHref(slug));
  const course = useCourse(slug, Boolean(account.data));
  const products = useProducts();
  const currency = CHECKOUT_CURRENCY;
  const playerRef = useRef<HTMLDivElement>(null);
  const playing = course.data ? pickPreview(course.data, asked) : undefined;
  const lesson = useLesson(slug, playing?.id);
  // Watching a preview counts too ("Your 2 preview lessons are already marked as watched").
  const saver = useProgressSaver(slug, playing?.id ?? '', {
    isEnabled: Boolean(playing) && lesson.data?.saveProgress !== false,
    onCertificate: () => undefined,
  });
  const control = useVimeoPlayer(saver);

  function play(lessonId: string) {
    router.replace(`?${LESSON_PARAM}=${encodeURIComponent(lessonId)}`, { scroll: false });
    // Smooth unless motion is reduced (globals.css).
    playerRef.current?.scrollIntoView({ block: 'start' });
  }

  function content() {
    if (getErrorCode(course.error) === NOT_FOUND) {
      return (
        <Alert tone="warning" title="We couldn't find this course" className="mt-6 max-w-140">
          It may have been taken down.{' '}
          <Link href="/learn" className="font-bold underline">
            See every course
          </Link>
        </Alert>
      );
    }
    if (course.isLoadingError) {
      return (
        <Alert tone="error" title="We couldn't load this course" className="mt-6 max-w-140">
          Please check your connection and try again.
          <Button
            variant="secondary"
            size="md"
            className="mt-3 flex"
            onClick={() => void course.refetch()}
          >
            Try again
          </Button>
        </Alert>
      );
    }
    if (!course.data) return <CourseSkeleton />;

    const data = course.data;
    const previews = data.modules
      .flatMap((m) => m.lessons)
      .filter((l) => l.freePreview && isPlayable(l));
    const nextPreview =
      previews[(previews.findIndex((l) => l.id === playing?.id) + 1) % previews.length];
    const product = courseProduct(products.data, data);
    const resume = data.progress?.nextLessonId;
    const counts = outlineCounts(data);
    const tags = [
      // One chip each, as drawn: "13 modules", "48 lessons", "6h 40m".
      ...courseMeta(counts).split(' · '),
      data.includes.hasTranscripts && 'Captions',
      data.includes.hasTranscripts && 'Transcripts',
      'Certificate',
    ];

    return (
      // Three parts, so phones get the price right under the title, not after the outline.
      <div className="mt-6 grid gap-8 lg:grid-cols-[minmax(0,1fr)_23.75rem] lg:items-start">
        <div className="min-w-0 lg:col-start-1 lg:row-start-1">
          <div ref={playerRef} className="scroll-mt-24">
            {data.access.hasAccess ? (
              <ContinuePanel course={data} href={resume ? lessonHref(slug, resume) : undefined} />
            ) : (
              <CourseVideo
                lesson={lesson.data}
                isLoading={lesson.isLoading}
                error={lesson.error}
                control={control}
              />
            )}
          </div>
          <p className="mt-8 text-overline text-accent uppercase">{courseKindLabel(data)}</p>
          <h1 className="mt-2 text-h1-mobile text-heading md:text-h1">{data.title}</h1>
          {(data.description ?? data.subtitle) && (
            <p className="mt-3 text-body-lg text-muted">{data.description ?? data.subtitle}</p>
          )}
          <ul className="mt-4 flex flex-wrap gap-2">
            {tags.filter(Boolean).map((tag) => (
              <li
                key={String(tag)}
                className="rounded-full bg-background px-3 py-1 text-caption font-semibold text-heading"
              >
                {tag}
              </li>
            ))}
          </ul>
        </div>
        <div className="lg:sticky lg:top-24 lg:col-start-2 lg:row-span-2 lg:row-start-1">
          <CourseSidebar
            course={data}
            price={coursePrice(products.data, data, currency)}
            isPlayingPreview={Boolean(playing?.freePreview) && !data.access.hasAccess}
            onNextPreview={
              nextPreview && nextPreview.id !== playing?.id ? () => play(nextPreview.id) : undefined
            }
            continueHref={resume ? lessonHref(slug, resume) : undefined}
            creditNote={
              product?.creditFor?.includes(PROGRAM_SLUG)
                ? 'Counts toward the 12-Week Program if you join later'
                : undefined
            }
          />
        </div>
        <div className="min-w-0 lg:col-start-1 lg:row-start-2">
          {data.learnPoints.length > 0 && (
            <section
              aria-labelledby="learn-points"
              className="mt-8 rounded-lg border border-border bg-background p-6"
            >
              <h2 id="learn-points" className="text-h3 text-heading">
                What you&apos;ll learn
              </h2>
              <ul className="mt-4 grid gap-3 md:grid-cols-2">
                {data.learnPoints.map((point) => (
                  <li key={point} className="flex items-start gap-3 text-body text-foreground">
                    <CheckIcon className="mt-1 size-4 shrink-0 text-success-800" />
                    {point}
                  </li>
                ))}
              </ul>
            </section>
          )}
          <CourseOutline
            course={data}
            playingId={playing?.id}
            onPlay={data.access.hasAccess ? undefined : play}
          />
        </div>
      </div>
    );
  }

  return (
    <main className="flex-1 px-6 pt-8 pb-10 md:px-8 lg:px-20 lg:pt-10">
      <div className="mx-auto w-full max-w-7xl">
        <BackLink {...back} className="mb-4" />
        <nav aria-label="Breadcrumb" className="text-body-sm text-muted">
          <Link
            href="/learn"
            className="rounded-sm hover:underline focus-visible:outline-2 focus-visible:outline-focus"
          >
            Learn
          </Link>
          <span aria-hidden="true"> / </span>
          <span aria-current="page" className="font-semibold text-heading">
            {course.data?.title ?? 'Course'}
          </span>
        </nav>
        {content()}
      </div>
    </main>
  );
}
