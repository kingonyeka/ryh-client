'use client';

import { useQuery } from '@tanstack/react-query';

import { getClassNotes, getMyNotes } from '../api';
import { classGroupId, consultationGroupId, mergeNotes } from '../merge-notes';
import type { SessionTarget } from '../types';
import { CLASS_NOTES_KEY, MY_NOTES_KEY } from './useMyNotes';

/** The notes from one consultation or class: My notes' own lists, so both stay the same. */
export function useSessionNotes(target: SessionTarget, isEnabled: boolean) {
  const isClass = target.kind === 'class';
  const mine = useQuery({
    queryKey: MY_NOTES_KEY,
    queryFn: getMyNotes,
    enabled: isEnabled && !isClass,
  });
  const classes = useQuery({
    queryKey: CLASS_NOTES_KEY,
    queryFn: getClassNotes,
    enabled: isEnabled && isClass,
  });
  const query = isClass ? classes : mine;
  const groupId = isClass ? classGroupId(target.sessionId) : consultationGroupId(target.bookingId);
  const groups = mergeNotes({ mine: mine.data, classes: classes.data, courses: [] });
  // Trying again makes a failed query "pending" once more: it still counts as failed until it loads.
  const isRetrying = query.isPending && query.isFetched;

  return {
    notes: groups.find(({ id }) => id === groupId)?.notes ?? [],
    isLoading: query.isPending && !query.isFetched,
    hasFailed: query.isLoadingError || isRetrying,
    isRetrying,
    retry: () => void query.refetch(),
  };
}
