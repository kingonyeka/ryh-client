import type { Metadata } from 'next';

import { ComingSoon } from '@/features/landing';

export const metadata: Metadata = {
  title: 'Courses',
  description: 'Short, doctor-made courses that explain your metabolism in plain language.',
};

// Placeholder so the header and footer links work until this page is built.
export default function CoursesPage() {
  return <ComingSoon title="Courses" />;
}
