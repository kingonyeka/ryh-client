'use client';

import { useRouter } from 'next/navigation';
import { useState } from 'react';

import { Markdown } from '@/components/ui/Markdown';
import { useToast } from '@/components/ui/ToastProvider';
import { useRequireAccount } from '@/hooks/useRequireAccount';
import { videoUrlAt } from '@/lib/video-start';

import { lessonHref, unlockHref } from '../../course-format';
import { useCourse, useLesson } from '../../hooks/useLearning';
import { useCompleteLesson, useProgressSaver } from '../../hooks/useLessonWork';
import { useVimeoPlayer } from '../../hooks/useVimeoPlayer';
import type { Certificate, Watch } from '../../schemas';
import { watchFromError, watchHint } from '../../watch-gate';
import { CourseOutline } from '../CourseOutline';
import { LessonHeading } from './LessonHeading';
import { LessonProblem } from './LessonProblem';
import { LessonTabs, type LessonTab } from './LessonTabs';
import { LessonVideo } from './LessonVideo';
import { NotesTab } from './NotesTab';
import { PlayerHeader } from './PlayerHeader';
import { PlayerSkeleton } from './PlayerSkeleton';
import { ProgressPanel } from './ProgressPanel';
import { ResourcesTab } from './ResourcesTab';
import { TranscriptTab } from './TranscriptTab';

type LessonScreenProps = {
  slug: string;
  lessonId: string;
  /** Seconds: opens the video at a note's moment, not where they left off. */
  startAt?: number;
};

/** L·A5 / L·A6 `/learn/:slug/lessons/:id`: one lesson, its notes, transcript and files. */
export function LessonScreen({ slug, lessonId, startAt }: LessonScreenProps) {
  const router = useRouter();
  const toast = useToast();
  const account = useRequireAccount(lessonHref(slug, lessonId));
  const isSignedIn = Boolean(account.data);
  const course = useCourse(slug, isSignedIn);
  const lesson = useLesson(slug, isSignedIn ? lessonId : undefined);
  const [newCertificate, setNewCertificate] = useState<Certificate>();
  // The server's count from the latest save, kept per lesson so the next one starts fresh.
  const [saved, setSaved] = useState<{ lessonId: string; watch: Watch }>();
  const keepWatch = (watch: Watch) => setSaved({ lessonId, watch });
  const saver = useProgressSaver(slug, lessonId, {
    isEnabled: lesson.data?.saveProgress !== false,
    onCertificate: setNewCertificate,
    onWatch: keepWatch,
  });
  const control = useVimeoPlayer(saver);
  const complete = useCompleteLesson(slug, lessonId);

  const data = lesson.data;
  const detail = course.data;
  const watch = saved?.lessonId === lessonId ? saved.watch : data?.watch;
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
      onError: (error) => {
        const left = watchFromError(error);
        if (left) {
          keepWatch(left);
          toast.show({ title: 'Keep watching to finish', description: watchHint(left) });
          return;
        }
        toast.show({
          title: "That lesson wasn't marked as done",
          description: 'Please check your connection and try again.',
        });
      },
    });
  }

  function content() {
    if (lesson.error)
      return (
        <LessonProblem slug={slug} error={lesson.error} onRetry={() => void lesson.refetch()} />
      );
    if (!data) return <PlayerSkeleton />;
    const header = data.lesson;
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
              embedUrl={
                startAt === undefined
                  ? data.player.embedUrl
                  : videoUrlAt(data.player.embedUrl, startAt)
              }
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
          <LessonHeading
            slug={slug}
            data={data}
            watch={watch}
            isSaving={complete.isPending}
            onNext={goNext}
          />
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
