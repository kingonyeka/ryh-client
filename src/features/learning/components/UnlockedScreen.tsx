'use client';

import { useQuery, useQueryClient } from '@tanstack/react-query';
import { useSearchParams } from 'next/navigation';
import { useEffect, useState } from 'react';

import { Alert } from '@/components/ui/Alert';
import { ButtonLink } from '@/components/ui/ButtonLink';
import { CheckIcon } from '@/components/ui/icons';
import { ProgressBar } from '@/components/ui/ProgressBar';
import { Skeleton, SkeletonGroup } from '@/components/ui/Skeleton';
import { currentAmount, formatPrice, getOrder } from '@/features/checkout';
import { useRequireAccount } from '@/hooks/useRequireAccount';
import { maskEmail } from '@/lib/mask-email';

import { getCourse } from '../api';
import { courseHref, lessonHref, lessonKindLabel, unlockedHref } from '../course-format';
import type { CourseDetail } from '../schemas';
import { CourseImage } from './CourseImage';

// Access arrives by event a second or two after the payment (references/api-reference.md).
const POLL_MS = 2000;
/** Past this, say it's taking longer (still checking). */
export const SLOW_AFTER_MS = 60_000;
const PERCENT = 100;
const CARD_CLASSES =
  'mx-auto w-full max-w-150 rounded-lg border border-border bg-background px-6 py-10 text-center md:px-12';

function nextLesson(course: CourseDetail) {
  const id = course.progress?.nextLessonId;
  return course.modules.flatMap((module) => module.lessons).find((lesson) => lesson.id === id);
}

/** L·A4 `/learn/:slug/unlocked?order=`: paid; opens once the course is theirs. */
export function UnlockedScreen({ slug }: { slug: string }) {
  const queryClient = useQueryClient();
  const orderId = useSearchParams().get('order') ?? undefined;
  const account = useRequireAccount(unlockedHref(slug));
  const course = useQuery({
    queryKey: ['courses', 'detail', slug],
    queryFn: () => getCourse(slug),
    enabled: Boolean(account.data),
    refetchInterval: (query) => (query.state.data?.access.hasAccess ? false : POLL_MS),
  });
  const order = useQuery({
    queryKey: ['order', orderId],
    queryFn: () => getOrder(orderId ?? ''),
    enabled: Boolean(orderId),
  });
  const [isSlow, setIsSlow] = useState(false);
  const isOpen = course.data?.access.hasAccess === true;

  useEffect(() => {
    const timer = setTimeout(() => setIsSlow(true), SLOW_AFTER_MS);
    return () => clearTimeout(timer);
  }, []);

  // Learn, Home and the course page then show it as theirs.
  useEffect(() => {
    if (isOpen) void queryClient.invalidateQueries({ queryKey: ['courses'], refetchType: 'none' });
  }, [isOpen, queryClient]);

  if (!isOpen || !course.data || !account.data) {
    return (
      <main className="flex-1 px-6 py-10 md:px-8 md:py-20">
        <SkeletonGroup label="Unlocking your course" className={CARD_CLASSES}>
          <Skeleton className="mx-auto size-18 rounded-full" />
          <Skeleton className="mx-auto mt-6 h-4 w-40 rounded-sm" />
          <Skeleton className="mx-auto mt-4 h-10 w-64" />
          <Skeleton className="mx-auto mt-4 h-5 w-full rounded-sm" />
          <Skeleton className="mt-6 h-24 w-full" />
          <Skeleton className="mx-auto mt-6 h-14 w-72" />
        </SkeletonGroup>
        {isSlow && (
          <Alert
            tone="info"
            title="This is taking longer than usual"
            className="mx-auto mt-6 max-w-150"
          >
            Your payment went through. We&apos;ll email you as soon as your course is open, or come
            back to it from Learn.
          </Alert>
        )}
      </main>
    );
  }

  const data = course.data;
  const next = nextLesson(data);
  const progress = data.progress;
  const paid = order.data ? formatPrice(currentAmount(order.data), order.data.currency) : undefined;
  const carriesOn = (progress?.completedLessons ?? 0) > 0;

  return (
    <main className="flex-1 px-6 py-10 md:px-8 md:py-20">
      <div className={CARD_CLASSES}>
        <span className="mx-auto flex size-18 items-center justify-center rounded-full bg-success-50 text-success-800">
          <CheckIcon className="size-9" strokeWidth={2.5} />
        </span>
        <p className="mt-6 text-overline text-success-800 uppercase">
          Payment received{paid ? ` · ${paid}` : ''}
        </p>
        <h1 className="mt-4 text-h1-mobile text-heading md:text-h1">
          You&apos;re in, {account.data.firstName}!
        </h1>
        <p className="mx-auto mt-4 max-w-110 text-body-lg text-muted">
          {data.title} is unlocked.{' '}
          {carriesOn ? 'Pick up right where your preview ended.' : 'Start whenever you like.'}
        </p>
        {next && (
          <div className="mt-6 flex items-center gap-4 rounded-lg bg-surface p-4 text-left">
            <div className="relative h-14 w-22 shrink-0 overflow-hidden rounded-md">
              <CourseImage course={data} sizes="88px" />
            </div>
            <div className="min-w-0">
              <p className="text-overline text-accent uppercase">Up next</p>
              <p className="text-title text-heading">
                {next.number} {next.title}
              </p>
              <p className="text-caption text-muted">
                {lessonKindLabel(next.kind)} · {next.minutes} min
              </p>
            </div>
          </div>
        )}
        {progress && (
          <div className="mt-6 text-left">
            <div className="flex justify-between text-caption font-semibold">
              <span className="text-heading">Your progress</span>
              <span className="text-accent">
                {progress.completedLessons} of {progress.totalLessons} · {progress.percent}%
              </span>
            </div>
            <ProgressBar
              value={progress.percent}
              max={PERCENT}
              label="Your progress"
              valueText={`${progress.completedLessons} of ${progress.totalLessons} lessons`}
              className="mt-2"
            />
          </div>
        )}
        <div className="mt-6 flex flex-col justify-center gap-3 md:flex-row">
          <ButtonLink href={next ? lessonHref(slug, next.id) : courseHref(slug)}>
            {next ? `Start lesson ${next.number}` : 'Open the course'}
          </ButtonLink>
          <ButtonLink href="/learn" variant="secondary">
            Go to my learning
          </ButtonLink>
        </div>
        <p className="mt-6 text-caption text-muted">
          Receipt sent to {maskEmail(account.data.email)}
        </p>
      </div>
    </main>
  );
}
