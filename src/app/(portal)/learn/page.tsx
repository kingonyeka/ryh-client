import type { Metadata } from 'next';

import { LearnScreen, SEARCH_PARAM } from '@/features/learning';

export const metadata: Metadata = { title: 'Courses' };

type LearnPageProps = { searchParams: Promise<Record<string, string | string[] | undefined>> };

export default async function LearnPage({ searchParams }: LearnPageProps) {
  const search = (await searchParams)[SEARCH_PARAM];
  const initialSearch = typeof search === 'string' ? search : '';
  // A search from another page starts afresh.
  return <LearnScreen key={initialSearch} initialSearch={initialSearch} />;
}
