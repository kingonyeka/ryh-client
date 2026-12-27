// Test-only courses and certificates shaped like the video service's API
// (references/api-reference.md → Courses and certificates; apps/video course.service.ts).
import type { Product } from '@/features/checkout';

import type {
  Certificate,
  CourseCard,
  CourseDetail,
  Lesson,
  MyCourse,
  MyCourses,
  OutlineLesson,
  ThisWeek,
} from './schemas';

export function makeCourse(overrides: Partial<CourseCard> = {}): CourseCard {
  return {
    id: 'course-1',
    slug: 'complete-metabolic-reset-course',
    title: 'Complete Metabolic Reset Course',
    subtitle: 'Learn why your weight is stuck and test one small change each week.',
    kind: 'self_paced',
    tier: 'premium',
    thumbnailUrl: 'https://i.vimeocdn.com/video/1029384756-d_1280x720',
    includedWithProgram: true,
    modules: 13,
    lessons: 48,
    minutes: 400,
    freePreviews: 2,
    hasTranscripts: true,
    purchase: { kind: 'course', refId: 'complete-metabolic-reset-course' },
    hasAccess: false,
    progress: null,
    ...overrides,
  };
}

export const STRENGTH = makeCourse({
  id: 'course-2',
  slug: 'strength-at-home',
  title: 'Strength at Home',
  subtitle: "Six short lessons that protect the muscle you're building.",
  kind: 'mini',
  includedWithProgram: false,
  thumbnailUrl: null,
  modules: 1,
  lessons: 6,
  minutes: 52,
  freePreviews: 1,
  purchase: { kind: 'course', refId: 'strength-at-home' },
});

export const MASTERCLASS = makeCourse({
  id: 'course-3',
  slug: 'metabolic-masterclass',
  title: 'Metabolic Masterclass',
  subtitle: 'One class on why weight settles around the middle.',
  kind: 'short',
  includedWithProgram: false,
  thumbnailUrl: 'https://cdn.example.com/masterclass.jpg',
  modules: 1,
  lessons: 6,
  minutes: 94,
  freePreviews: 1,
  purchase: { kind: 'course', refId: 'metabolic-masterclass' },
});

export const CATALOGUE: CourseCard[] = [makeCourse(), MASTERCLASS, STRENGTH];

const PROGRESS = {
  percent: 38,
  completedLessons: 18,
  totalLessons: 48,
  minutesLeft: 247,
  nextLessonId: 'lesson-62',
  finished: false,
};

export function makeMyCourse(overrides: Partial<MyCourse> = {}): MyCourse {
  return {
    ...makeCourse({ hasAccess: true }),
    progress: PROGRESS,
    lastActivityAt: '2026-12-16T10:00:00.000Z',
    certificate: null,
    ...overrides,
  };
}

/** GET /courses/mine's week: Monday 23 to Sunday 29 November 2026 (UTC), today the Monday. */
export function makeWeek(active: number[] = [], overrides: Partial<ThisWeek> = {}): ThisWeek {
  return {
    days: Array.from({ length: 7 }, (_, index) => ({
      date: `2026-11-${String(23 + index)}`,
      active: active.includes(index),
      today: index === 0,
    })),
    lessons: 0,
    minutes: 0,
    learnedToday: active.includes(0),
    ...overrides,
  };
}

export const NO_COURSES: MyCourses = {
  continue: null,
  inProgress: [],
  completed: [],
  notStarted: [],
  counts: { inProgress: 0, completed: 0, notStarted: 0 },
  streakDays: 0,
  thisWeek: makeWeek(),
  certificatesEarned: 0,
  justCompleted: null,
};

export const COURSES_IN_PROGRESS: MyCourses = {
  continue: {
    course: {
      id: 'course-1',
      slug: 'complete-metabolic-reset-course',
      title: 'Complete Metabolic Reset Course',
      thumbnailUrl: null,
    },
    lesson: {
      id: 'lesson-62',
      number: '6.2',
      title: 'The 10-minute walk after meals',
      kind: 'video',
      minutes: 8,
      module: { id: 'module-6', number: 6, title: 'Movement that fits your life' },
    },
    progress: PROGRESS,
  },
  inProgress: [makeMyCourse()],
  completed: [],
  notStarted: [],
  counts: { inProgress: 1, completed: 0, notStarted: 0 },
  streakDays: 5,
  thisWeek: makeWeek([], { lessons: 4, minutes: 38 }),
  certificatesEarned: 0,
  justCompleted: null,
};

export function makeCertificate(overrides: Partial<Certificate> = {}): Certificate {
  return {
    id: 'cert-1',
    number: 'RYH-MR-1001',
    kind: 'program',
    refId: 'enrolment-1',
    title: '12-Week Metabolic Reset',
    fullName: 'Jane Test',
    summary: 'has completed all 12 weeks of the 12-Week Metabolic Reset.',
    achievements: '46 lessons · 12 quizzes · 12 assignments',
    tags: ['Metabolism', 'Meal timing', 'Movement', 'Sleep'],
    signedBy: 'Dr. Dieter',
    signerTitle: 'Lead Physician',
    completedAt: '2027-01-17T10:00:00.000Z',
    valid: true,
    verifyUrl: 'https://app.example.com/certificates/cert-1',
    linkedInUrl: 'https://www.linkedin.com/profile/add?startTask=CERTIFICATION_NAME',
    ...overrides,
  };
}

