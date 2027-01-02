import coursesCompleteCourseImage from '@/assets/marketing/courses/complete-course.jpg';
import coursesFeaturedImage from '@/assets/marketing/courses/featured.jpg';
import coursesMasterclassImage from '@/assets/marketing/courses/masterclass.jpg';
import coursesWatchFreeImage from '@/assets/marketing/courses/watch-free.jpg';

import type { ComparisonValue, CourseCard } from '../types';

// TODO(catalogue): courses, prices and lesson counts from the catalogue API once it exists.
// Values from frame 04.

/** The course behind it in the video service (and its product's `refId`). */
const COMPLETE_COURSE_SLUG = 'complete-course';

export const COURSES_HERO = {
  title: 'Learn at your own pace.',
  intro:
    'Short, doctor-made courses that explain your metabolism in plain language. Watch on any device, keep them for life.',
  searchLabel: 'Search courses',
  searchPlaceholder: 'Search courses, e.g. "blood sugar"',
} as const;

export const FEATURED_COURSE = {
  eyebrow: 'Most popular · Self-paced',
  title: 'The Complete Metabolic Course',
  slug: COMPLETE_COURSE_SLUG,
  description:
    'All 55 lessons across seven modules: insulin, gut health, food, movement, sleep, stress and the medication module. Included free with the 12-week program.',
  facts: ['55 lessons', '6h 15m', 'Audio versions'],
  price: 'course',
  startCta: 'Start the course',
  previewCta: 'Preview free',
  badge: 'Free preview',
  playLabel: 'Play the free preview',
  image: {
    src: coursesFeaturedImage,
    alt: 'A couple cooking together in a tiled kitchen, chopping vegetables and laughing',
  },
} as const;

/** Video courses only: consultations and the 12-week program have their own pages (feedback round 5). */
export const COURSE_CARDS: readonly CourseCard[] = [
  {
    id: 'complete-course',
    eyebrow: 'Self-paced',
    title: 'The Complete Metabolic Course',
    slug: COMPLETE_COURSE_SLUG,
    meta: '55 lessons · 6h 15m',
    price: 'course',
    priceNote: 'Lifetime access',
    badge: { label: 'Free preview' },
    action: { label: 'Preview' },
    image: {
      src: coursesCompleteCourseImage,
      alt: 'An older couple cooking vegetables together in their kitchen',
    },
  },
  {
    id: 'masterclass',
    eyebrow: 'Start here',
    title: 'The Stubborn Weight Masterclass',
    meta: '12 lessons · about 90 min',
    price: 'masterclass',
    priceNote: 'Lifetime access',
    badge: { label: 'Free preview' },
    action: { label: 'Preview' },
    image: {
      src: coursesMasterclassImage,
      alt: 'Two friends in running jackets hugging and laughing on a park path',
    },
  },
];

export const COMPARISON = {
  eyebrow: 'Not sure where to start?',
  title: 'Course or coaching?',
  intro:
    'Courses teach you the why. The coaching adds a doctor, a group and weekly accountability to help you act on it.',
  columns: ['Self-paced course', '12-week coaching'],
  rows: [
    {
      label: 'Video lessons & reading',
      values: [{ kind: 'check' }, { kind: 'check', note: '(Complete Course included)' }],
    },
    { label: 'Learn at your own pace', values: [{ kind: 'check' }, { kind: 'check' }] },
    { label: 'Live group coaching with Dr. Dieter', values: [{ kind: 'none' }, 'Every week'] },
    { label: 'Small cohort of 12', values: [{ kind: 'none' }, { kind: 'check' }] },
    { label: 'Weekly experiments & check-ins', values: [{ kind: 'none' }, { kind: 'check' }] },
    { label: 'Workbook', values: ['Companion workbook', 'Full-color Participant Workbook'] },
    { label: 'Price', values: ['From {masterclass}', '{program} or 3 × {programInstalment}'] },
  ] satisfies readonly { label: string; values: readonly [ComparisonValue, ComparisonValue] }[],
  assessmentCta: 'Take the free assessment',
  assessmentNote: "We'll recommend the right start for you.",
} as const;

export const WATCH_FREE = {
  eyebrow: 'Try before you buy',
  title: 'Watch first, free.',
  description:
    '"Why your weight stopped responding to the thing that used to work" is 9 minutes and free for everyone. No card needed.',
  cta: 'Watch free video',
  playLabel: 'Play the free video',
  image: {
    src: coursesWatchFreeImage,
    alt: 'A smiling older woman with a backpack on a hike by a lake',
  },
} as const;
