import { api, apiBlob } from '@/lib/api-client';

import { certificateListSchema, myCoursesSchema } from './schemas';

// The member's courses and certificates (api() sends their token).

export async function getMyCourses() {
  return myCoursesSchema.parse(await api<unknown>('/courses/mine'));
}

export async function getCertificates() {
  return certificateListSchema.parse(await api<unknown>('/certificates')).certificates;
}

export function downloadCertificatePdf(id: string) {
  return apiBlob(`/certificates/${encodeURIComponent(id)}/pdf`);
}
