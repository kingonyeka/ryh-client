import type { Metadata } from 'next';

import { ClassScreen } from '@/features/coaching';

export const metadata: Metadata = { title: 'Live class' };

/** MT·05 → MT·06: the lobby, then the class. */
export default async function ClassPage({ params }: { params: Promise<{ sessionId: string }> }) {
  const { sessionId } = await params;
  return <ClassScreen sessionId={sessionId} />;
}
