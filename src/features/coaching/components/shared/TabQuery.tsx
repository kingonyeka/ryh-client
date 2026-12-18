'use client';

import type { UseQueryResult } from '@tanstack/react-query';
import type { ReactNode } from 'react';

import { Alert } from '@/components/ui/Alert';
import { Button } from '@/components/ui/Button';
import type { Enrolment } from '@/features/enrollment';

import { useCoaching } from '../../hooks/useCoaching';
import { TabSkeleton } from '../CoachingSkeleton';

type TabQueryProps<T> = {
  /** "your schedule" in "We couldn't load your schedule". */
  what: string;
  query: (enrolmentId: string | undefined) => UseQueryResult<T>;
  children: (data: T, enrolment: Enrolment) => ReactNode;
};

/** A tab's own answer: a skeleton while it loads, an error with "Try again", then the tab. */
export function TabQuery<T>({ what, query, children }: TabQueryProps<T>) {
  const coaching = useCoaching();
  const result = query(coaching.enrolmentId);
  const enrolment = coaching.enrolment.data;

  if (result.isLoadingError) {
    return (
      <Alert tone="error" title={`We couldn't load ${what}`}>
        Please check your connection and try again.
        <Button
          variant="secondary"
          size="md"
          className="mt-3 flex"
          onClick={() => void result.refetch()}
        >
          Try again
        </Button>
      </Alert>
    );
  }
  if (!result.data || !enrolment) return <TabSkeleton />;
  return children(result.data, enrolment);
}
