'use client';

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

  const queries = [bookings, coaching, enrolment, certificates, courses];
  const data: HomeData = {
    bookings: bookings.data,
    enrolment: enrolment.data,
    certificates: certificates.data,
    courses: courses.data,
  };

  return {
    data,
    // isLoading, not isPending: a member outside the program never loads an enrolment.
    isLoading: queries.some((query) => query.isLoading),
    hasFailed: queries.some((query) => query.isLoadingError),
    isRetrying: queries.some((query) => query.isLoadingError && query.isFetching),
    retry: () => {
      queries.filter((query) => query.isLoadingError).forEach((query) => void query.refetch());
    },
  };
}
