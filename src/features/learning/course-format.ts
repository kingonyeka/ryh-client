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

/** "4 modules · 12 lessons": what they finished (LV·04's band). */
export function lessonCounts(course: Pick<CourseCard, 'modules' | 'lessons'>) {
  return [course.modules > 1 && plural(course.modules, 'module'), plural(course.lessons, 'lesson')]
    .filter(Boolean)
    .join(' · ');
}

const KIND_LABELS: Record<string, string> = {
  self_paced: 'Self-paced',
  short: 'Short course',
  mini: 'Mini course',
};

/** The small orange line above a course's title. */
export function courseKindLabel(course: Pick<CourseCard, 'kind'>) {
  return KIND_LABELS[course.kind] ?? 'Course';
}

/** "38% · 18 of 48 lessons" */
export function progressLine(progress: {
  percent: number;
  completedLessons: number;
  totalLessons: number;
}) {
  return `${progress.percent}% · ${progress.completedLessons} of ${progress.totalLessons} lessons`;
}

/** "Video" or "Reading" */
export const lessonKindLabel = (kind: string) => (kind === 'reading' ? 'Reading' : 'Video');

/** Where a course lives. */
export const courseHref = (slug: string) => `/learn/${encodeURIComponent(slug)}`;

/** The preview playing on a course's page: a lesson's id, or `ANY_PREVIEW`. */
export const LESSON_PARAM = 'lesson';
/** The first free preview, from a page that doesn't know the lessons. */
export const ANY_PREVIEW = 'preview';
export const coursePreviewHref = (slug: string) =>
  `${courseHref(slug)}?${LESSON_PARAM}=${ANY_PREVIEW}`;

/** CF·01: a certificate's own page (also the link people are sent). */
export const certificateHref = (id: string) => `/certificates/${encodeURIComponent(id)}`;

/** L·A3: paying for a course. */
export const unlockHref = (slug: string) => `${courseHref(slug)}/unlock`;

/** L·A4: paid, and waiting for the course to open. */
export const unlockedHref = (slug: string) => `${courseHref(slug)}/unlocked`;

/** The lesson player (L·A5, L·A6). */
export const lessonHref = (slug: string, lessonId: string) =>
  `${courseHref(slug)}/lessons/${encodeURIComponent(lessonId)}`;

const SECONDS_PER_MINUTE = 60;

/** 134 → "2:14", the player's own clock. */
export function clock(seconds: number) {
  const whole = Math.max(0, Math.floor(seconds));
  const rest = whole % SECONDS_PER_MINUTE;
  return `${Math.floor(whole / SECONDS_PER_MINUTE)}:${String(rest).padStart(2, '0')}`;
}

const KB = 1024;

/** "840 KB", "2.4 MB" */
export function formatBytes(bytes: number) {
  if (bytes < KB * KB) return `${Math.max(1, Math.round(bytes / KB))} KB`;
  return `${(bytes / (KB * KB)).toFixed(1)} MB`;
}
