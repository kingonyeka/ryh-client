'use client';

import { useMutation } from '@tanstack/react-query';
import { useRef } from 'react';

import { useToast } from '@/components/ui/ToastProvider';
import type { ApiFile } from '@/lib/api-client';
import { saveFile } from '@/lib/save-file';

const PDF_TYPE = 'application/pdf';
const TRY_AGAIN = 'Please check your connection and try again.';

const hasName = (error: unknown, name: string) => error instanceof Error && error.name === name;

type UseReportFileOptions = {
  getFile: () => Promise<ApiFile>;
  /** Used when the API doesn't name the file. */
  fallbackName: string;
};

/**
 * "Download PDF" and "Share". Sharing opens the device's own share sheet with the PDF; browsers
 * without one save it instead.
 */
export function useReportFile({ getFile, fallbackName }: UseReportFileOptions) {
  const toast = useToast();
  // Kept when the browser refuses to share because fetching took too long after the tap.
  const ready = useRef<File>(undefined);

  async function fetchFile() {
    const { blob, filename } = await getFile();
    return new File([blob], filename ?? fallbackName, { type: PDF_TYPE });
  }

  const download = useMutation({
    mutationFn: async () => {
      const file = await fetchFile();
      saveFile(file, file.name);
    },
    onError: () => toast.show({ title: "Your report didn't download", description: TRY_AGAIN }),
  });

  const share = useMutation({
    mutationFn: async () => {
      const file = ready.current ?? (await fetchFile());
      if (!navigator.canShare?.({ files: [file] })) {
        saveFile(file, file.name);
        toast.show({
          title: 'Report saved to your device',
          description: "This browser can't share files, so attach it from your downloads.",
        });
        return;
      }
      try {
        await navigator.share({ files: [file] });
        ready.current = undefined;
      } catch (error) {
        // They closed the share sheet.
        if (hasName(error, 'AbortError')) return;
        if (!hasName(error, 'NotAllowedError')) throw error;
        ready.current = file;
        toast.show({ title: 'Your report is ready', description: 'Tap Share again to send it.' });
      }
    },
    onError: () => toast.show({ title: "Your report wasn't shared", description: TRY_AGAIN }),
  });

  return { download, share };
}

export type ReportFile = ReturnType<typeof useReportFile>;
