'use client';

import { useCoachingMe, useEnrolment } from '@/features/enrollment';
import { useAccount } from '@/hooks/useAccount';

import type { ProgramWeek } from '../content';

const ACTIVE = 'active';

/**
 * Who is chatting: a signed-in member (their first name, and their program week while it runs)
 * or a visitor (null). The program is only looked up while the chat is open.
 */
export function useChatContact(isOpen: boolean) {
  const account = useAccount();
  const member = account.data ?? null;
  const coaching = useCoachingMe({ isEnabled: isOpen && member !== null });
  const enrolment = useEnrolment(
    isOpen ? (coaching.data?.currentEnrolmentId ?? undefined) : undefined,
  );

  const dashboard = enrolment.data;
  const program: ProgramWeek | null =
    dashboard?.status === ACTIVE && dashboard.progress.started
      ? { week: dashboard.progress.week, title: dashboard.program.title }
      : null;

  return { isMember: member !== null, firstName: member?.firstName ?? null, program };
}
