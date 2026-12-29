'use client';

import { useQueries, useQuery } from '@tanstack/react-query';

import { courseNotesKey, getNotes, useMyCourses } from '@/features/learning';

import { getClassNotes, getMyNotes } from '../api';
import { countNotes, mergeNotes } from '../merge-notes';

export const MY_NOTES_KEY = ['notes', 'mine'] as const;
export const CLASS_NOTES_KEY = ['notes', 'classes'] as const;

/**
 * Every note, from the three services that keep them. When one of them fails, the notes from the
 * others are still there and `hasFailed` is true.
 */
export function useMyNotes(isEnabled = true) {
  const mine = useQuery({ queryKey: MY_NOTES_KEY, queryFn: getMyNotes, enabled: isEnabled });
  const classes = useQuery({
    queryKey: CLASS_NOTES_KEY,
    queryFn: getClassNotes,
    enabled: isEnabled,
  });
  const myCourses = useMyCourses(isEnabled);
  const courses = myCourses.data
    ? [...myCourses.data.inProgress, ...myCourses.data.completed, ...myCourses.data.notStarted]
    : [];
  // The API lists course notes one course at a time (references/backend-requests.md).
  const courseNotes = useQueries({
    queries: courses.map(({ slug }) => ({
      queryKey: courseNotesKey(slug),
      queryFn: () => getNotes(slug),
      enabled: isEnabled,
    })),
  });

  const queries = [mine, classes, myCourses, ...courseNotes];
  // Trying again makes a failed query "pending" once more: it still counts as failed until it loads.
  const retrying = queries.filter((query) => query.isPending && query.isFetched);
  const failed = queries.filter((query) => query.isLoadingError);
  const groups = mergeNotes({
    mine: mine.data,
    classes: classes.data,
    courses: courses.map(({ slug, title }, index) => ({
      slug,
      title,
      notes: courseNotes[index]?.data,
    })),
  });

  return {
    groups,
    counts: countNotes(groups),
    isLoading: queries.some((query) => query.isPending && !query.isFetched),
    hasFailed: failed.length + retrying.length > 0,
    isRetrying: retrying.length > 0,
    retry: () => failed.forEach((query) => void query.refetch()),
  };
}
