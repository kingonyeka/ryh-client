// Test-only courses and certificates shaped like the video service's API.
import type { Certificate, MyCourses } from './schemas';

const COURSE = {
  id: 'course-1',
  slug: 'complete-metabolic-reset-course',
  title: 'Complete Metabolic Reset Course',
};

export const NO_COURSES: MyCourses = {
  continue: null,
  inProgress: [],
  completed: [],
  notStarted: [],
};

export const COURSES_IN_PROGRESS: MyCourses = {
  continue: {
    course: COURSE,
    lesson: {
      id: 'lesson-62',
      number: '6.2',
      title: 'The 10-minute walk after meals',
      kind: 'video',
      minutes: 8,
    },
    progress: { percent: 38, completedLessons: 18, totalLessons: 48 },
  },
  inProgress: [COURSE],
  completed: [],
  notStarted: [],
};

export function makeCertificate(overrides: Partial<Certificate> = {}): Certificate {
  return {
    id: 'cert-1',
    number: 'RYH-MR-1001',
    kind: 'program',
    title: '12-Week Metabolic Reset',
    fullName: 'Jane Test',
    summary: 'has completed all 12 weeks of the 12-Week Metabolic Reset.',
    achievements: '46 lessons · 12 quizzes · 12 assignments',
    tags: ['Metabolism', 'Meal timing', 'Movement', 'Sleep'],
    signedBy: 'Dr. Dieter',
    signerTitle: 'Lead Physician',
    completedAt: '2027-01-17T10:00:00.000Z',
    ...overrides,
  };
}
