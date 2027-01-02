'use client';

import { useLatestAssessment } from '@/features/assessment';
import { useBookings } from '@/features/consultations';
import { useCoachingMe, useEnrolment } from '@/features/enrollment';
import { useCertificates, useMyCourses } from '@/features/learning';

import type { HomeData } from '../home-state';

/**
 * Everything that decides which version of Home to show. Parts that fail are left undefined and
 * `hasFailed` says so, so Home never claims "nothing booked" when it doesn't know.
 */
export function useHome(isEnabled: boolean) {
  const bookings = useBookings(isEnabled);
  const coaching = useCoachingMe({ isEnabled });
  const enrolment = useEnrolment(coaching.data?.currentEnrolmentId ?? undefined);
  const certificates = useCertificates(isEnabled);
  const courses = useMyCourses(isEnabled);
  const assessment = useLatestAssessment(isEnabled);

  const queries = [bookings, coaching, enrolment, certificates, courses, assessment];
  const data: HomeData = {
    bookings: bookings.data,
    enrolment: enrolment.data,
    certificates: certificates.data,
    courses: courses.data,
    hasAssessment: Boolean(assessment.data),
  };

  // Asked, and nothing came back. Unlike isLoadingError it stays true while it's asked again: the
  // sections below read some of the same answers, and asking again mustn't hide the page.
  const failed = queries.filter((query) => query.isFetched && query.data === undefined);

  return {
    data,
    // isLoading, not isPending: a member outside the program never loads an enrolment.
    isLoading: queries.some((query) => query.isLoading && !query.isFetched),
    hasFailed: failed.length > 0,
    isRetrying: failed.some((query) => query.isFetching),
    retry: () => failed.forEach((query) => void query.refetch()),
  };
}
