'use client';

import { useRef } from 'react';

import { ArrowLeftIcon, ArrowRightIcon, PauseIcon, PlayIcon } from '@/components/ui/icons';
import { cn } from '@/lib/utils';

import { MEMBER_STORIES, STORIES_SECTION, STORY_INTERVAL_MS } from '../../content/stories';
import { useAutoAdvance } from '../../hooks/useAutoAdvance';
import { useIsInView } from '../../hooks/useIsInView';
import { useLoopingTrack } from '../../hooks/useLoopingTrack';
import { SectionHeader } from '../shared/SectionHeader';

import { StoryCard } from './StoryCard';

const TITLE_ID = 'member-stories-title';

const FOCUS_CLASSES =
  'focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-focus';
const BUTTON_CLASSES = 'flex size-12 items-center justify-center rounded-md';

// Most cards on screen at once (four from 1600px). The row repeats the stories often enough that
// the middle copy plus that many cards never runs past its end.
const MAX_VISIBLE = 4;
const COUNT = MEMBER_STORIES.length;
const COPIES = Math.max(3, Math.ceil((2 * COUNT + MAX_VISIBLE) / COUNT));
// The copy screen readers hear; the others only fill the loop.
const MIDDLE_COPY = 1;
const ROW = Array.from({ length: COPIES * COUNT }, (_, position) => ({
  position,
  copy: Math.floor(position / COUNT),
  story: MEMBER_STORIES[position % COUNT],
}));

/**
 * A1 "Real people. Real lives." (redrawn): a looping row of story cards (user): one on phones, two
 * on tablets, three from 1200px, four from 1600px. It moves on by itself while on screen, holds on
 * hover or focus, and can be paused, stepped with the arrows or swiped, in either direction forever.
 */
export function MemberStories() {
  const rootRef = useRef<HTMLDivElement>(null);
  const isInView = useIsInView(rootRef);
  const carousel = useAutoAdvance({
    count: COUNT,
    intervalMs: STORY_INTERVAL_MS,
    isHeld: !isInView,
  });
  const trackRef = useLoopingTrack({
    count: COUNT,
    index: carousel.index,
    onSettle: carousel.goTo,
  });
  const canMove = COUNT > 1;

  return (
    <section aria-labelledby={TITLE_ID} className="bg-navy-200">
      <div
        ref={rootRef}
        {...carousel.holdProps}
        className="mx-auto max-w-360 px-6 py-16 md:px-10 md:py-20 lg:px-20 lg:py-24 3xl:max-w-400"
      >
        <div className="flex flex-wrap items-end justify-between gap-6">
          <SectionHeader
            eyebrow={STORIES_SECTION.eyebrow}
            title={STORIES_SECTION.title}
            titleId={TITLE_ID}
          />
          {canMove && (
            <div className="flex gap-3">
              <button
                type="button"
                onClick={carousel.togglePlaying}
                aria-label={carousel.isPlaying ? 'Pause stories' : 'Play stories'}
                className={cn(
                  BUTTON_CLASSES,
                  'border border-border-field bg-background text-heading hover:bg-action-hover',
                  FOCUS_CLASSES,
                )}
              >
                {carousel.isPlaying ? (
                  <PauseIcon className="size-5" />
                ) : (
                  <PlayIcon className="size-5" />
                )}
              </button>
              <button
                type="button"
                onClick={carousel.previous}
                aria-label="Previous story"
                className={cn(
                  BUTTON_CLASSES,
                  'bg-brand text-on-brand hover:bg-brand-raised',
                  FOCUS_CLASSES,
                )}
              >
                <ArrowLeftIcon className="size-5" />
              </button>
              <button
                type="button"
                onClick={carousel.next}
                aria-label="Next story"
                className={cn(
                  BUTTON_CLASSES,
                  'bg-orange-600 text-on-primary hover:bg-orange-700',
                  FOCUS_CLASSES,
                )}
              >
                <ArrowRightIcon className="size-5" />
              </button>
            </div>
          )}
        </div>

        <ul
          ref={trackRef}
          data-reveal
          className="-mx-3 mt-8 scrollbar-none flex snap-x snap-mandatory overflow-x-auto lg:mt-14"
        >
          {ROW.map(({ position, copy, story }) =>
            story ? (
              <li
                key={position}
                aria-hidden={copy !== MIDDLE_COPY || undefined}
                className="w-full shrink-0 snap-start px-3 md:w-1/2 lg:w-1/3 3xl:w-1/4"
              >
                <StoryCard story={story} />
              </li>
            ) : null,
          )}
        </ul>
        {canMove && (
          <p aria-live={carousel.isRunning ? 'off' : 'polite'} className="sr-only">
            Showing story {carousel.index + 1} of {COUNT}
          </p>
        )}
      </div>
    </section>
  );
}
