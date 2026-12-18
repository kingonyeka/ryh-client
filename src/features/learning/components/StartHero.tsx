import type { ComponentType } from 'react';

import { ButtonLink } from '@/components/ui/ButtonLink';
import {
  BrainIcon,
  HeartPulseIcon,
  PlayCircleIcon,
  PlayIcon,
  WalletIcon,
  type IconProps,
} from '@/components/ui/icons';

import { courseHref } from '../course-format';
import type { CourseCard } from '../schemas';
import { CourseImage } from './CourseImage';

const TITLE_ID = 'learn-start-title';
export const COURSE_LIST_ID = 'course-list';

const STEPS: { icon: ComponentType<IconProps>; title: string; text: string }[] = [
  {
    icon: PlayCircleIcon,
    title: '1. Preview free',
    text: 'Watch every course intro before you pay',
  },
  { icon: WalletIcon, title: '2. Unlock once', text: 'One payment, lifetime access' },
  { icon: BrainIcon, title: '3. Learn your way', text: 'Captions, transcripts and your own notes' },
  {
    icon: HeartPulseIcon,
    title: '4. Get certified',
    text: 'Download your certificate when you finish',
  },
];

/** L·A1's four steps under the welcome. */
export function HowItWorks() {
  return (
    <ol className="mt-8 grid rounded-lg border border-border bg-background md:grid-cols-2 lg:grid-cols-4">
      {STEPS.map(({ icon: Icon, title, text }) => (
        <li
          key={title}
          // Lines between the steps: a list on phones, 2 × 2 on tablets, one row from 1200px.
          className="flex gap-4 border-border p-6 not-last:border-b md:border-b md:even:border-l md:nth-[n+3]:border-b-0 lg:border-b-0 lg:not-first:border-l"
        >
          <span
            aria-hidden="true"
            className="flex size-11 shrink-0 items-center justify-center rounded-lg bg-orange-100 text-accent"
          >
            <Icon className="size-5" />
          </span>
          <span>
            <span className="block text-body font-bold text-heading">{title}</span>
            <span className="mt-1 block text-caption text-muted">{text}</span>
          </span>
        </li>
      ))}
    </ol>
  );
}

/** L·A1: what Learn is, and a free introduction to start with. */
export function StartHero({ featured }: { featured: CourseCard | undefined }) {
  const introHref = featured ? courseHref(featured.slug) : undefined;

  return (
    <section
      aria-labelledby={TITLE_ID}
      className="grid items-center gap-8 rounded-lg bg-brand-deep p-6 md:p-12 lg:grid-cols-2"
    >
      <div>
        <p className="inline-block rounded-md bg-brand-raised px-3 py-1 text-caption font-bold text-on-brand uppercase">
          Learn with Dr. Dieter
        </p>
        <h2 id={TITLE_ID} className="mt-6 text-h1-mobile text-on-brand md:text-display">
          Understand why your weight is stuck,{' '}
          <span className="text-primary">one short lesson at a time.</span>
        </h2>
        <p className="mt-4 max-w-130 text-body-lg text-on-brand-muted">
          Every course opens with a free introduction. Watch it, then unlock the rest with one
          payment and learn at your own pace.
        </p>
        <div className="mt-8 flex flex-col gap-3 md:flex-row">
          {introHref && <ButtonLink href={introHref}>Watch a free intro</ButtonLink>}
          <ButtonLink href={`#${COURSE_LIST_ID}`} variant="secondary">
            Browse courses
          </ButtonLink>
        </div>
      </div>
      {featured && introHref && (
        <div className="relative aspect-video overflow-hidden rounded-lg">
          <CourseImage course={featured} sizes="(min-width: 1200px) 548px, 100vw" priority />
          <span className="absolute top-4 left-4 rounded-md bg-background px-2 py-1 text-caption font-bold text-accent uppercase">
            Free intro
          </span>
          <ButtonLink
            href={introHref}
            size="sm"
            className="absolute top-1/2 left-1/2 -translate-1/2 gap-2"
            aria-label={`Play the free intro to ${featured.title}`}
          >
            <PlayIcon className="size-4" fill="currentColor" />
            Play free intro
          </ButtonLink>
        </div>
      )}
    </section>
  );
}
