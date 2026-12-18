import { api, apiBlob } from '@/lib/api-client';

import {
  certificateListSchema,
  courseDetailSchema,
  courseListSchema,
  lessonSchema,
  myCoursesSchema,
} from './schemas';

// Courses and certificates (video service). api() sends the member's token, which fills in what
// they have and how far they are.

const coursePath = (slug: string) => `/courses/${encodeURIComponent(slug)}`;

/** Every published course, in the order staff set. */
export async function getCourses() {
  return courseListSchema.parse(await api<unknown>('/courses')).courses;
}

export async function getCourse(slug: string) {
  return courseDetailSchema.parse(await api<unknown>(coursePath(slug)));
}

/** A lesson the member may open: a free preview, or any lesson of a course they have. */
export async function getLesson(slug: string, lessonId: string) {
  return lessonSchema.parse(
    await api<unknown>(`${coursePath(slug)}/lessons/${encodeURIComponent(lessonId)}`),
  );
}

export async function getMyCourses() {
  return myCoursesSchema.parse(await api<unknown>('/courses/mine'));
}

export async function getCertificates() {
  return certificateListSchema.parse(await api<unknown>('/certificates')).certificates;
}

export function downloadCertificatePdf(id: string) {
  return apiBlob(`/certificates/${encodeURIComponent(id)}/pdf`);
}
