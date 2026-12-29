import type { Metadata } from 'next';

import { LessonScreen } from '@/features/learning';
import { parseStart } from '@/lib/video-start';

export const metadata: Metadata = { title: 'Lesson' };

// L·A5 / L·A6, the lesson player. `?t=` opens the video at a note's moment.
export default async function LessonPage({
  params,
  searchParams,
}: {
  params: Promise<{ slug: string; lessonId: string }>;
  searchParams: Promise<{ t?: string | string[] }>;
}) {
  const { slug, lessonId } = await params;
  const { t } = await searchParams;
  return <LessonScreen slug={slug} lessonId={lessonId} startAt={parseStart(t)} />;
}
