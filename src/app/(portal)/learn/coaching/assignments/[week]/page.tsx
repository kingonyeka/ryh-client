import type { Metadata } from 'next';
import { notFound } from 'next/navigation';

import { AssignmentScreen, weekOf } from '@/features/coaching';

export const metadata: Metadata = { title: 'Assignment' };

export default async function AssignmentPage({ params }: { params: Promise<{ week: string }> }) {
  const week = weekOf((await params).week);
  if (week === undefined) notFound();
  return <AssignmentScreen week={week} />;
}
