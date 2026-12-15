'use client';

import { useMutation, useQuery } from '@tanstack/react-query';

import { saveFile } from '@/lib/save-file';

import { downloadCertificatePdf, getCertificates, getMyCourses } from '../api';
import type { Certificate } from '../schemas';

export const MY_COURSES_QUERY_KEY = ['courses', 'mine'] as const;
export const CERTIFICATES_QUERY_KEY = ['certificates'] as const;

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

/** "Download PDF": fetched, then saved under the API's name (or the certificate's number). */
export function useDownloadCertificate({ id, number }: Pick<Certificate, 'id' | 'number'>) {
  return useMutation({
    mutationFn: async () => {
      const { blob, filename } = await downloadCertificatePdf(id);
      saveFile(blob, filename ?? `${number}.pdf`);
    },
  });
}
