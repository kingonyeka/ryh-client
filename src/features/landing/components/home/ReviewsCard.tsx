'use client';

import { useState } from 'react';

import { Avatar } from '@/components/ui/Avatar';
import { PauseIcon, PlayIcon } from '@/components/ui/icons';
import { StarRating } from '@/components/ui/StarRating';
import { cn } from '@/lib/utils';

import { MEMBER_REVIEWS, REVIEW_INTERVAL_MS } from '../../content/home';
import type { MemberReview } from '../../types';
import { useAutoAdvance } from '../../hooks/useAutoAdvance';

const FOCUS_CLASSES =
  'focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-focus';

const TITLE = 'What members are saying';

/**
 * Where a review sits: the current one in place, the one before it leaving to the left, the rest
 * waiting on the right. So each change slides the old review out and the new one in (newest fixes).
 */
const SLIDE_CLASSES = {
  current: 'translate-x-0 opacity-100',
  previous: '-translate-x-6 opacity-0',
  next: 'translate-x-6 opacity-0',
} as const;

/** The review shown, and the one shown before it (which slides out). */
function useSlides(index: number) {
  const [slides, setSlides] = useState({ current: index, previous: -1 });
  if (slides.current !== index) setSlides({ current: index, previous: slides.current });
  return (item: number) =>
    item === index ? 'current' : item === slides.previous ? 'previous' : 'next';
}

/**
 * "What members are saying" on the A1 hero: one review at a time, moving on every few seconds.
 * The dashes pick a review; hovering or focusing the card holds it, and the pause button stops it.
 * Every review sits in the same spot, so the card keeps the tallest one's height and nothing jumps.
 */
export function ReviewsCard({
  reviews = MEMBER_REVIEWS,
  className,
}: {
  /** The admin app's testimonials, or ours. */
  reviews?: readonly MemberReview[];
  className?: string;
}) {
  const count = reviews.length;
  const carousel = useAutoAdvance({ count, intervalMs: REVIEW_INTERVAL_MS, holdOnFocus: false });
  const slideOf = useSlides(carousel.index);

  return (
    <section
      aria-roledescription="carousel"
      aria-label={TITLE}
      {...carousel.holdProps}
      className={cn('rounded-lg bg-background px-6 pt-6 pb-1 shadow-raised', className)}
    >
      <h2 className="text-label text-action-text">{TITLE}</h2>
      {/* Screen readers hear a new review only when the visitor changed it, not every few seconds. */}
      <div
        aria-live={carousel.isRunning ? 'off' : 'polite'}
        aria-atomic="true"
        className="relative"
      >
        <div className="grid">
          {reviews.map((item, index) => {
            const slide = slideOf(index);
            const isCurrent = slide === 'current';

            return (
              <div
                key={item.name}
                aria-hidden={isCurrent ? undefined : true}
                inert={!isCurrent}
                className={cn(
                  'flex flex-col [grid-area:1/1]',
                  'motion-safe:transition motion-safe:duration-400 motion-safe:ease-out',
                  SLIDE_CLASSES[slide],
                )}
              >
                {item.rating !== undefined && (
                  <StarRating rating={item.rating} className="mt-3 text-primary" />
                )}
                <blockquote className="mt-3 text-body-compact text-action-text">
                  <p>&ldquo;{item.quote}&rdquo;</p>
                </blockquote>
                {/* Room on the right for the position and the pause button, which stay put. */}
                <p className="mt-auto flex items-center gap-3 pt-8 pr-16 text-caption font-semibold text-action-text">
                  <Avatar fullName={item.name} />
                  {item.name}
                </p>
              </div>
            );
          })}
        </div>
        <div className="absolute right-0 bottom-0 flex h-8 items-center gap-1">
          <p className="text-caption text-muted">
            <span className="sr-only">Review </span>
            {carousel.index + 1}
            <span className="sr-only"> of </span>
            <span aria-hidden="true">/</span>
            {count}
          </p>
          <button
            type="button"
            onClick={carousel.togglePlaying}
            aria-label={carousel.isPlaying ? 'Pause reviews' : 'Play reviews'}
            className={cn(
              'flex size-6 items-center justify-center rounded-sm text-muted hover:bg-action-hover',
              FOCUS_CLASSES,
            )}
          >
            {carousel.isPlaying ? (
              <PauseIcon className="size-4" />
            ) : (
              <PlayIcon className="size-4" />
            )}
          </button>
        </div>
      </div>
      <div className="mt-1 flex">
        {reviews.map((item, index) => {
          const isCurrent = index === carousel.index;

          return (
            <button
              key={item.name}
              type="button"
              aria-label={`Show review ${index + 1} of ${count}`}
              aria-current={isCurrent || undefined}
              onClick={() => carousel.goTo(index)}
              className={cn('flex h-6 w-6 items-center rounded-sm', FOCUS_CLASSES)}
            >
              <span
                className={cn('h-1 w-5 rounded-full', isCurrent ? 'bg-primary' : 'bg-surface')}
              />
            </button>
          );
        })}
      </div>
    </section>
  );
}
