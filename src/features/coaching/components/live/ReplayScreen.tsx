'use client';

import { useRouter } from 'next/navigation';
import { useEffect, useState } from 'react';

import { Alert } from '@/components/ui/Alert';
import { Button } from '@/components/ui/Button';
import { ButtonLink } from '@/components/ui/ButtonLink';
import { DocumentIcon } from '@/components/ui/icons';
import { SearchField } from '@/components/ui/SearchField';
import { Skeleton, SkeletonGroup } from '@/components/ui/Skeleton';
import type { ReplayPlay } from '@/features/enrollment';
import { LessonVideo, useVimeoPlayer } from '@/features/learning';
import { getErrorCode } from '@/lib/api-client';
import { formatDate } from '@/lib/dates';

import { fileSize, formatMinutes, secondsToMinutes } from '../../format';
import { useClassTranscript, useReplay, useReplayProgress } from '../../hooks/useClass';
import { useCoaching } from '../../hooks/useCoaching';
import { COACHING_HREFS } from '../../links';
import { Card } from '../shared/parts';
import { PlayerBar } from '../shared/PlayerBar';

const PROBLEMS: Record<string, { title: string; detail: string }> = {
  replay_not_ready: {
    title: 'This replay isn’t ready yet',
    detail: 'Replays are ready about 2 hours after the class ends. We’ll email you.',
  },
  replay_expired: {
    title: 'This replay is no longer available',
    detail: 'Replays are kept for 12 months after the program ends.',
  },
};

/** Vimeo starts where they left off (`#t=`), without playing by itself. */
const startAt = (url: string, seconds: number) =>
  seconds > 0 ? `${url}#t=${Math.floor(seconds)}s` : url;

function Transcript({ sessionId }: { sessionId: string }) {
  const transcript = useClassTranscript(sessionId, true);
  const [search, setSearch] = useState('');
  const query = search.trim().toLowerCase();
  const lines = (transcript.data?.text ?? '').split('\n').filter((line) => line.trim());
  const shown = query ? lines.filter((line) => line.toLowerCase().includes(query)) : lines;

  return (
    <Card labelledBy="replay-transcript-title" className="flex min-h-0 flex-col">
      <h2 id="replay-transcript-title" className="text-title text-heading">
        Transcript
      </h2>
      {transcript.isError ? (
        <p className="mt-3 text-caption text-muted">There&apos;s no transcript for this class.</p>
      ) : (
        <>
          <SearchField
            label="Search the transcript"
            placeholder="Search the transcript"
            value={search}
            onChange={(event) => setSearch(event.target.value)}
            className="mt-4"
          />
          <ol className="mt-4 max-h-120 overflow-y-auto pr-2">
            {transcript.isLoading && <li className="text-caption text-muted">Loading…</li>}
            {shown.map((line, index) => (
              <li
                key={`${index}-${line.slice(0, 12)}`}
                className="py-2 text-body-sm text-foreground"
              >
                {line}
              </li>
            ))}
            {!transcript.isLoading && shown.length === 0 && (
              <li className="text-caption text-muted">Nothing matches “{search}”.</li>
            )}
          </ol>
        </>
      )}
    </Card>
  );
}

function ReplayView({ replay }: { replay: ReplayPlay }) {
  const progress = useReplayProgress(replay.sessionId);
  const control = useVimeoPlayer(progress);
  const [embedUrl] = useState(() => startAt(replay.playerUrl, replay.positionSeconds));
  const name = replay.week === 0 ? replay.title : `Week ${replay.week} · ${replay.title}`;
  const slides = replay.slides;

  return (
    <main className="mx-auto grid w-full max-w-7xl flex-1 items-start gap-6 px-4 py-6 md:px-8 lg:grid-cols-[minmax(0,1fr)_22.5rem] lg:py-10">
      <div className="min-w-0">
        <LessonVideo
          embedUrl={embedUrl}
          title={name}
          label={`Replay · ${name}`}
          control={control}
        />
        <h1 className="mt-6 text-h2 text-heading">{name}</h1>
        <p className="mt-2 text-body text-muted">
          {[
            replay.durationSeconds && formatMinutes(secondsToMinutes(replay.durationSeconds)),
            replay.positionSeconds > 0 &&
              `Picking up at ${formatMinutes(secondsToMinutes(replay.positionSeconds))}`,
            `Available until ${formatDate(replay.availableUntil)}`,
          ]
            .filter(Boolean)
            .join(' · ')}
        </p>
      </div>
      <div className="flex min-w-0 flex-col gap-6">
        {slides && (
          <Card labelledBy="replay-slides-title">
            <h2 id="replay-slides-title" className="text-title text-heading">
              Slides
            </h2>
            <a
              href={slides.url}
              download={slides.name}
              className="mt-4 flex press items-center gap-3 rounded-md bg-surface px-4 py-3 text-body-sm text-heading hover:bg-action-hover focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-focus"
            >
              <DocumentIcon className="size-5 text-muted" />
              <span className="min-w-0 flex-1 truncate">{slides.name}</span>
              <span className="text-caption text-muted">{fileSize(slides.bytes)}</span>
            </a>
          </Card>
        )}
        {replay.transcriptAvailable && <Transcript sessionId={replay.sessionId} />}
      </div>
    </main>
  );
}

/** A class replay (not designed: built like the lesson player). */
export function ReplayScreen({ sessionId }: { sessionId: string }) {
  const router = useRouter();
  const coaching = useCoaching();
  const replay = useReplay(sessionId, Boolean(coaching.enrolmentId));
  const isOutsider = !coaching.isLoading && !coaching.hasFailed && !coaching.enrolmentId;

  useEffect(() => {
    if (isOutsider) router.replace(COACHING_HREFS.overview);
  }, [isOutsider, router]);

  function content() {
    if (replay.isLoadingError) {
      const problem = PROBLEMS[getErrorCode(replay.error) ?? ''];
      return (
        <div className="mx-auto w-full max-w-150 px-6 py-12">
          {problem ? (
            <Alert tone="info" title={problem.title}>
              {problem.detail}
              <ButtonLink
                href={COACHING_HREFS.replays}
                variant="secondary"
                size="sm"
                className="mt-3"
              >
                Back to replays
              </ButtonLink>
            </Alert>
          ) : (
            <Alert tone="error" title="We couldn't load the replay">
              Please check your connection and try again.
              <Button
                variant="secondary"
                size="md"
                className="mt-3 flex"
                onClick={() => void replay.refetch()}
              >
                Try again
              </Button>
            </Alert>
          )}
        </div>
      );
    }
    if (!replay.data) {
      return (
        <SkeletonGroup
          label="Loading the replay"
          className="mx-auto w-full max-w-7xl px-4 py-6 md:px-8 lg:py-10"
        >
          <Skeleton tone="page" className="aspect-video w-full lg:w-2/3" />
        </SkeletonGroup>
      );
    }
    return <ReplayView replay={replay.data} />;
  }

  return (
    <>
      <PlayerBar
        title={replay.data ? `Week ${replay.data.week} replay` : 'Class replay'}
        subtitle={coaching.enrolment.data?.program.title ?? 'Coaching'}
        action={
          <ButtonLink
            href={COACHING_HREFS.replays}
            variant="secondary"
            size="sm"
            className="shrink-0"
          >
            Back to replays
          </ButtonLink>
        }
      />
      {content()}
    </>
  );
}