const COURSE_CERTIFICATE = makeCertificate({
  id: 'cert-2',
  number: 'RYH-CR-0417',
  kind: 'course',
  refId: 'course-1',
  title: 'Complete Metabolic Reset Course',
  summary: 'has completed all 13 modules and 48 lessons of the Complete Metabolic Reset Course.',
  achievements: '13 modules · 48 lessons',
  verifyUrl: 'https://app.example.com/certificates/cert-2',
});

export const FINISHED_COURSE = makeMyCourse({
  progress: { ...PROGRESS, percent: 100, completedLessons: 48, nextLessonId: null, finished: true },
  certificate: COURSE_CERTIFICATE,
  completedAt: '2026-11-20T10:00:00.000Z',
  rated: false,
});

/** LV·05: a course finished this week, nothing in progress. */
export const COURSE_COMPLETED: MyCourses = {
  ...NO_COURSES,
  completed: [FINISHED_COURSE],
  counts: { inProgress: 0, completed: 1, notStarted: 0 },
  streakDays: 12,
  thisWeek: makeWeek([0], { lessons: 6, minutes: 70 }),
  certificatesEarned: 1,
  justCompleted: {
    course: {
      id: 'course-1',
      slug: 'complete-metabolic-reset-course',
      title: 'Complete Metabolic Reset Course',
    },
    certificate: { id: 'cert-2', number: 'RYH-CR-0417' },
    upNext: null,
    rated: false,
  },
};

function lesson(number: string, overrides: Partial<OutlineLesson> = {}): OutlineLesson {
  return {
    id: `lesson-${number.replace('.', '')}`,
    number,
    title: `Lesson ${number}`,
    kind: 'video',
    minutes: 5,
    freePreview: false,
    locked: true,
    completed: false,
    ...overrides,
  };
}

/** The course page for someone who hasn't bought it: two previews in module 1, five modules. */
export function makeCourseDetail(overrides: Partial<CourseDetail> = {}): CourseDetail {
  return {
    ...makeCourse(),
    description: 'The full 13-module Metabolic Reset, on your schedule.',
    learnPoints: ['Why eating less stops working', 'What actually drives belly fat'],
    tags: ['Metabolism', 'Movement'],
    includes: {
      lessons: 48,
      videoLessons: 40,
      readingLessons: 8,
      hasTranscripts: true,
      workbook: true,
      certificate: true,
    },
    access: { hasAccess: false, source: null },
    modules: Array.from({ length: 5 }, (_, index) => {
      const number = index + 1;
      const isFirst = number === 1;
      return {
        id: `module-${number}`,
        number,
        title: isFirst ? 'Your why & how metabolism works' : `Module ${number}`,
        minutes: 26,
        freePreviews: isFirst ? 2 : 0,
        completedLessons: 0,
        lessons: [
          lesson(`${number}.1`, {
            title: isFirst ? 'Welcome: finding your why' : `Lesson ${number}.1`,
            freePreview: isFirst,
            locked: !isFirst,
          }),
          lesson(`${number}.2`, { freePreview: isFirst, locked: !isFirst }),
          lesson(`${number}.3`, { kind: 'reading', minutes: 6 }),
        ],
      };
    }),
    progress: {
      percent: 0,
      completedLessons: 0,
      totalLessons: 48,
      minutesLeft: 400,
      nextLessonId: 'lesson-11',
      finished: false,
      streakDays: 0,
    },
    certificate: null,
    ...overrides,
  };
}

export function makeLesson(id: string, overrides: Partial<Lesson> = {}): Lesson {
  return {
    lesson: {
      id,
      number: '1.1',
      title: 'Welcome: finding your why',
      kind: 'video',
      minutes: 5,
      module: { id: 'module-1', number: 1, title: 'Your why & how metabolism works' },
    },
    freePreview: true,
    player: { embedUrl: `https://player.vimeo.com/video/1029384756?h=abc#${id}`, startAt: 0 },
    ...overrides,
  };
}

/** GET /products: the courses' own products (`kind: course`, `refId` = the course's slug). */
export const COURSE_PRODUCTS: Product[] = [
  ['complete-metabolic-reset-course', 29_700, 15_000_000, ['12-week-reset']],
  ['metabolic-masterclass', 9_700, 5_000_000, undefined],
  ['strength-at-home', 4_900, 2_500_000, undefined],
].map(([slug, usd, ngn, creditFor]) => ({
  id: `id-${String(slug)}`,
  slug: String(slug),
  kind: 'course',
  refId: String(slug),
  name: String(slug),
  ...(creditFor ? { creditFor: creditFor as string[] } : {}),
  prices: [
    { currency: 'USD', unitAmount: Number(usd) },
    { currency: 'NGN', unitAmount: Number(ngn) },
  ],
}));
