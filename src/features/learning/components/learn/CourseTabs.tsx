'use client';

import { useId, useRef, useState, type KeyboardEvent } from 'react';

import { ArrowDownIcon } from '@/components/ui/icons';
import { cn } from '@/lib/utils';

import { courseHref, lessonHref } from '../../course-format';
import { CERTIFICATES_HREF } from '../../learn-links';
import { COURSE_TABS, type CourseTab, type LearnView } from '../../learn-view';
import type { CourseCard, MyCourse } from '../../schemas';
import { CompletedTile, NotStartedTile, ProgressTile } from '../CourseTile';
import { DashedCard, TabEmpty } from './TabParts';

const TAB_LABELS: Record<CourseTab, string> = {
  inProgress: 'In progress',
  completed: 'Completed',
  notStarted: 'Not started',
};

const SORT_LABELS: Record<CourseTab, string> = {
  inProgress: 'Last opened first',
  completed: 'Recently finished first',
  notStarted: 'Last opened first',
};

const TILES = { inProgress: ProgressTile, completed: CompletedTile, notStarted: NotStartedTile };

export type TabContext = {
  view: Pick<LearnView, 'tabs' | 'counts' | 'closest'>;
  /** In the program now: "Coaching certificate · You're on week 3". */
  program: { week: number; of: number; title: string } | undefined;
  /** Where "Browse courses" goes (Explore). */
  browseHref: string;
  /** The free intro for "Watch a free intro". */
  featured: CourseCard | undefined;
  /** Not owned, with a free first lesson: "Gut Health Reset and Strength at Home both start…". */
  suggestions: CourseCard[];
  certificatesEarned: number;
};

function nextHref(course: MyCourse) {
  const next = course.progress.nextLessonId;
  return next ? lessonHref(course.slug, next) : courseHref(course.slug);
}

function suggestionText(suggestions: CourseCard[]) {
  const [first, second] = suggestions;
  if (first && second) return `${first.title} and ${second.title} both start with a free lesson.`;
  if (first) return `${first.title} starts with a free lesson.`;
  return 'Every course starts with a free lesson.';
}

/** The dashed card after the tiles. */
function dashedFor(tab: CourseTab, ctx: TabContext) {
  const browse = { href: ctx.browseHref, label: 'Browse courses' };
  if (tab === 'completed' && ctx.program) {
    return {
      icon: 'certificate' as const,
      title: 'Coaching certificate',
      text: `Unlocks when you finish week ${ctx.program.of} of the ${ctx.program.title}. You're on week ${ctx.program.week}.`,
      link: { href: CERTIFICATES_HREF, label: 'See all certificates' },
    };
  }
  if (tab === 'completed' || ctx.view.counts.inProgress === 0) {
    return {
      icon: 'search' as const,
      title: 'Pick your next course',
      text: suggestionText(ctx.suggestions),
      link: browse,
    };
  }
  return {
    icon: 'search' as const,
    title: 'Add another course',
    text: ctx.program
      ? 'Short courses pair well with your coaching. Each one starts with a free lesson.'
      : 'Every course starts with a free lesson, so you can see if it fits first.',
    link: browse,
  };
}

/** What an empty tab says (LV·06/07/08). */
function emptyFor(tab: CourseTab, ctx: TabContext) {
  const { counts, closest } = ctx.view;
  const browse = { href: ctx.browseHref, label: 'Browse courses' };
  const hasOthers = COURSE_TABS.some((other) => other !== tab && counts[other] > 0);
  if (tab === 'inProgress') {
    return {
      icon: 'play' as const,
      title: hasOthers ? 'Nothing in progress right now' : "You haven't started a course yet",
      text: 'Every course opens with a free lesson. Start one and it shows here with your progress, so you can pick up where you left off.',
      secondary: browse,
      primary: ctx.featured && { href: courseHref(ctx.featured.slug), label: 'Watch a free intro' },
    };
  }
  if (tab === 'completed') {
    const which = ctx.certificatesEarned > 0 ? 'another' : 'your first';
    const left = closest && closest.progress.totalLessons - closest.progress.completedLessons;
    return {
      icon: 'certificate' as const,
      title: 'No completed courses yet',
      text: closest
        ? `You're ${closest.progress.percent}% through ${closest.title}. Finish its last ${left} ${left === 1 ? 'lesson' : 'lessons'} to earn ${which} certificate.`
        : `Finish every lesson in a course to earn ${which} certificate.`,
      secondary: { href: CERTIFICATES_HREF, label: 'How certificates work' },
      primary: closest ? { href: nextHref(closest), label: 'Continue course' } : browse,
    };
  }
  return {
    icon: 'check' as const,
    title: hasOthers ? "You've opened every course you own" : 'No courses waiting to start',
    text: 'Courses you buy, or get with your program, wait here until you watch their first lesson.',
    primary: browse,
  };
}

