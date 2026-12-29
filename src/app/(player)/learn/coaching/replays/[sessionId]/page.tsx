import type { Metadata } from 'next';

import { ReplayScreen } from '@/features/coaching';
import { parseStart } from '@/lib/video-start';

export const metadata: Metadata = { title: 'Class replay' };

// `?t=` opens the recording at a note's moment.
export default async function ReplayPage({
  params,
  searchParams,
}: {
  params: Promise<{ sessionId: string }>;
  searchParams: Promise<{ t?: string | string[] }>;
}) {
  const { sessionId } = await params;
  const { t } = await searchParams;
  return <ReplayScreen sessionId={sessionId} startAt={parseStart(t)} />;
}
