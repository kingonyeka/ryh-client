import type { Metadata } from 'next';

import { COURSES_HERO, CoursesPage } from '@/features/landing';

export const metadata: Metadata = {
  title: 'Courses',
  description: COURSES_HERO.intro,
};

export default function CoursesRoute() {
  return <CoursesPage />;
}
