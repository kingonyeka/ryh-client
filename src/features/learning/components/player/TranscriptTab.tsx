'use client';

import { useEffect, useRef, useState } from 'react';

import { Button } from '@/components/ui/Button';
import { SearchField } from '@/components/ui/SearchField';
import { useToast } from '@/components/ui/ToastProvider';
import { cn } from '@/lib/utils';

import { useLessonDownloads, useTranscript } from '../../hooks/useLessonWork';
import type { PlayerControl } from '../../hooks/useVimeoPlayer';

const LANGUAGES: Record<string, string> = { en: 'English' };
/** Keeps the line being said a little below the top of the box. */
const SCROLL_MARGIN = 48;

type TranscriptTabProps = { slug: string; lessonId: string; control: PlayerControl };

/** L·A6: what's said, following the video; a line jumps the video there. */
export function TranscriptTab({ slug, lessonId, control }: TranscriptTabProps) {
  const toast = useToast();
  const transcript = useTranscript(slug, lessonId, true);
  const downloads = useLessonDownloads(slug, lessonId);
  const [search, setSearch] = useState('');
  const [isFollowing, setIsFollowing] = useState(true);
  const box = useRef<HTMLOListElement>(null);
  const lines = transcript.data?.lines ?? [];
  const query = search.trim().toLowerCase();
  const shown = query ? lines.filter((line) => line.text.toLowerCase().includes(query)) : lines;
  const current = lines.findLast((line) => line.at <= control.time);

  // Scrolls the box, not the page, so reading notes elsewhere isn't interrupted.
  useEffect(() => {
    const list = box.current;
    const item = current && list?.querySelector<HTMLElement>(`[data-at="${current.at}"]`);
    if (!isFollowing || !list || !item) return;
    list.scrollTop = item.offsetTop - list.offsetTop - SCROLL_MARGIN;
  }, [current, isFollowing]);

  if (transcript.isPending)
    return <p className="text-body-sm text-muted">Loading the transcript…</p>;
  if (transcript.isError) {
    return (
      <p className="text-body-sm text-muted">
        We couldn&apos;t load the transcript.{' '}
        <button
          type="button"
          onClick={() => void transcript.refetch()}
          className="font-bold underline"
        >
          Try again
        </button>
      </p>
    );
  }

  return (
    <div>
      <div className="flex flex-col gap-3 md:flex-row md:items-center">
        <SearchField
          label="Search this transcript"
          placeholder="Search this transcript"
          value={search}
          onChange={(event) => setSearch(event.target.value)}
          className="md:flex-1"
          inputClassName="h-12"
        />
        <div className="flex flex-wrap items-center gap-2">
          <button
            type="button"
            aria-pressed={isFollowing}
            onClick={() => setIsFollowing(!isFollowing)}
            className={cn(
              'h-8 press rounded-md px-3 text-caption font-semibold focus-visible:outline-2 focus-visible:outline-focus',
              isFollowing ? 'bg-success-50 text-success-800' : 'bg-slate-100 text-muted',
            )}
          >
            Auto-scroll {isFollowing ? 'on' : 'off'}
          </button>
          <span className="rounded-md bg-background px-3 py-1 text-caption font-semibold text-heading">
            {LANGUAGES[transcript.data.language] ?? transcript.data.language}
          </span>
          <Button
            variant="secondary"
            size="sm"
            isLoading={downloads.transcript.isPending}
            loadingLabel="Downloading the transcript…"
            onClick={() =>
              downloads.transcript.mutate(undefined, {
                onError: () =>
                  toast.show({
                    title: "The transcript didn't download",
                    description: 'Please check your connection and try again.',
                  }),
              })
            }
          >
            Download .txt
          </Button>
        </div>
      </div>
      {shown.length === 0 ? (
        <p className="mt-4 text-body-sm text-muted">
          {query
            ? `Nothing in this lesson says “${search.trim()}”.`
            : 'This lesson has no transcript yet.'}
        </p>
      ) : (
        <ol
          ref={box}
          aria-label="Transcript"
          className="relative mt-4 max-h-120 overflow-y-auto rounded-lg border border-border bg-background p-2"
        >
          {shown.map((line) => {
            const isCurrent = line === current;
            return (
              <li key={line.at} data-at={line.at}>
                <button
                  type="button"
                  onClick={() => control.seek(line.at)}
                  aria-current={isCurrent || undefined}
                  className={cn(
                    'flex w-full gap-4 rounded-md border-l-2 px-4 py-3 text-left hover:bg-surface focus-visible:outline-2 focus-visible:-outline-offset-2 focus-visible:outline-focus',
                    isCurrent ? 'border-primary bg-orange-50' : 'border-transparent',
                  )}
                >
                  <span
                    className={cn(
                      'w-10 shrink-0 text-body-sm',
                      isCurrent ? 'font-bold text-accent' : 'text-muted',
                    )}
                  >
                    {line.time}
                  </span>
                  <span
                    className={cn(
                      'text-body-lg',
                      isCurrent ? 'font-bold text-heading' : 'text-foreground',
                    )}
                  >
                    {line.text}
                  </span>
                </button>
              </li>
            );
          })}
        </ol>
      )}
      <p className="mt-3 text-caption text-muted">Tap any line to jump to that moment.</p>
    </div>
  );
}
