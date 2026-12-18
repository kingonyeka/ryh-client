'use client';

import { useMutation } from '@tanstack/react-query';

import { useToast } from '@/components/ui/ToastProvider';

const hasName = (error: unknown, name: string) => error instanceof Error && error.name === name;

/** "Share": the phone's share sheet where there is one, otherwise the link is copied. */
export function useShareLink() {
  const toast = useToast();

  return useMutation({
    mutationFn: async ({ title, url }: { title: string; url: string }) => {
      if (typeof navigator.share === 'function') {
        try {
          await navigator.share({ title, url });
          return;
        } catch (error) {
          // They closed the share sheet.
          if (hasName(error, 'AbortError')) return;
        }
      }
      await navigator.clipboard.writeText(url);
      toast.show({
        title: 'Link copied',
        description: 'Anyone with it can check your certificate.',
      });
    },
    onError: () =>
      toast.show({
        title: "We couldn't copy the link",
        description: 'Please try again, or download the PDF instead.',
      }),
  });
}
