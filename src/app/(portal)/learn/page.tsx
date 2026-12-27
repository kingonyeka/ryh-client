import type { Metadata } from 'next';

import { COURSES_VIEW, LearnScreen, SEARCH_PARAM, VIEW_PARAM } from '@/features/learning';

export const metadata: Metadata = { title: 'Learn' };

type LearnPageProps = { searchParams: Promise<Record<string, string | string[] | undefined>> };

export default async function LearnPage({ searchParams }: LearnPageProps) {
  const params = await searchParams;
  const search = params[SEARCH_PARAM];
  const initialSearch = typeof search === 'string' ? search : '';
  const isCoursesOnly = params[VIEW_PARAM] === COURSES_VIEW;
  // A search from another page starts afresh.
  return (
    <LearnScreen
      key={`${initialSearch}-${String(isCoursesOnly)}`}
      initialSearch={initialSearch}
      isCoursesOnly={isCoursesOnly}
    />
  );
}
