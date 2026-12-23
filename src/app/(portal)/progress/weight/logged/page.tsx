import type { Metadata } from 'next';

import { LoggedScreen } from '@/features/progress';

export const metadata: Metadata = { title: 'Weight logged' };

type LoggedPageProps = { searchParams: Promise<{ entry?: string | string[] }> };

export default async function WeightLoggedPage({ searchParams }: LoggedPageProps) {
  const { entry } = await searchParams;
  return <LoggedScreen entryId={typeof entry === 'string' ? entry : undefined} />;
}
