import type { Metadata } from 'next';

import { LearnScreen, SEARCH_PARAM, SHOW_PARAM } from '@/features/learning';

export const metadata: Metadata = { title: 'Learn' };

type LearnPageProps = { searchParams: Promise<Record<string, string | string[] | undefined>> };

export default async function LearnPage({ searchParams }: LearnPageProps) {
  const params = await searchParams;
  const search = params[SEARCH_PARAM];
  return (
    <LearnScreen
      // A new address (another place, or a search from a coaching page) starts afresh.
      key={`${String(params[SHOW_PARAM])}|${String(search)}`}
      isCoursesOnly={params[SHOW_PARAM] === 'courses'}
      initialSearch={typeof search === 'string' ? search : ''}
    />
  );
}
