'use client';

import { Skeleton } from '@/components/ui/Skeleton';
import { getErrorCode } from '@/lib/api-client';

import type { PlayerControl } from '../hooks/useVimeoPlayer';
import type { Lesson } from '../schemas';
import { LessonVideo } from './player/LessonVideo';

type CourseVideoProps = {
  lesson: Lesson | undefined;
  isLoading: boolean;
  error: unknown;
  control: PlayerControl;
};

const NOT_READY = 'video_not_ready';

/** The course page's free preview (L·A2), in Vimeo's own player. */
export function CourseVideo({ lesson, isLoading, error, control }: CourseVideoProps) {
  const player = lesson?.player;
  if (lesson && player) {
    const title = `${lesson.lesson.number} ${lesson.lesson.title}`;
    return (
      <LessonVideo
        embedUrl={player.embedUrl}
        title={title}
        label={`${lesson.freePreview ? 'Free preview · ' : ''}${title}`}
        control={control}
      />
    );
  }

  return (
    <div className="relative aspect-video overflow-hidden rounded-lg bg-brand-deep">
      {isLoading ? (
        <Skeleton tone="brand" className="absolute inset-0 rounded-none" />
      ) : (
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
    </div>
  );
}
