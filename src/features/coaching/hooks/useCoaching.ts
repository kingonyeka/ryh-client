'use client';

import { useCoachingMe, useEnrolment } from '@/features/enrollment';
import { useRequireAccount } from '@/hooks/useRequireAccount';

/**
 * The member and their current place in the program (running, else the next one). Every coaching
 * page uses it; the answers are shared, so the tabs don't load them twice.
 */
export function useCoaching() {
  const account = useRequireAccount();
  const me = useCoachingMe({ isEnabled: Boolean(account.data) });
  const enrolmentId = me.data?.currentEnrolmentId ?? undefined;
  const enrolment = useEnrolment(enrolmentId);
  const queries = [me, enrolment];

  return {
    account,
    me,
    enrolmentId,
    enrolment,
    isLoading: account.isPending || queries.some((query) => query.isLoading),
    hasFailed: queries.some((query) => query.isLoadingError),
    retry: () =>
      queries.filter((query) => query.isLoadingError).forEach((query) => void query.refetch()),
  };
}
