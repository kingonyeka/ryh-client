'use client';

import { useMutation, useQuery } from '@tanstack/react-query';

import { saveFile } from '@/lib/save-file';

import {
  downloadCertificatePdf,
  getCertificate,
  getCertificates,
  getCourse,
  getCourses,
  getLesson,
  getMyCourses,
  getPublicCourses,
} from '../api';
import type { Certificate } from '../schemas';

export const MY_COURSES_QUERY_KEY = ['courses', 'mine'] as const;
export const CERTIFICATES_QUERY_KEY = ['certificates'] as const;
const COURSES_QUERY_KEY = ['courses', 'all'] as const;

export function useMyCourses(isEnabled = true) {
  return useQuery({ queryKey: MY_COURSES_QUERY_KEY, queryFn: getMyCourses, enabled: isEnabled });
}

export function useCertificates(isEnabled = true) {
  return useQuery({
    queryKey: CERTIFICATES_QUERY_KEY,
    queryFn: getCertificates,
    enabled: isEnabled,
  });
}

/** One certificate, for its page (members and anyone with the link). */
export function useCertificate(id: string) {
  return useQuery({ queryKey: [...CERTIFICATES_QUERY_KEY, id], queryFn: () => getCertificate(id) });
}

/** The catalogue. Signed in, it also says which courses they have and how far they are. */
export function useCourses(isEnabled = true) {
  return useQuery({ queryKey: COURSES_QUERY_KEY, queryFn: getCourses, enabled: isEnabled });
}

/** Whether a course is published with a free preview. False until that's known. */
export function useHasPreview(slug: string | undefined) {
  const courses = useQuery({
    // Apart from the member's catalogue, which also says what they have.
    queryKey: ['public-courses'],
    queryFn: getPublicCourses,
    enabled: Boolean(slug),
  });
  return courses.data?.some((course) => course.slug === slug && course.freePreviews > 0) ?? false;
}

export function useCourse(slug: string, isEnabled = true) {
  return useQuery({
    queryKey: ['courses', 'detail', slug],
    queryFn: () => getCourse(slug),
    enabled: isEnabled,
  });
}

/** The lesson playing on the course page; undefined while none is picked. */
export function useLesson(slug: string, lessonId: string | undefined) {
  return useQuery({
    queryKey: ['courses', 'lesson', slug, lessonId ?? ''],
    queryFn: () => getLesson(slug, lessonId ?? ''),
    enabled: Boolean(lessonId),
  });
}

/** "Download PDF": fetched, then saved under the API's name (or the certificate's number). */
export function useDownloadCertificate({ id, number }: Pick<Certificate, 'id' | 'number'>) {
  return useMutation({
    mutationFn: async () => {
      const { blob, filename } = await downloadCertificatePdf(id);
      saveFile(blob, filename ?? `${number}.pdf`);
    },
  });
}
