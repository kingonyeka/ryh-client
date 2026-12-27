import type { CourseCard, JustCompleted, MyCourse, MyCourses } from './schemas';

/** "Pick up where you left off": the member's courses by state (LV·01–03). */
export type CourseTab = 'inProgress' | 'completed' | 'notStarted';

export const COURSE_TABS: readonly CourseTab[] = ['inProgress', 'completed', 'notStarted'];

/** Explore's chips: Coaching = the courses that come with the program. */
export type ExploreFilter = 'all' | 'coaching' | 'self_paced' | 'short';

export type LearnView = {
  /** Nothing started, bought or finished yet: the welcome (LV·06). */
  isNew: boolean;
  tabs: Record<CourseTab, MyCourse[]>;
  counts: Record<CourseTab, number>;
  /** The first tab with something in it (In progress when they're all empty). */
  defaultTab: CourseTab;
  /** "Pick up where you left off" when something is going, else "Your courses" (LV·05/06). */
  yoursTitle: string;
  /**
   * A course finished this week (LV·04/05): at the top when nothing is in progress, else after the
   * member's courses under "Nice work".
   */
  justCompleted: (JustCompleted & { finished: MyCourse | undefined; isOnTop: boolean }) | undefined;
  /** Courses they don't have in any tab. */
  explore: CourseCard[];
  /** The course in progress nearest the end: "Finish its last 3 lessons" (LV·07). */
  closest: MyCourse | undefined;
};

type LearnInput = { catalogue: readonly CourseCard[]; mine: MyCourses };

const YOURS_TITLES = { going: 'Pick up where you left off', idle: 'Your courses' } as const;

function countsOf(mine: MyCourses): Record<CourseTab, number> {
  return {
    inProgress: mine.counts?.inProgress ?? mine.inProgress.length,
    completed: mine.counts?.completed ?? mine.completed.length,
    notStarted: mine.counts?.notStarted ?? mine.notStarted.length,
  };
}

/** The course in progress with the most done. */
export function closestToFinish(inProgress: readonly MyCourse[]) {
  return [...inProgress].sort((a, b) => b.progress.percent - a.progress.percent)[0];
}

/** Which version of Learn to show, and what goes in each part. */
export function learnView({ catalogue, mine }: LearnInput): LearnView {
  const tabs = {
    inProgress: mine.inProgress,
    completed: mine.completed,
    notStarted: mine.notStarted,
  };
  const counts = countsOf(mine);
  const owned = new Set(COURSE_TABS.flatMap((tab) => tabs[tab].map((course) => course.id)));
  const hasAny = COURSE_TABS.some((tab) => counts[tab] > 0);
  const isGoing = counts.inProgress > 0;
  const done = mine.justCompleted ?? undefined;

  return {
    isNew: !hasAny && !done,
    tabs,
    counts,
    defaultTab: COURSE_TABS.find((tab) => counts[tab] > 0) ?? 'inProgress',
    yoursTitle: isGoing ? YOURS_TITLES.going : YOURS_TITLES.idle,
    justCompleted: done && {
      ...done,
      finished: mine.completed.find((course) => course.id === done.course.id),
      isOnTop: !isGoing,
    },
    explore: catalogue.filter((course) => !owned.has(course.id)),
    closest: closestToFinish(mine.inProgress),
  };
}

/** The course to introduce on LV·06: the first with a free preview. */
export function featuredCourse(catalogue: readonly CourseCard[]) {
  return catalogue.find((course) => course.freePreviews > 0);
}

const SHORT_KINDS = new Set(['short', 'mini']);

export function matchesFilter(course: CourseCard, filter: ExploreFilter) {
  if (filter === 'all') return true;
  if (filter === 'coaching') return course.includedWithProgram;
  if (filter === 'short') return SHORT_KINDS.has(course.kind);
  return course.kind === filter;
}

/** Title and subtitle contain the search, case ignored. */
export function matchesSearch(course: Pick<CourseCard, 'title' | 'subtitle'>, search: string) {
  const query = search.trim().toLowerCase();
  if (!query) return true;
  return `${course.title} ${course.subtitle ?? ''}`.toLowerCase().includes(query);
}
