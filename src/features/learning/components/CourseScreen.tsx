'use client';

import Link from 'next/link';
import { useRouter, useSearchParams } from 'next/navigation';
import { useRef, useState } from 'react';

import { Alert } from '@/components/ui/Alert';
import { BackLink } from '@/components/ui/BackLink';
import { Button } from '@/components/ui/Button';
import { CHECKOUT_CURRENCY, useProducts } from '@/features/checkout';
import { useBackTarget } from '@/hooks/usePageHistory';
import { useNow } from '@/hooks/useNow';
import { useAccount } from '@/hooks/useAccount';
import { getErrorCode } from '@/lib/api-client';
import { SIGNED_OUT_ROUTE } from '@/lib/auth';
import { withNext } from '@/lib/next-path';

import { ANY_PREVIEW, courseHref, LESSON_PARAM, lessonHref, unlockHref } from '../course-format';
import { coursePlans, PAY_IN_FULL, PLAN_PARAM } from '../course-plans';
import { courseProduct } from '../course-price';
import { useCourse, useLesson } from '../hooks/useLearning';
import { useProgressSaver } from '../hooks/useLessonWork';
import { useVimeoPlayer } from '../hooks/useVimeoPlayer';
import type { CourseDetail } from '../schemas';
import { CourseAbout } from './CourseAbout';
import { CourseHero } from './CourseHero';
import { CourseModules } from './CourseModules';
import { CourseSidebar } from './CourseSidebar';
import { CourseSkeleton } from './CourseSkeleton';
import { CourseVideo } from './CourseVideo';
import { isPlayable } from './OutlineLessonRow';

const NOT_FOUND = 'course_not_found';
const LEARN = { href: '/learn', label: 'Learn' };
const PUBLIC_COURSES = { href: '/courses', label: 'Courses' };

const lessonsOf = (course: CourseDetail) => course.modules.flatMap((module) => module.lessons);

/** The preview on the picture: the first not yet watched (BC·01 "Play free preview · 1.1"). */
function firstPreview(course: CourseDetail) {
  const playable = lessonsOf(course).filter(isPlayable);
  return playable.find((lesson) => !lesson.completed) ?? playable[0];
}

/** BC·01–04: a course, its free previews, and how to buy it (or the way in once it's theirs). */
export function CourseScreen({ slug }: { slug: string }) {
  const router = useRouter();
  const asked = useSearchParams().get(LESSON_PARAM);
  // Anyone may look and watch the previews; signed in, it also says what they have. So it waits
  // until that's known.
  const account = useAccount();
  const course = useCourse(slug, !account.isPending);
  // Learn, Home, a certificate or a report can open a course: Back returns there. Learn itself is
  // for members, so visitors go to the public list.
  const home = account.data === null ? PUBLIC_COURSES : LEARN;
  const back = useBackTarget(home);
  const products = useProducts();
  const now = useNow();
  const [installments, setInstallments] = useState(PAY_IN_FULL);
  const playerRef = useRef<HTMLDivElement>(null);
  // A preview plays here once asked for (?lesson=); the picture shows until then.
  const playing =
    course.data && !course.data.access.hasAccess
      ? lessonsOf(course.data).find(
          (lesson) => isPlayable(lesson) && (asked === ANY_PREVIEW || lesson.id === asked),
        )
      : undefined;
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
        <Alert tone="warning" title="We couldn't find this course" className="mt-8 max-w-140">
          It may have been taken down.{' '}
          <Link href={home.href} className="font-bold underline">
            See every course
          </Link>
        </Alert>
      );
    }
    if (course.isLoadingError) {
      return (
        <Alert tone="error" title="We couldn't load this course" className="mt-8 max-w-140">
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
    const lessons = lessonsOf(data);
    const resume = lessons.find((l) => l.id === data.progress?.nextLessonId) ?? lessons[0];
    const preview = firstPreview(data);
    const plans = products.data
      ? (coursePlans(courseProduct(products.data, data), CHECKOUT_CURRENCY) ?? null)
      : products.isError
        ? null
        : undefined;
    const isMonthly = installments > PAY_IN_FULL && Boolean(plans?.monthly);
    const buyHref = `${unlockHref(slug)}${isMonthly ? `?${PLAN_PARAM}=${installments}` : ''}`;
    const resumeHref = resume ? lessonHref(slug, resume.id) : undefined;

    return (
      // Three parts, so phones get the price right under the title, not after the outline.
      <div className="mt-8 grid gap-8 lg:grid-cols-[minmax(0,1fr)_25rem] lg:items-start lg:gap-x-10">
        <div className="min-w-0 lg:col-start-1 lg:row-start-1">
          <div ref={playerRef} className="scroll-mt-24">
            {playing ? (
              <CourseVideo
                lesson={lesson.data}
                isLoading={lesson.isLoading}
                error={lesson.error}
                control={control}
              />
            ) : (
              <CourseHero
                course={data}
                preview={
                  !data.access.hasAccess && preview
                    ? { number: preview.number, onPlay: () => play(preview.id) }
                    : undefined
                }
                lesson={
                  data.access.hasAccess && resume && resumeHref
                    ? {
                        number: resume.number,
                        href: resumeHref,
                        isStarted: (data.progress?.completedLessons ?? 0) > 0,
                      }
                    : undefined
                }
              />
            )}
          </div>
          <CourseAbout course={data} />
        </div>
        <div className="lg:sticky lg:top-24 lg:col-start-2 lg:row-span-2 lg:row-start-1">
          <CourseSidebar
            course={data}
            lessonHref={resumeHref}
            plans={plans}
            installments={installments}
            onPick={setInstallments}
            buyHref={buyHref}
            today={now}
          />
          {/* "Your course is ready" emails open this page too, for people who are logged out. */}
          {account.data === null && (
            <p className="mt-4 text-center text-body text-muted">
              Already have this course?{' '}
              <Link
                href={withNext(SIGNED_OUT_ROUTE, courseHref(slug))}
                className="font-bold text-heading underline"
              >
                Log in
              </Link>
            </p>
          )}
        </div>
        <div className="min-w-0 lg:col-start-1 lg:row-start-2">
          <CourseModules course={data} playingId={playing?.id} onPlay={play} />
        </div>
      </div>
    );
  }

  return (
    <main className="flex-1 px-6 pt-8 pb-16 md:px-8 lg:px-page">
      <BackLink {...back} />
      {content()}
    </main>
  );
}
