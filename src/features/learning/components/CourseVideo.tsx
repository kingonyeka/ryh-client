'use client';

import { useState } from 'react';

import { Skeleton } from '@/components/ui/Skeleton';
import { getErrorCode } from '@/lib/api-client';

import type { Lesson } from '../schemas';

type CourseVideoProps = {
  lesson: Lesson | undefined;
  isLoading: boolean;
  error: unknown;
};

const NOT_READY = 'video_not_ready';

/**
 * The course page's player: Vimeo's own, in a frame (the API only hands the address to people
 * allowed to watch, and the video only plays on our site). Its controls and captions are Vimeo's.
 */
export function CourseVideo({ lesson, isLoading, error }: CourseVideoProps) {
  const [loadedUrl, setLoadedUrl] = useState<string>();
  const player = lesson?.player;
  const label = lesson && `${lesson.lesson.number} ${lesson.lesson.title}`;

  return (
    <div className="relative aspect-video overflow-hidden rounded-lg bg-brand-deep">
      {player && label && (
        <iframe
          key={player.embedUrl}
          src={player.embedUrl}
          title={label}
          allow="autoplay; fullscreen; picture-in-picture"
          allowFullScreen
          onLoad={() => setLoadedUrl(player.embedUrl)}
          className="absolute inset-0 size-full"
        />
      )}
      {(isLoading || (player && loadedUrl !== player.embedUrl)) && (
        <Skeleton tone="brand" className="absolute inset-0 rounded-none" />
      )}
      {!isLoading && !player && (
        <div className="absolute inset-0 flex items-center justify-center p-6 text-center">
          <p className="max-w-80 text-body text-on-brand-muted">
            {getErrorCode(error) === NOT_READY
              ? "This lesson's video is still being prepared. Please try again later."
              : error
                ? "We couldn't load this video. Please check your connection and try again."
                : 'Pick a lesson below to watch it here.'}
          </p>
        </div>
      )}
      {lesson && player && (
        <p className="pointer-events-none absolute top-4 left-4 max-w-[calc(100%-2rem)] truncate rounded-md bg-brand-deep/90 px-3 py-1 text-caption font-semibold text-on-brand">
          {lesson.freePreview ? 'Free preview · ' : ''}
          {label}
        </p>
      )}
    </div>
  );
}
