import type { Metadata } from 'next';

import { ReplayScreen } from '@/features/coaching';

export const metadata: Metadata = { title: 'Class replay' };

export default async function ReplayPage({ params }: { params: Promise<{ sessionId: string }> }) {
  const { sessionId } = await params;
  return <ReplayScreen sessionId={sessionId} />;
}
