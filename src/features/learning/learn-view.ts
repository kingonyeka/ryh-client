import type { Certificate, CourseCard, MyCourse, MyCourses } from './schemas';

/** The top of Learn: the program (L·M1/M2), or a course to carry on with, just finished, or none. */
export type LearnTop = 'coaching' | 'continue' | 'completed' | 'start';

/** All / Coaching / Courses, beside the search (L·A1). */
export type LearnScope = 'all' | 'coaching' | 'courses';

/** "Pick where to start": the courses' kinds, and the program. */
export type KindFilter = 'all' | 'programs' | 'self_paced' | 'short';

export type LearnView = {
  top: LearnTop;
  /** The member's own courses under the top: going (L·A7, L·M1) or finished (L·A8). */
  yours: { eyebrow?: string; title: string; courses: MyCourse[] } | undefined;
  /** Shown beside a single course of theirs (L·M2, L·A7, L·A8). */
  pairsWell: CourseCard | undefined;
  /** Everything else in the catalogue. */
  explore: { eyebrow?: string; title: string; courses: CourseCard[]; hasFilters: boolean };
  /** The latest course certificate, for L·A8. */
  certificate: Certificate | undefined;
};

type LearnInput = {
  catalogue: readonly CourseCard[];
  mine: MyCourses;
  isInProgram: boolean;
};

function latestCertificate(completed: readonly MyCourse[]) {
  return completed
    .flatMap((course) => (course.certificate ? [course.certificate] : []))
    .sort((a, b) => Date.parse(b.completedAt) - Date.parse(a.completedAt))[0];
}

function pickTop(
  { mine, isInProgram }: LearnInput,
  certificate: Certificate | undefined,
): LearnTop {
  if (isInProgram) return 'coaching';
  if (mine.continue) return 'continue';
  return certificate ? 'completed' : 'start';
}

function yoursFor(top: LearnTop, mine: MyCourses): LearnView['yours'] {
  if (top === 'coaching') {
    return mine.inProgress.length > 0
      ? { title: 'Continue learning', courses: mine.inProgress }
      : undefined;
  }
  if (top === 'continue')
    return { eyebrow: 'Your courses', title: 'In progress', courses: mine.inProgress };
  if (top === 'completed')
    return { eyebrow: 'Your courses', title: 'Completed', courses: mine.completed };
  return undefined;
}

function exploreTitle(top: LearnTop) {
  if (top === 'start') return { eyebrow: 'All courses', title: 'Pick where to start' };
  if (top === 'coaching') return { title: 'Explore courses' };
  return { eyebrow: 'Explore more', title: 'Other courses' };
}

/** Which version of Learn to show, and what goes in each part. */
export function learnView(input: LearnInput): LearnView {
  const { catalogue, mine } = input;
  const certificate = latestCertificate(mine.completed);
  const top = pickTop(input, certificate);
  const yours = yoursFor(top, mine);
  const yoursIds = new Set(yours?.courses.map((course) => course.id));
  const others = catalogue.filter((course) => !yoursIds.has(course.id));
  const isSingle = yours?.courses.length === 1;
  // Something they don't have yet, beside their one course (designer to confirm which).
  const pairsWell = isSingle ? others.find((course) => !course.hasAccess) : undefined;

  return {
    top,
    yours,
    pairsWell,
    explore: {
      ...exploreTitle(top),
      courses: others.filter((course) => course.id !== pairsWell?.id),
      hasFilters: top !== 'coaching',
    },
    certificate,
  };
}

/** The course to introduce on L·A1: the first with a free preview. */
export function featuredCourse(catalogue: readonly CourseCard[]) {
  return catalogue.find((course) => course.freePreviews > 0);
}

const SHORT_KINDS = new Set(['short', 'mini']);

export function matchesKind(course: CourseCard, filter: KindFilter) {
  if (filter === 'all') return true;
  if (filter === 'short') return SHORT_KINDS.has(course.kind);
  return course.kind === filter;
}

/** Title and subtitle contain the search, case ignored. */
export function matchesSearch(course: Pick<CourseCard, 'title' | 'subtitle'>, search: string) {
  const query = search.trim().toLowerCase();
  if (!query) return true;
  return `${course.title} ${course.subtitle ?? ''}`.toLowerCase().includes(query);
}
