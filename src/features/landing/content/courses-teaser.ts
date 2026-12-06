/** A1 "Learn at your own pace.": two courses and what every course includes. */
export const COURSES_TEASER = {
  eyebrow: 'Self-paced video courses',
  title: 'Learn at your own pace.',
  intro:
    'Short, doctor-made video lessons that explain your metabolism in plain language. Watch the intro free before you pay, then keep the course for life.',
  /** Which cards from the Courses page to show, in order. */
  courseIds: ['complete-course', 'masterclass'],
  action: 'Watch the free intro',
  includesTitle: 'Every course includes',
  browse: 'Browse all courses',
} as const;

export type CourseInclusion = 'preview' | 'devices' | 'audio' | 'workbook' | 'lifetime' | 'credit';

export const COURSE_INCLUSIONS: readonly { id: CourseInclusion; label: string }[] = [
  { id: 'preview', label: 'A free intro preview before you pay' },
  { id: 'devices', label: 'Watch on your phone, tablet or TV' },
  { id: 'audio', label: 'Audio versions for walks and drives' },
  { id: 'workbook', label: 'Workbook and full transcripts' },
  { id: 'lifetime', label: 'Lifetime access, go at your own pace' },
  { id: 'credit', label: 'Credited toward the 12-week program' },
];
