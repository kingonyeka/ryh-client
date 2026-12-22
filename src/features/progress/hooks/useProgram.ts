'use client';

import { quizHref } from '@/features/coaching';
import { useCoachingMe, useEnrolment, type Enrolment } from '@/features/enrollment';
import { formatDay } from '@/lib/dates';

const OPEN = 'open';
const PAUSED = 'paused';

/** This week's quiz while it can be taken: WJ·01's "Week 6 check-in" (user, 2026-12-22). */
export function weekCheckIn(enrolment: Enrolment | null | undefined) {
  if (!enrolment || enrolment.status === PAUSED || !enrolment.progress.started) return undefined;
  const { week } = enrolment.progress;
  const quiz = enrolment.weeks.find((item) => item.week === week)?.quiz;
  return quiz?.status === OPEN ? { week, quiz, href: quizHref(week) } : undefined;
}

export type CheckIn = NonNullable<ReturnType<typeof weekCheckIn>>;

/**
 * The line under "Week 6 check-in". The API gives no question count or minutes (the frame's
 * "6 quick questions · about 2 min"), so: the quiz's own title when it says more, and its close.
 */
export function checkInDetail({ week, quiz }: CheckIn) {
  const closes = quiz.closesAt ? `Closes ${formatDay(quiz.closesAt)}` : undefined;
  const title = quiz.title.toLowerCase() === `week ${week} check-in` ? undefined : quiz.title;
  return [title, closes].filter(Boolean).join(' · ') || 'Ready when you are';
}

/** The member's current place in the program, if they have one (null when they don't). */
export function useProgram(isEnabled: boolean) {
  const me = useCoachingMe({ isEnabled });
  const id = me.data?.currentEnrolmentId ?? undefined;
  const enrolment = useEnrolment(id);
  const isDone = me.isSuccess && (!id || enrolment.isSuccess || enrolment.isError);

  return {
    /** undefined while loading; null outside the program or when it couldn't load. */
    enrolment: isDone || me.isError ? (enrolment.data ?? null) : undefined,
    checkIn: weekCheckIn(enrolment.data),
  };
}
