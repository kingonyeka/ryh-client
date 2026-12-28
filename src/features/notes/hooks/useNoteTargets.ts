'use client';

import { useState } from 'react';

import { useBookings, visitStatus, type VisitStatus } from '@/features/consultations';
import { useCoachingMe, useSchedule } from '@/features/enrollment';
import { useCourse, useMyCourses } from '@/features/learning';
import { formatDay } from '@/lib/dates';

import { classPlace } from '../merge-notes';
import type { NoteKind, NoteTarget } from '../types';

/** Visits that aren't going to happen, or aren't theirs yet. */
const NOT_A_VISIT: readonly VisitStatus[] = ['cancelled', 'conflict', 'unpaid', 'expired'];

type Picks = { bookingId?: string; slug?: string; lessonId?: string; sessionId?: string };
type Option = { value: string; label: string };

export type TargetField = {
  label: string;
  value: string | undefined;
  options: Option[];
  onChange: (value: string) => void;
  isLoading: boolean;
  hasFailed: boolean;
  retry: () => void;
  /** Shown instead of the list when there's nothing to choose. */
  emptyText: string;
};

/** What a new note can be about, with the likeliest one already chosen. */
export function useNoteTargets(now: Date, initialKind: NoteKind | undefined) {
  const [chosenKind, setKind] = useState(initialKind);
  const [picks, setPicks] = useState<Picks>({});

  const bookings = useBookings();
  const visits = [...(bookings.data?.upcoming ?? []), ...(bookings.data?.past ?? [])]
    .filter((booking) => !NOT_A_VISIT.includes(visitStatus(booking, now)))
    .sort((a, b) => Date.parse(b.startsAt) - Date.parse(a.startsAt));
  const hasNoVisits = !bookings.isPending && visits.length === 0;
  const kind = chosenKind ?? (hasNoVisits ? 'personal' : 'consultation');

  // The latest one that has started, else the next one.
  const latest = <T extends { startsAt: string }>(newestFirst: readonly T[]) =>
    newestFirst.find(({ startsAt }) => Date.parse(startsAt) <= now.getTime()) ?? newestFirst.at(-1);
  const bookingId = picks.bookingId ?? latest(visits)?.id;

  const me = useCoachingMe();
  const enrolmentId = me.data?.currentEnrolmentId ?? undefined;
  const schedule = useSchedule(enrolmentId);
  const sessions = (schedule.data?.sessions ?? [])
    .filter((session) => !session.cancelled)
    .sort((a, b) => Date.parse(b.startsAt) - Date.parse(a.startsAt));
  const sessionId = picks.sessionId ?? latest(sessions)?.id;

  const myCourses = useMyCourses();
  const mine = myCourses.data;
  const courses = mine ? [...mine.inProgress, ...mine.completed, ...mine.notStarted] : [];
  const slug = picks.slug ?? mine?.continue?.course.slug ?? courses[0]?.slug;
  const course = useCourse(slug ?? '', kind === 'lesson' && Boolean(slug));
  const lessons = (course.data?.modules ?? [])
    .flatMap((module) => module.lessons)
    .filter((lesson) => !lesson.locked);
  const nextLesson = course.data?.progress?.nextLessonId;
  const lessonId =
    picks.lessonId ?? lessons.find(({ id }) => id === nextLesson)?.id ?? lessons[0]?.id;

  function target(): NoteTarget | undefined {
    if (kind === 'personal') return { kind };
    if (kind === 'consultation') return bookingId ? { kind, bookingId } : undefined;
    if (kind === 'class') return sessionId ? { kind, sessionId } : undefined;
    return slug && lessonId ? { kind, slug, lessonId } : undefined;
  }

  const fields: Record<NoteKind, TargetField[]> = {
    personal: [],
    consultation: [
      {
        label: 'Which consultation?',
        value: bookingId,
        options: visits.map((visit) => ({
          value: visit.id,
          label: `${visit.visitType.shortName} with ${visit.clinician.name} · ${formatDay(visit.startsAt)}`,
        })),
        onChange: (value) => setPicks({ ...picks, bookingId: value }),
        isLoading: bookings.isPending,
        hasFailed: bookings.isLoadingError,
        retry: () => void bookings.refetch(),
        emptyText: "You don't have any consultations yet. Choose “Just for me” instead.",
      },
    ],
    class: [
      {
        label: 'Which class?',
        value: sessionId,
        options: sessions.map((session) => ({
          value: session.id,
          label: `${classPlace(session)} · ${formatDay(session.startsAt)}`,
        })),
        onChange: (value) => setPicks({ ...picks, sessionId: value }),
        isLoading: schedule.isPending,
        hasFailed: schedule.isLoadingError,
        retry: () => void schedule.refetch(),
        emptyText: "Your classes aren't scheduled yet.",
      },
    ],
    lesson: [
      {
        label: 'Which course?',
        value: slug,
        options: courses.map((item) => ({ value: item.slug, label: item.title })),
        onChange: (value) => setPicks({ ...picks, slug: value, lessonId: undefined }),
        isLoading: myCourses.isPending,
        hasFailed: myCourses.isLoadingError,
        retry: () => void myCourses.refetch(),
        emptyText: "You don't have a course yet. Choose “Just for me” instead.",
      },
      ...(slug
        ? [
            {
              label: 'Which lesson?',
              value: lessonId,
              options: lessons.map((lesson) => ({
                value: lesson.id,
                label: `${lesson.number} ${lesson.title}`,
              })),
              onChange: (value: string) => setPicks({ ...picks, slug, lessonId: value }),
              isLoading: course.isPending,
              hasFailed: course.isLoadingError,
              retry: () => void course.refetch(),
              emptyText: 'No lessons of this course are open yet.',
            },
          ]
        : []),
    ],
  };

  return {
    kind,
    setKind,
    /** Classes are for members of a cohort. */
    hasClasses: Boolean(enrolmentId),
    fields: fields[kind],
    target: target(),
  };
}
