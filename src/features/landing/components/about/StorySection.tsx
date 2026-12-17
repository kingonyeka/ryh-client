import Image from 'next/image';

import storyImage from '@/assets/marketing/about/story.jpg';

import { ABOUT_STORY, ABOUT_TIMELINE } from '../../content/about';

import { StoryMotion } from './StoryMotion';
import { Timeline } from './Timeline';

const TITLE_ID = 'story-title';

/** "I understand because I've been there.": the photos beside the timeline, ending level (user, 2026-12-17). */
export function StorySection() {
  return (
    <section aria-labelledby={TITLE_ID} className="bg-background">
      <div className="mx-auto max-w-360 px-6 py-16 md:px-10 md:py-20 lg:px-20 lg:pt-26 lg:pb-16 3xl:max-w-400">
        <p className="text-overline text-primary uppercase">{ABOUT_STORY.eyebrow}</p>
        <h2 id={TITLE_ID} className="mt-6 text-h1 text-foreground md:text-display-d4">
          {ABOUT_STORY.title} <em className="block text-primary">{ABOUT_STORY.titleAccent}</em>
        </h2>

        <StoryMotion>
          <div className="mt-12 grid gap-12 lg:mt-18 lg:grid-cols-2 lg:gap-16">
            <div className="min-w-0">
              <figure data-reveal>
                {/* The whole framed photo drifts: zooming it would crop the years printed on it. */}
                <div data-parallax className="relative aspect-3/2 overflow-hidden rounded-xl">
                  <Image
                    placeholder="blur"
                    src={storyImage}
                    alt={ABOUT_STORY.imageAlt}
                    fill
                    sizes="(min-width: 75rem) 39rem, 100vw"
                    className="object-cover"
                  />
                </div>
                <figcaption className="mt-6 flex flex-wrap justify-between gap-2 px-1 text-caption text-subtle">
                  <span>{ABOUT_STORY.imageCaption}</span>
                  <span>{ABOUT_STORY.imageNote}</span>
                </figcaption>
              </figure>
            </div>

            <div className="min-w-0 pt-3">
              <Timeline steps={ABOUT_TIMELINE} />
            </div>
          </div>
        </StoryMotion>
      </div>
    </section>
  );
}
