import { api, apiBlob } from '@/lib/api-client';

import {
  certificateListSchema,
  certificateSchema,
  completeResultSchema,
  courseDetailSchema,
  courseListSchema,
  lessonSchema,
  myCoursesSchema,
  noteListSchema,
  noteSchema,
  progressResultSchema,
  resourceListSchema,
  transcriptSchema,
  workbookSchema,
} from './schemas';

// Courses and certificates (video service). api() sends the member's token, which fills in what
// they have and how far they are.

const coursePath = (slug: string) => `/courses/${encodeURIComponent(slug)}`;
const lessonPath = (slug: string, lessonId: string) =>
  `${coursePath(slug)}/lessons/${encodeURIComponent(lessonId)}`;

/** Every published course, in the order staff set. */
export async function getCourses() {
  return courseListSchema.parse(await api<unknown>('/courses')).courses;
}

/** The catalogue as anyone sees it, for the public pages (nobody's access or progress). */
export async function getPublicCourses() {
  return courseListSchema.parse(await api<unknown>('/courses', { auth: false })).courses;
}

export async function getCourse(slug: string) {
  return courseDetailSchema.parse(await api<unknown>(coursePath(slug)));
}

/** A lesson the member may open: a free preview, or any lesson of a course they have. */
export async function getLesson(slug: string, lessonId: string) {
  return lessonSchema.parse(await api<unknown>(lessonPath(slug, lessonId)));
}

/** Where they are in a video: every ~15 seconds while it plays, and on pause. */
export async function saveProgress(slug: string, lessonId: string, positionSeconds: number) {
  return progressResultSchema.parse(
    await api<unknown>(`${lessonPath(slug, lessonId)}/progress`, {
      method: 'PUT',
      body: { positionSeconds },
    }),
  );
}

/** "Mark as watched · Next", and a reading's "Mark as done". */
export async function completeLesson(slug: string, lessonId: string) {
  return completeResultSchema.parse(
    await api<unknown>(`${lessonPath(slug, lessonId)}/complete`, { method: 'POST' }),
  );
}

/** The member's notes: one lesson's, or the whole course's. */
export async function getNotes(slug: string, lessonId?: string) {
  const query = lessonId ? `?lessonId=${encodeURIComponent(lessonId)}` : '';
  return noteListSchema.parse(await api<unknown>(`${coursePath(slug)}/notes${query}`)).notes;
}

export async function addNote(
  slug: string,
  lessonId: string,
  note: { body: string; atSeconds?: number },
) {
  return noteSchema.parse(
    await api<unknown>(`${lessonPath(slug, lessonId)}/notes`, { method: 'POST', body: note }),
  );
}

export async function editNote(id: string, body: string) {
  return noteSchema.parse(
    await api<unknown>(`/courses/notes/${encodeURIComponent(id)}`, {
      method: 'PATCH',
      body: { body },
    }),
  );
}

export async function deleteNote(id: string) {
  await api<void>(`/courses/notes/${encodeURIComponent(id)}`, { method: 'DELETE' });
}

export function downloadNotes(slug: string) {
  return apiBlob(`${coursePath(slug)}/notes/download`);
}

export async function getTranscript(slug: string, lessonId: string) {
  return transcriptSchema.parse(await api<unknown>(`${lessonPath(slug, lessonId)}/transcript`));
}

export function downloadTranscript(slug: string, lessonId: string) {
  return apiBlob(`${lessonPath(slug, lessonId)}/transcript/download`);
}

export async function getResources(slug: string, lessonId: string) {
  return resourceListSchema.parse(await api<unknown>(`${lessonPath(slug, lessonId)}/resources`))
    .resources;
}

/** The course's workbook: a download link that expires. */
export async function getWorkbook(slug: string) {
  return workbookSchema.parse(await api<unknown>(`${coursePath(slug)}/workbook`));
}

export async function getMyCourses() {
  return myCoursesSchema.parse(await api<unknown>('/courses/mine'));
}

export async function getCertificates() {
  return certificateListSchema.parse(await api<unknown>('/certificates')).certificates;
}

/** One certificate: anyone with the link may see it (the verify page). */
export async function getCertificate(id: string) {
  return certificateSchema.parse(await api<unknown>(`/certificates/${encodeURIComponent(id)}`));
}

export function downloadCertificatePdf(id: string) {
  return apiBlob(`/certificates/${encodeURIComponent(id)}/pdf`);
}

/**
 * "Rate the course": the review goes to the team for approval (`409 review_too_early` before
 * module 2, `403 course_locked` without the course).
 */
export async function rateCourse(slug: string, review: { rating: number; body: string }) {
  await api<unknown>(`${coursePath(slug)}/review`, { method: 'PUT', body: review });
}
