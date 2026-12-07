'use client';

import { useCallback, useEffect, useRef, useState } from 'react';

import { ArrowLeftIcon, ArrowRightIcon, PauseIcon, PlayIcon } from '@/components/ui/icons';
import { cn } from '@/lib/utils';

import { MEMBER_STORIES, STORIES_SECTION, STORY_INTERVAL_MS } from '../../content/stories';
import { useAutoAdvance } from '../../hooks/useAutoAdvance';
import { SectionHeader } from '../shared/SectionHeader';

import { StoryCard } from './StoryCard';

const TITLE_ID = 'member-stories-title';
const REDUCED_MOTION_QUERY = '(prefers-reduced-motion: reduce)';

const FOCUS_CLASSES =
  'focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-focus';
const ARROW_CLASSES = 'flex size-12 items-center justify-center rounded-md';
const ARROW_DISABLED_CLASSES = 'bg-disabled text-on-disabled';

function cardWidth(track: HTMLElement) {
  return (track.firstElementChild as HTMLElement | null)?.offsetWidth ?? 0;
}

/**
 * A1 "Real people. Real lives.": a row of story cards. Where they don't all fit (tablets, phones)
 * it can be swiped, stepped with the arrows, and moves on by itself; where they do (1200px and
 * up, with three stories) the arrows are disabled.
 */
export function MemberStories() {
  const trackRef = useRef<HTMLUListElement | null>(null);
  // Until measured (and on the server) assume they all fit: nothing to move.
  const [visibleCount, setVisibleCount] = useState(MEMBER_STORIES.length);
  const positions = Math.max(1, MEMBER_STORIES.length - visibleCount + 1);
  const canMove = positions > 1;
  const carousel = useAutoAdvance({ count: positions, intervalMs: STORY_INTERVAL_MS });
  const { goTo } = carousel;
  const index = carousel.index % positions;

  // The cards are sized in rem and by breakpoint, so how many fit is measured, not computed.
  const trackCallbackRef = useCallback(
    (track: HTMLUListElement | null) => {
      trackRef.current = track;
      if (!track) return;

      const measure = () => {
        const width = cardWidth(track);
        if (width > 0) setVisibleCount(Math.round(track.clientWidth / width));
      };
      // A swipe moves the row by hand: carry on from where it stopped.
      const handleScrollEnd = () => {
        const width = cardWidth(track);
        if (width > 0) goTo(Math.round(track.scrollLeft / width));
      };

      measure();
      track.addEventListener('scrollend', handleScrollEnd);
      const observer = typeof ResizeObserver === 'undefined' ? null : new ResizeObserver(measure);
      observer?.observe(track);
      return () => {
        track.removeEventListener('scrollend', handleScrollEnd);
        observer?.disconnect();
      };
    },
    [goTo],
  );

  useEffect(() => {
    const track = trackRef.current;
    if (!track) return;
    const isReducedMotion = window.matchMedia?.(REDUCED_MOTION_QUERY).matches ?? false;
    track.scrollTo?.({
      left: index * cardWidth(track),
      behavior: isReducedMotion ? 'auto' : 'smooth',
    });
  }, [index]);

  return (
    <section aria-labelledby={TITLE_ID} className="bg-surface">
      <div
        {...carousel.holdProps}
        className="mx-auto max-w-360 px-6 py-16 md:px-10 md:py-20 lg:px-20 lg:py-24 3xl:max-w-400"
      >
        <div className="flex flex-wrap items-end justify-between gap-6">
          <SectionHeader
            eyebrow={STORIES_SECTION.eyebrow}
            title={STORIES_SECTION.title}
            titleId={TITLE_ID}
          />
          <div className="flex gap-2">
            {canMove && (
              <button
                type="button"
                onClick={carousel.togglePlaying}
                aria-label={carousel.isPlaying ? 'Pause stories' : 'Play stories'}
                className={cn(
                  ARROW_CLASSES,
                  'border border-border bg-background text-muted hover:bg-action-hover',
                  FOCUS_CLASSES,
                )}
              >
                {carousel.isPlaying ? (
                  <PauseIcon className="size-5" />
                ) : (
                  <PlayIcon className="size-5" />
                )}
              </button>
            )}
            <button
              type="button"
              onClick={canMove ? carousel.previous : undefined}
              aria-disabled={!canMove || undefined}
              aria-label="Previous stories"
              className={cn(
                ARROW_CLASSES,
                FOCUS_CLASSES,
                canMove ? 'bg-brand text-on-brand hover:bg-brand-raised' : ARROW_DISABLED_CLASSES,
              )}
            >
              <ArrowLeftIcon className="size-5" />
            </button>
            <button
              type="button"
              onClick={canMove ? carousel.next : undefined}
              aria-disabled={!canMove || undefined}
              aria-label="Next stories"
              className={cn(
                ARROW_CLASSES,
                FOCUS_CLASSES,
                canMove
                  ? 'bg-primary text-on-primary hover:bg-primary-hover'
                  : ARROW_DISABLED_CLASSES,
              )}
            >
              <ArrowRightIcon className="size-5" />
            </button>
          </div>
        </div>

        <ul
          ref={trackCallbackRef}
          className="-mx-3 mt-12 scrollbar-none flex snap-x snap-mandatory overflow-x-auto"
        >
          {MEMBER_STORIES.map((story) => (
            <li
              key={story.name}
              data-reveal
              className="w-full shrink-0 snap-start px-3 md:w-1/2 lg:w-1/3"
            >
              <StoryCard story={story} />
            </li>
          ))}
        </ul>
        {canMove && (
          <p aria-live={carousel.isRunning ? 'off' : 'polite'} className="sr-only">
            Showing story {index + 1} of {MEMBER_STORIES.length}
          </p>
        )}
      </div>
    </section>
  );
}
