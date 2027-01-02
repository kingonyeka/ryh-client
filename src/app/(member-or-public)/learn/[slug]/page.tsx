import type { Metadata } from 'next';
import { Suspense } from 'react';

import { CourseScreen } from '@/features/learning';

export const metadata: Metadata = { title: 'Course' };

// The address in the video service's emails ("Your course is ready": /learn/:slug).
export default async function CoursePage({ params }: { params: Promise<{ slug: string }> }) {
  const { slug } = await params;
  return (
    // ?lesson= is read in the browser.
    <Suspense>
      <CourseScreen slug={slug} />
    </Suspense>
  );
}
