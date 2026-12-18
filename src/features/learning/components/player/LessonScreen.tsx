'use client';

import { useRouter } from 'next/navigation';
import { useState } from 'react';

import { Button } from '@/components/ui/Button';
import { ButtonLink } from '@/components/ui/ButtonLink';
import { ArrowLeftIcon, ArrowRightIcon } from '@/components/ui/icons';
import { Markdown } from '@/components/ui/Markdown';
import { useToast } from '@/components/ui/ToastProvider';
import { useRequireAccount } from '@/hooks/useRequireAccount';

import { lessonHref, lessonKindLabel, unlockHref } from '../../course-format';
import { useCourse, useLesson } from '../../hooks/useLearning';
import { useCompleteLesson, useProgressSaver } from '../../hooks/useLessonWork';
import { useVimeoPlayer } from '../../hooks/useVimeoPlayer';
import type { Certificate, Lesson } from '../../schemas';
import { CourseOutline } from '../CourseOutline';
import { LessonProblem } from './LessonProblem';
import { LessonTabs, type LessonTab } from './LessonTabs';
import { LessonVideo } from './LessonVideo';
import { NotesTab } from './NotesTab';
import { PlayerHeader } from './PlayerHeader';
import { PlayerSkeleton } from './PlayerSkeleton';
import { ProgressPanel } from './ProgressPanel';
import { ResourcesTab } from './ResourcesTab';
import { TranscriptTab } from './TranscriptTab';

/**
 * "Mark as watched · Next", "Next lesson", "Unlock the course" (a watched preview whose next lesson
 * is locked) or, on the last one, "Mark as done".
 */
function nextLabel(data: Lesson) {
  const isReading = data.player === null;
  const next = data.next && !data.next.locked ? data.next : null;
  if (data.completed) return next ? 'Next lesson' : data.next ? 'Unlock the course' : undefined;
  const mark = isReading ? 'Mark as done' : 'Mark as watched';
  return next || data.next ? `${mark} · Next` : mark;
}

/** L·A5 / L·A6 `/learn/:slug/lessons/:id`: one lesson, its notes, transcript and files. */
export function LessonScreen({ slug, lessonId }: { slug: string; lessonId: string }) {
  const router = useRouter();
  const toast = useToast();
  const account = useRequireAccount(lessonHref(slug, lessonId));
  const isSignedIn = Boolean(account.data);
  const course = useCourse(slug, isSignedIn);
  const lesson = useLesson(slug, isSignedIn ? lessonId : undefined);
  const [newCertificate, setNewCertificate] = useState<Certificate>();
  const saver = useProgressSaver(slug, lessonId, {
    isEnabled: lesson.data?.saveProgress !== false,
    onCertificate: setNewCertificate,
  });
  const control = useVimeoPlayer(saver);
  const complete = useCompleteLesson(slug, lessonId);

  const data = lesson.data;
  const detail = course.data;
  const certificate = newCertificate ?? detail?.certificate;

  function goNext() {
    if (!data) return;
    const next = data.next;
    const go = () => {
      if (next && !next.locked) router.push(lessonHref(slug, next.id));
      else if (next?.locked) router.push(unlockHref(slug));
    };
    if (data.completed) return go();
    complete.mutate(undefined, {
      onSuccess: (result) => {
        if (result.certificate) {
          setNewCertificate(result.certificate);
          toast.show({ title: 'Course complete', description: 'Your certificate is ready.' });
        }
        go();
      },
      onError: () =>
        toast.show({
          title: "That lesson wasn't marked as done",
          description: 'Please check your connection and try again.',
        }),
    });
  }

  function content() {
    if (lesson.error)
      return (
        <LessonProblem slug={slug} error={lesson.error} onRetry={() => void lesson.refetch()} />
      );
    if (!data) return <PlayerSkeleton />;
    const header = data.lesson;
    const label = nextLabel(data);
    const isVideo = data.player !== null;
    const tabs: LessonTab[] = [
      ...(isVideo && data.body
        ? [{ id: 'overview', label: 'Overview', content: <Markdown source={data.body} /> }]
        : []),
      {
        id: 'notes',
        label: data.tabs?.notes ? `Notes · ${data.tabs.notes}` : 'Notes',
        content: (
          <NotesTab slug={slug} lessonId={lessonId} control={isVideo ? control : undefined} />
        ),
      },
      ...(isVideo && data.tabs?.transcriptLines
        ? [
            {
              id: 'transcript',
              label: 'Transcript',
              content: <TranscriptTab slug={slug} lessonId={lessonId} control={control} />,
            },
          ]
        : []),
      ...(data.tabs?.resources || detail?.includes.workbook
        ? [
            {
              id: 'resources',
              label: data.tabs?.resources ? `Resources · ${data.tabs.resources}` : 'Resources',
              content: (
                <ResourcesTab
                  slug={slug}
                  lessonId={lessonId}
                  hasWorkbook={Boolean(detail?.includes.workbook && detail.access.hasAccess)}
                />
              ),
            },
          ]
        : []),
    ];

    return (
      <div className="grid gap-8 lg:grid-cols-[minmax(0,1fr)_24rem] lg:items-start">
        <div className="min-w-0">
          {data.player ? (
            <LessonVideo
              embedUrl={data.player.embedUrl}
              title={`${header.number} ${header.title}`}
              label={`${header.number} ${header.title}`}
              control={control}
            />
          ) : (
            <article
              aria-label="Reading"
              className="rounded-lg border border-border bg-background p-6 md:p-10"
            >
              {data.body ? (
                <Markdown source={data.body} />
              ) : (
                <p className="text-muted">This reading is empty.</p>
              )}
            </article>
          )}
          <div className="mt-6 flex flex-col gap-4 md:flex-row md:items-end md:justify-between">
            <div>
              <p className="text-overline text-accent uppercase">
                Lesson {header.number} · {lessonKindLabel(header.kind)} · {header.minutes} min
              </p>
              <h1 className="mt-2 text-h2 text-heading md:text-h1">{header.title}</h1>
            </div>
            <div className="flex shrink-0 flex-col-reverse gap-3 md:flex-row">
              {data.previous && !data.previous.locked && (
                <ButtonLink href={lessonHref(slug, data.previous.id)} variant="secondary" size="sm">
                  <ArrowLeftIcon className="size-4" />
                  Previous
                </ButtonLink>
              )}
              {label && (
                <Button
                  size="sm"
                  onClick={goNext}
                  isLoading={complete.isPending}
                  loadingLabel="Saving…"
                >
                  {label}
                  {(data.next || !data.completed) && <ArrowRightIcon className="size-4" />}
                </Button>
              )}
            </div>
          </div>
          <LessonTabs tabs={tabs} label="Lesson" />
        </div>
        <aside className="flex flex-col gap-6 lg:sticky lg:top-6">
          {detail?.progress && detail.access.hasAccess && (
            <ProgressPanel progress={detail.progress} certificate={certificate} />
          )}
          {detail && <CourseOutline course={detail} playingId={lessonId} isCompact />}
        </aside>
      </div>
    );
  }

  return (
    <>
      <PlayerHeader
        slug={slug}
        courseTitle={detail?.title ?? data?.course?.title}
        lesson={data?.lesson}
        progress={detail?.access.hasAccess ? detail.progress : undefined}
      />
      <main className="flex-1 px-4 pt-6 pb-16 md:px-8">{content()}</main>
    </>
  );
}
