import type { Metadata } from 'next';

import { LessonScreen } from '@/features/learning';

export const metadata: Metadata = { title: 'Lesson' };

// L·A5 / L·A6, the lesson player.
export default async function LessonPage({
  params,
}: {
  params: Promise<{ slug: string; lessonId: string }>;
}) {
  const { slug, lessonId } = await params;
  return <LessonScreen slug={slug} lessonId={lessonId} />;
}