type CourseTabsProps = { context: TabContext; defaultTab: CourseTab };

/** LV·01–08 "Pick up where you left off": the member's courses in three tabs. */
export function CourseTabs({ context, defaultTab }: CourseTabsProps) {
  const id = useId();
  const [current, setCurrent] = useState<CourseTab>(defaultTab);
  const tabRefs = useRef<Partial<Record<CourseTab, HTMLButtonElement | null>>>({});
  const courses = context.view.tabs[current];
  const Tile = TILES[current];

  // Arrow keys move between the tabs (WAI-ARIA tabs pattern).
  function handleKeyDown(event: KeyboardEvent) {
    const step = event.key === 'ArrowRight' ? 1 : event.key === 'ArrowLeft' ? -1 : 0;
    if (!step) return;
    const index = COURSE_TABS.indexOf(current);
    const next = COURSE_TABS[(index + step + COURSE_TABS.length) % COURSE_TABS.length] ?? current;
    setCurrent(next);
    tabRefs.current[next]?.focus();
  }

  return (
    <div className="mt-6">
      <div className="flex items-end justify-between gap-4 border-b border-border">
        <div
          role="tablist"
          aria-label="Your courses"
          onKeyDown={handleKeyDown}
          className="scrollbar-none flex gap-8 overflow-x-auto"
        >
          {COURSE_TABS.map((tab) => {
            const isCurrent = tab === current;
            return (
              <button
                key={tab}
                ref={(element) => {
                  tabRefs.current[tab] = element;
                }}
                type="button"
                role="tab"
                id={`${id}-${tab}`}
                aria-selected={isCurrent}
                aria-controls={`${id}-panel`}
                tabIndex={isCurrent ? 0 : -1}
                onClick={() => setCurrent(tab)}
                className={cn(
                  'flex shrink-0 press items-center gap-3 border-b-3 pb-3 text-body whitespace-nowrap focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-focus',
                  isCurrent
                    ? 'border-primary font-semibold text-heading'
                    : 'border-transparent text-muted',
                )}
              >
                {TAB_LABELS[tab]}
                <span
                  className={cn(
                    'min-w-6 rounded-sm px-2 text-center text-eyebrow',
                    isCurrent ? 'bg-primary text-on-primary' : 'text-muted',
                  )}
                >
                  {context.view.counts[tab]}
                </span>
              </button>
            );
          })}
        </div>
        {courses.length > 0 && (
          <p className="hidden shrink-0 items-center gap-2 pb-3 text-caption text-muted md:flex">
            {SORT_LABELS[current]}
            <ArrowDownIcon className="size-4" />
          </p>
        )}
      </div>
      <div role="tabpanel" id={`${id}-panel`} aria-labelledby={`${id}-${current}`} className="mt-6">
        {courses.length === 0 ? (
          <TabEmpty {...emptyFor(current, context)} />
        ) : (
          <ul className="grid gap-6 md:grid-cols-2 lg:grid-cols-3 lg:gap-10">
            {courses.map((course) => (
              <Tile key={course.id} course={course} />
            ))}
            <DashedCard {...dashedFor(current, context)} />
          </ul>
        )}
      </div>
    </div>
  );
}
