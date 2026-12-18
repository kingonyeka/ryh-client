import type { CourseCard } from './schemas';

const MINUTES_PER_HOUR = 60;

/** "52 min", "6h 40m" */
export function formatMinutes(total: number) {
  if (total < MINUTES_PER_HOUR) return `${total} min`;
  const minutes = total % MINUTES_PER_HOUR;
  return `${Math.floor(total / MINUTES_PER_HOUR)}h${minutes ? ` ${minutes}m` : ''}`;
}

const plural = (count: number, word: string) => `${count} ${word}${count === 1 ? '' : 's'}`;

/** The counts behind `courseMeta`, from a course page (whose `modules` is the list itself). */
export function outlineCounts(course: {
  modules: readonly unknown[];
  lessons: number;
  minutes: number;
}) {
  return { modules: course.modules.length, lessons: course.lessons, minutes: course.minutes };
}

/** "13 modules · 48 lessons · 6h 40m", or "6 lessons · 52 min" for a single module. */
export function courseMeta(course: Pick<CourseCard, 'modules' | 'lessons' | 'minutes'>) {
  return [
    course.modules > 1 && plural(course.modules, 'module'),
    plural(course.lessons, 'lesson'),
    formatMinutes(course.minutes),
  ]
    .filter(Boolean)
    .join(' · ');
}

const KIND_LABELS: Record<string, string> = {
  self_paced: 'Self-paced course',
  short: 'Short course',
  mini: 'Mini course',
};

/** The small orange line above a course's title. */
export function courseKindLabel(course: Pick<CourseCard, 'kind'>, isIncluded = false) {
  if (isIncluded) return 'Included with coaching';
  return KIND_LABELS[course.kind] ?? 'Course';
}

/** "38% · 18 of 48 watched" */
export function progressLine(progress: {
  percent: number;
  completedLessons: number;
  totalLessons: number;
}) {
  return `${progress.percent}% · ${progress.completedLessons} of ${progress.totalLessons} watched`;
}

/** "Video" or "Reading" */
export const lessonKindLabel = (kind: string) => (kind === 'reading' ? 'Reading' : 'Video');

/** Where a course lives. */
export const courseHref = (slug: string) => `/learn/${encodeURIComponent(slug)}`;

/** L·A3: paying for a course. */
export const unlockHref = (slug: string) => `${courseHref(slug)}/unlock`;

/** L·A4: paid, and waiting for the course to open. */
export const unlockedHref = (slug: string) => `${courseHref(slug)}/unlocked`;

/** The course page, playing one of its lessons (the player page comes with slice 3). */
export const lessonHref = (slug: string, lessonId: string) =>
  `${courseHref(slug)}?lesson=${encodeURIComponent(lessonId)}`;
