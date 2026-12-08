import Image from 'next/image';

import storyImage from '@/assets/marketing/about/story.jpg';

import { ABOUT_STORY, ABOUT_TIMELINE } from '../../content/about';

import { StoryMotion } from './StoryMotion';
import { Timeline } from './Timeline';

const TITLE_ID = 'story-title';

function QuoteMark() {
  return (
    <svg
      viewBox="0 0 42 32"
      aria-hidden="true"
      focusable="false"
      className="h-8 w-auto fill-primary"
    >
      <path d="M0 32V19.5C0 8.4 5.6 1.8 16.8 0l1.6 5.1C12.6 6.7 9.8 10.2 9.6 15.6H17V32H0Zm22.6 0V19.5C22.6 8.4 28.2 1.8 39.4 0L41 5.1c-5.8 1.6-8.6 5.1-8.8 10.5h7.4V32H22.6Z" />
    </svg>
  );
}

/** "I understand because I've been there.": photos, the turning point and the timeline. */
export function StorySection() {
  return (
    <section aria-labelledby={TITLE_ID} className="bg-background">
      <div className="mx-auto max-w-360 px-6 py-16 md:px-10 md:py-20 lg:px-20 lg:pt-26 lg:pb-26 3xl:max-w-400">
        <p className="text-overline text-primary uppercase">{ABOUT_STORY.eyebrow}</p>
        <h2 id={TITLE_ID} className="mt-6 text-h1 text-foreground md:text-display-d4">
          {ABOUT_STORY.title} <em className="block text-primary">{ABOUT_STORY.titleAccent}</em>
        </h2>

        <StoryMotion>
          <div className="mt-12 flex flex-col gap-12 lg:mt-18 lg:flex-row lg:gap-16">
            <div className="w-full shrink-0 lg:w-155">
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

              <blockquote
                data-reveal
                className="mt-10 rounded-2xl bg-surface px-6 pt-9 pb-8 md:px-11"
              >
                <QuoteMark />
                <p className="mt-5 text-h2 tracking-tight text-action-text">
                  {ABOUT_STORY.quote} <em className="text-primary">{ABOUT_STORY.quoteAccent}</em>
                </p>
                <p className="mt-6 text-body-lg text-muted">{ABOUT_STORY.quoteBody}</p>
              </blockquote>
            </div>

            <div className="flex-1 pt-3">
              <Timeline steps={ABOUT_TIMELINE} />
            </div>
          </div>
        </StoryMotion>
      </div>
    </section>
  );
}
