import type { Metadata } from 'next';

import { ClassEnded } from '@/features/coaching';

export const metadata: Metadata = { title: 'Class ended' };

/** MT·07 */
export default async function ClassEndedPage({
  params,
}: {
  params: Promise<{ sessionId: string }>;
}) {
  const { sessionId } = await params;
  return <ClassEnded sessionId={sessionId} />;
}
